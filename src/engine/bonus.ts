// Famous commanders lend the units they lead one small advantage each.

import { COMMANDS, leaderOf, seatOf, successors, type Command } from '../scenario/command';
import { UNIT_STATS } from './data';
import type { Character, GameState, Side, Unit } from './types';

export type BonusKind = 'march' | 'attack' | 'defend' | 'guns';

export interface Bonus {
  kind: BonusKind;
  /** A nickname or deed, e.g. "Foot cavalry". */
  name: string;
  /** Their units fire back at every attacker, even under the One reprisal rule. */
  firm?: boolean;
}

/** What each kind of bonus does, in a few words. */
export const BONUS_EFFECT: Record<BonusKind, string> = {
  march: '+1 move',
  attack: '+15% damage dealt',
  defend: '-15% damage taken',
  guns: '+1 artillery range',
};

export const ATTACK_BONUS = 1.15;
export const DEFEND_BONUS = 0.85;
/** Generals' careers (a campaign rule): what the hits of a promoted commander's units are multiplied by. */
export const PROMOTION_BONUS = 1.1;

/** By character id, the same in every battle. Fifteen a side. */
export const BONUSES: Record<string, Bonus> = {
  // Union
  hancock: { kind: 'defend', name: 'Hancock the Superb' },
  buford: { kind: 'defend', name: 'Held the high ground' },
  chamberlain: { kind: 'defend', name: 'Little Round Top', firm: true },
  thomas: { kind: 'defend', name: 'Rock of Chickamauga', firm: true },
  gibbon: { kind: 'defend', name: 'Iron Brigade' },
  sheridan: { kind: 'attack', name: 'Little Phil' },
  custer: { kind: 'attack', name: 'Boy General' },
  wilder: { kind: 'attack', name: 'Lightning Brigade' },
  upton: { kind: 'attack', name: "Upton's column" },
  meagher: { kind: 'attack', name: 'Irish Brigade' },
  opdycke: { kind: 'attack', name: 'Tigers' },
  sherman: { kind: 'march', name: 'Uncle Billy' },
  reynolds: { kind: 'march', name: 'Rode to the guns' },
  wilson: { kind: 'march', name: 'Wilson\'s raiders' },
  hunt: { kind: 'guns', name: 'Master of the guns' },
  // Confederate
  jackson: { kind: 'march', name: 'Foot cavalry' },
  stuart: { kind: 'march', name: 'Jeb Stuart\'s ride' },
  wheeler: { kind: 'march', name: 'Fightin\' Joe' },
  longstreet: { kind: 'defend', name: 'Old War Horse' },
  cleburne: { kind: 'defend', name: 'Stonewall of the West', firm: true },
  forrest: { kind: 'march', name: 'Get there first' },
  hood: { kind: 'attack', name: 'Texas Brigade' },
  aphill: { kind: 'march', name: 'Light Division' },
  gordon: { kind: 'attack', name: 'Gordon\'s dawn attack' },
  pickett: { kind: 'attack', name: 'Pickett\'s Charge' },
  armistead: { kind: 'attack', name: 'Hat on his sword' },
  relee: { kind: 'attack', name: 'Marse Robert' },
  mahone: { kind: 'attack', name: 'Hero of the Crater' },
  alexander: { kind: 'guns', name: 'Chief of artillery' },
  pegram: { kind: 'guns', name: 'Boy gunner' },
};

/** A commander's bonus: their own, or the one the famous name carries. */
export const bonusOfCharacter = (c: Character): Bonus | undefined => c.bonus ?? BONUSES[c.id];

/** Whether a bonus can help this kind of unit at all. */
const fits = (b: Bonus | undefined, u: Unit): b is Bonus => !!b && (b.kind !== 'guns' || UNIT_STATS[u.type].guns);

/** The named commander leading a unit: one whose bonus fits it if there is one, else the one with the fewest units. */
export function commanderOf(state: GameState, u: Unit): Character | null {
  const leads = state.scenario.characters.filter((c) => c.side === u.side && c.units?.includes(u.id));
  if (!leads.length) return commanderByOrder(state, u);
  const rank = (c: Character) => (fits(bonusOfCharacter(c), u) ? 0 : 1000) + (c.units?.length ?? 0);
  return leads.reduce((a, b) => (rank(b) < rank(a) ? b : a));
}

/** The commands a unit is in, innermost first, from the battle's order of battle. */
const chainOf = (() => {
  const cache = new Map<string, Command[]>();
  return (scenarioId: string, unitId: string): Command[] => {
    const key = `${scenarioId}:${unitId}`;
    let chain = cache.get(key);
    if (chain) return chain;
    const find = (cs: Command[], path: Command[]): Command[] | null => {
      for (const c of cs) {
        const p = [c, ...path];
        if (c.units.includes(unitId)) return p;
        const deeper = find(c.under, p);
        if (deeper) return deeper;
      }
      return null;
    };
    cache.set(key, (chain = find(COMMANDS[scenarioId] ?? [], []) ?? []));
    return chain;
  };
})();

/**
 * For a unit no character lists, often one that arrives later: whoever leads the commands it belongs to now,
 * the nearest of them first, preferring one whose bonus suits it. The army's own commander counts only for
 * units placed directly under them, so their bonus does not spread to the whole army.
 */
function commanderByOrder(state: GameState, u: Unit): Character | null {
  const found: Character[] = [];
  const chain = chainOf(state.scenario.id, u.id);
  for (const c of chain.length > 1 ? chain.slice(0, -1) : chain) {
    const leader = leaderOf(state, c);
    const ch = state.scenario.characters.find((k) => k.side === u.side && sameMan(leader, k.name));
    if (ch && !found.includes(ch)) found.push(ch);
  }
  return found.find((c) => fits(bonusOfCharacter(c), u)) ?? found[0] ?? null;
}

/** Whether a command's leader, as the order of battle spells it ("R. E. Lee"), is this character ("Robert E. Lee"). */
export function sameMan(leader: string, name: string): boolean {
  // "Van Cleve" and "Blair Jr." are one surname; nicknames in quotes are left out
  const words = (s: string) => s.replace(/"[^"]*"/g, ' ').replace(/,?\s+(Jr\.|Sr\.|II|III)$/, '').trim().split(/\s+/);
  const a = words(leader);
  const b = words(name);
  const lastOf = (w: string[]) => {
    let i = w.length - 1;
    while (i > 0 && /^(van|von|de|du|den|der)$/i.test(w[i - 1])) i--;
    return i;
  };
  const ia = lastOf(a);
  const ib = lastOf(b);
  if (a.slice(ia).join(' ').toLowerCase() !== b.slice(ib).join(' ').toLowerCase()) return false;
  return ia === 0 || ib === 0 || a[0][0].toLowerCase() === b[0][0].toLowerCase();
}

/** Every command in a battle, with the side its units fight for. */
const commandsOf = (() => {
  const cache = new Map<string, { c: Command; side: Side | null }[]>();
  return (state: GameState) => {
    const id = state.scenario.id;
    let list = cache.get(id);
    if (list) return list;
    const sc = state.scenario;
    const sideOf = new Map([...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].map((u) => [u.id, u.side]));
    const units = (c: Command): string[] => [...c.units, ...c.under.flatMap(units)];
    const flat = (cs: Command[]): Command[] => cs.flatMap((c) => [c, ...flat(c.under)]);
    list = flat(COMMANDS[id] ?? []).map((c) => ({ c, side: units(c).map((u) => sideOf.get(u)).find((s) => s) ?? null }));
    cache.set(id, list);
    return list;
  };
})();

/** Whether nobody commands this side now, because the battle's story says so (Scenario.leaderless). */
export function isLeaderless(state: GameState, side: Character['side']): boolean {
  const l = state.scenario.leaderless;
  return !!l && l.side === side && state.turn >= l.from && state.turn <= l.until;
}

/**
 * Whether a commander is on the field: in command of something there now, not yet to come, gone or replaced.
 * Someone the order of battle leaves out is there while one of their own units is.
 */
function isPresent(state: GameState, ch: Character): boolean {
  const sc = state.scenario;
  if (isLeaderless(state, ch.side) && sc.leaderless!.people.includes(ch.id)) return false;
  const theirs = commandsOf(state).filter(({ c, side }) => (!side || side === ch.side) && (sameMan(c.leader, ch.name) || successors(c).some((s) => sameMan(s.leader, ch.name))));
  const withTheirMen = () => !!ch.units?.some((id) => state.units.some((u) => u.id === id));
  if (!theirs.length) return withTheirMen();
  return theirs.some(({ c }) => {
    if (!sameMan(leaderOf(state, c), ch.name)) return false;
    const seat = seatOf(state, c);
    if (!seat) return false;
    // just off the edge of the map still commands whoever of theirs is on it
    return (seat.x >= 0 && seat.y >= 0 && seat.x < sc.width && seat.y < sc.height) || withTheirMen();
  });
}

/** Presence only changes when an event fires or a unit comes or goes, so it is worked out once for each of those. */
const presence = new WeakMap<GameState, { key: string; present: Map<string, boolean> }>();
/** After an undo: the same key may stand for another state of things. */
export const forgetPresence = (state: GameState) => void presence.delete(state);

export function commanderPresent(state: GameState, ch: Character): boolean {
  const key = `${state.firedEvents.size}:${state.units.length}:${state.turn}:${state.active}`;
  let p = presence.get(state);
  if (!p || p.key !== key) presence.set(state, (p = { key, present: new Map() }));
  let on = p.present.get(ch.id);
  if (on === undefined) p.present.set(ch.id, (on = isPresent(state, ch)));
  return on;
}

/** A unit's commander's bonus, and whether it is working: only while the commander is on the field. */
export function bonusFor(state: GameState, u: Unit): { bonus: Bonus; active: boolean } | null {
  const c = commanderOf(state, u);
  // a relieved commander has lost the name that went with the bonus
  const b = c && state.scenario.careers?.[c.id] !== 'relieved' ? bonusOfCharacter(c) : undefined;
  return c && fits(b, u) ? { bonus: b, active: commanderPresent(state, c) } : null;
}

export function bonusOf(state: GameState, u: Unit): Bonus | null {
  const b = bonusFor(state, u);
  return b?.active ? b.bonus : null;
}

export const hasBonus = (state: GameState, u: Unit, kind: BonusKind): boolean => bonusOf(state, u)?.kind === kind;

/** Whether a unit stands firm: its commander is on the field, and is one whose men fire back at everyone. */
export const standsFirm = (state: GameState, u: Unit): boolean => !UNIT_STATS[u.type].indirect && !!bonusOf(state, u)?.firm;

/** What a unit's hits are multiplied by because its commander, on the field, has been promoted. */
export function careerFactor(state: GameState, u: Unit): number {
  if (!state.scenario.careers) return 1;
  const c = commanderOf(state, u);
  return c && state.scenario.careers[c.id] === 'promoted' && commanderPresent(state, c) ? PROMOTION_BONUS : 1;
}

/** The bayonet charge that this unit is making this turn, because the battle's story says so (Scenario.charges). */
export const chargeOf = (state: GameState, u: Pick<Unit, 'id' | 'side'>) =>
  u.side === state.active ? state.scenario.charges?.find((c) => state.turn >= c.from && state.turn <= c.until && c.units.includes(u.id)) : undefined;

/** How far a unit can go in a turn, with what its commander adds: nowhere for a ship that is aground or at anchor. */
export function moveOf(state: GameState, u: Unit): number {
  if (state.scenario.aground?.includes(u.id)) return 0;
  const move = UNIT_STATS[u.type].move + (hasBonus(state, u, 'march') ? 1 : 0) + (chargeOf(state, u) ? 1 : 0);
  return isLeaderless(state, u.side) && !state.scenario.asItWas ? Math.max(1, move - 1) : move;
}
