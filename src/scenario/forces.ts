// What each side brings to a battle, for the screen where one is picked: its units by kind, and who commands whom.

import type { Character, GameState, Side, UnitSpec, UnitType } from '../engine/types';
import { COMMANDS, everyUnit, leaderOf, seatOf, successors, type Command, type Stars } from './command';
import { BATTLES } from './index';
import { personOf } from './leaders';

export interface Officer {
  name: string;
  /** The army, corps or division, or the office. */
  post: string;
  /** Their entry on the People screen, for a portrait; one without an id gets a figure in shadow. */
  person: Character;
  stars: Stars | 0;
  /** How far down the chain of command, 0 at the top. */
  depth: number;
  /** On the field when the battle starts, on the way, or not there at all. */
  presence: 'present' | 'coming' | 'offsite';
  /** "Present", "Offsite", "Turn 5" and so on. */
  where: string;
}

export interface Forces {
  units: number;
  /** How many of them are not on the field at the start. */
  later: number;
  kinds: { type: UnitType; count: number; example: UnitSpec }[];
  officers: Officer[];
}

/** `game` is the battle at its start, before anything has happened. */
export function forcesOf(game: GameState, side: Side): Forces {
  const sc = game.scenario;
  const arrivals = sc.reinforcements.filter((r) => r.side === side);
  const start = sc.units.filter((u) => u.side === side);
  const all = [...start, ...arrivals.flatMap((r) => r.units)];
  const kinds: Forces['kinds'] = [];
  for (const u of all) {
    const kind = kinds.find((k) => k.type === u.type);
    if (kind) kind.count++;
    else kinds.push({ type: u.type, count: 1, example: u });
  }
  kinds.sort((a, b) => b.count - a.count);

  const here = new Set(start.map((u) => u.id));
  const mine = new Set(all.map((u) => u.id));
  const presence = (c: Command): Pick<Officer, 'presence' | 'where'> => {
    const units = everyUnit(c).filter((id) => mine.has(id));
    // someone whose men are all still on the road is on the road with them
    if (c.at !== 'away' && !c.from && units.length && !units.some((id) => here.has(id))) {
      const first = arrivals.filter((r) => r.units.some((u) => units.includes(u.id))).sort((a, b) => a.turn - b.turn)[0];
      return { presence: 'coming', where: first.ferry ? 'By boat' : `Turn ${first.turn}` };
    }
    if (seatOf(game, c)) return { presence: 'present', where: 'Present' };
    const next = !c.next ? [] : Array.isArray(c.next) ? c.next : [c.next];
    return c.from || next.some((n) => n.at && n.leader === c.leader) ? { presence: 'coming', where: 'Later' } : { presence: 'offsite', where: 'Offsite' };
  };
  const officers: Officer[] = [];
  const walk = (list: Command[], depth: number) => {
    for (const c of list) {
      // someone whose men never came is still worth a line, if only to say so
      if (!everyUnit(c).some((id) => mine.has(id)) && !(depth && c.at === 'away')) continue;
      const leader = leaderOf(game, c);
      const person = personOf(sc.id, side, leader);
      officers.push({ name: person?.name ?? leader, post: c.name, person: person ?? { id: '', name: leader, title: '', side }, stars: c.stars, depth, ...presence(c) });
      walk(c.under, depth + 1);
    }
  };
  walk(COMMANDS[sc.id] ?? [], 0);
  // a random battle has one general on each side, and nobody over him
  if (!officers.length) {
    for (const c of sc.characters.filter((p) => p.side === side)) officers.push({ name: c.name, post: c.title, person: c, stars: 0, depth: 0, presence: 'present', where: 'Present' });
  }
  return { units: all.length, later: all.length - start.length, kinds, officers };
}

let leading: Set<string> | null = null;

/** Whether this person of the People screen commands troops in any battle, even one where they never speak. */
export function leadsInBattle(id: string): boolean {
  if (leading) return leading.has(id);
  leading = new Set();
  for (const sc of BATTLES) {
    for (const side of ['union', 'confederate'] as const) {
      const mine = new Set([...sc.units.filter((u) => u.side === side), ...sc.reinforcements.filter((r) => r.side === side).flatMap((r) => r.units)].map((u) => u.id));
      const walk = (list: Command[]) => {
        for (const c of list) {
          if (!everyUnit(c).some((u) => mine.has(u))) continue;
          for (const leader of [c.leader, ...successors(c).map((s) => s.leader)]) leading!.add(personOf(sc.id, side, leader)?.id ?? '');
          walk(c.under);
        }
      };
      walk(COMMANDS[sc.id] ?? []);
    }
  }
  return leading.has(id);
}
