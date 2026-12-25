// Replays. A battle follows from how it began, its seed and what was done in it, so a replay keeps those and plays
// them through the game's own rules again. It keeps what every step did to the units' strength as well: after a change
// to the rules or to a battle, an old replay still shows the fight that was fought.

import { performAction, type ActionOutcome, type UnitAction } from './engine/actions';
import { getDifficulty, type Difficulty } from './engine/difficulty';
import { crabTurn, liveCrabs, spawnCrab } from './engine/crab';
import { createGame, endTurn, type AdvancedRule } from './engine/rules';
import type { GameResult, GameState, Scenario, Side, Unit, UnitSpec } from './engine/types';
import { annihilationVersion } from './scenario/annihilation';
import { findBattle } from './scenario/index';
import { withClimate } from './scenario/climate';
import { beforeWeather, isRandomBattle } from './scenario/random';
import { ruledVersion } from './scenario/ruleBalance';

/** The nights of 0.3.6, where they were changed since. */
const NIGHTS_BEFORE: Record<string, number[]> = { 'chickamauga-1863': [7, 14], 'atlanta-1864': [14] };

/** Where Kirby Smith's men came in at First Bull Run before there was a train for them to come on. */
const beforeTrains = (sc: Scenario): Scenario =>
  sc.id !== 'bull-run-1861' ? sc : { ...sc, trains: undefined, reinforcements: sc.reinforcements.map((r) => (r.units[0].id === 'c_smith' ? { ...r, turn: 5, units: [{ ...r.units[0], x: 0, y: 13 }] } : r)) };

/** Fredericksburg when it began on December 13, with the bridges built and everybody over the river. Where each unit stood is in the replay. */
const beforeBridges = (sc: Scenario): Scenario => {
  if (sc.id !== 'fredericksburg-1862') return sc;
  const [over, ...later] = sc.reinforcements;
  return { ...sc, bridgeSite: undefined, nights: [14], units: [...sc.units, ...over.units], reinforcements: later.map((r) => ({ ...r, turn: r.turn - 4 })) };
};

/** What changed the battle: a unit's action, the end of a side's turn, a crab called up, its turn, or one sent home. */
export type StepKind = 'a' | 'e' | 'c' | 't' | 'd';

/** The kind, the action if it is one, and the units whose strength it changed: number, strength, ... with 0 for gone. */
type Step = [StepKind, number[], number[]];

export interface Replay {
  v: 1;
  /** When it ended, in milliseconds, and the version of the game it was fought in. */
  when: number;
  build: string;
  battle: string;
  mode: 'union' | 'confederate' | 'hotseat' | 'watch';
  /** Fought since cover blocks a shot, and guns can stun and start fires (December 24, 2026). One without it is played without any of that. 2: muskets start fires too. 3: nothing catches fire in the rain, and random battles have weather. 4: night falls in the longer battles. 5: random battles start at any time of day, and Chickamauga and Atlanta stay dark to the end. 6: rain puts fires out, and random battles can start with one. 7: the weather changes. 8: an ambulance's supplies go by the size of its army. 9: men in stumps and wire are hit harder. 10: the weather on turns 5 to 7 at Fort Sumter is what it was. 11: a fire in the barracks there spreads at the end of the fort's turn, and not in the rain. 12: a train brings Kirby Smith's men at First Bull Run. 13: Fredericksburg begins on December 11, with the bridges still to build. 14: Jackson's men throw rocks at Second Bull Run. 15: bayonet charges. 16: the cannonade and the charges at Gettysburg. 17: those at Spotsylvania, and Lee's guns on the road. 18: infantry digs in at Cold Harbor. 19: nobody in command at Five Forks. */
  fires?: boolean | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19;
  /** Fought since a unit that got away counts as still in its army. */
  away?: boolean;
  /** Watched in historical mode, by its rules for fires. */
  historical?: boolean;
  /** The name of the campaign it was part of. */
  campaign?: string;
  annihilation: boolean;
  advanced: AdvancedRule[];
  difficulty: Difficulty;
  /** Changes of difficulty in the middle of the battle: before which step, and to what. */
  changed?: [number, Difficulty][];
  seed: number;
  /** The ground it was fought on, in case the battle's map is changed later. */
  map: string[];
  labels: Scenario['labels'];
  objectives: Scenario['objectives'];
  turnLimit: number;
  computer?: Side;
  /** What a campaign added: a unit won, veterans' stars and careers. */
  extra?: UnitSpec[];
  veterans?: Scenario['veterans'];
  careers?: Scenario['careers'];
  /** Every unit's id. The rest of the replay names units by their place in this list. */
  ids: string[];
  /** The units at the start, the first ones in `ids`: x, y, strength, for each. */
  start: number[];
  fielded: Record<Side, number>;
  steps: Step[];
  /** How it ended. Null while it goes on, or when the giant crab won. */
  result: GameResult | null;
  turn: number;
  crab?: boolean;
}

const DOES: UnitAction['then'][] = ['attack', 'capture', 'wait', 'work'];
export const WORKS = ['bridge', 'burn', 'dig', 'mine', 'tend', 'douse', 'dismount', 'mount', 'spike', 'clear'] as const;

export interface HowFought {
  battle: string;
  mode: Replay['mode'];
  campaign?: string;
  annihilation: boolean;
  advanced: AdvancedRule[];
  historical?: boolean;
  extra?: UnitSpec[];
  build: string;
}

/** Writes a replay down as the battle is fought. */
export class Recorder {
  readonly replay: Replay;
  private known = new Map<string, number>();
  private number = new Map<string, number>();
  private difficulty: Difficulty;

  /** From the start of a battle, or going on with the replay in a saved one. */
  constructor(state: GameState, how: HowFought, soFar?: Replay) {
    this.difficulty = getDifficulty();
    this.replay = soFar ?? {
      v: 1, when: 0, fires: state.sky ? 19 : 6, away: !state.scenario.oldAway, ...how, difficulty: this.difficulty, seed: state.rngState, map: state.scenario.map, labels: state.scenario.labels, objectives: state.scenario.objectives, turnLimit: Number.isFinite(state.scenario.turnLimit) ? state.scenario.turnLimit : 0, computer: state.computer,
      veterans: state.scenario.veterans, careers: state.scenario.careers, ids: state.units.map((u) => u.id), start: state.units.flatMap((u) => [u.x, u.y, u.hp]), fielded: { ...state.fielded }, steps: [], result: null, turn: 1,
    };
    this.replay.ids.forEach((id, i) => this.number.set(id, i));
    for (const u of state.units) this.known.set(u.id, u.hp);
    if (soFar) this.difficulty = soFar.changed?.at(-1)?.[1] ?? soFar.difficulty;
  }

  private numberOf(id: string): number {
    let n = this.number.get(id);
    if (n === undefined) {
      n = this.replay.ids.push(id) - 1;
      this.number.set(id, n);
    }
    return n;
  }

  /** Note a step that has just been done. */
  note(state: GameState, kind: StepKind, action?: UnitAction) {
    const d = getDifficulty();
    if (d !== this.difficulty) {
      (this.replay.changed ??= []).push([this.replay.steps.length, d]);
      this.difficulty = d;
    }
    const changes: number[] = [];
    const here = new Set<string>();
    for (const u of state.units) {
      here.add(u.id);
      if (this.known.get(u.id) === u.hp) continue;
      changes.push(this.numberOf(u.id), u.hp);
      this.known.set(u.id, u.hp);
    }
    for (const id of this.known.keys())
      if (!here.has(id)) {
        changes.push(this.numberOf(id), 0);
        this.known.delete(id);
      }
    this.replay.steps.push([kind, action ? this.write(action) : [], changes]);
    this.replay.turn = state.turn;
    if (state.crabbed) this.replay.crab = true;
  }

  /** unit, x, y, what it does, target (a unit's number, or below 0 for a crab), flags, work, x and y of the work */
  private write(a: UnitAction): number[] {
    const target = !a.targetId ? 0 : a.targetId.startsWith('crab:') ? -Number(a.targetId.slice(5)) : this.numberOf(a.targetId) + 1;
    const flags = (a.outright ? 1 : 0) + (a.torpedoed === undefined ? 0 : a.torpedoed ? 2 : 4);
    const out = [this.numberOf(a.unitId), a.to.x, a.to.y, DOES.indexOf(a.then), target, flags, ...(a.work && a.at ? [WORKS.indexOf(a.work) + 1, a.at.x, a.at.y] : [])];
    while (out.length > 4 && !out.at(-1)) if (a.work) break; else out.pop();
    return out;
  }

  /** Remember how far it is written. What this returns takes back everything noted since. */
  mark(): () => void {
    const r = this.replay;
    const [steps, ids, changed, turn, crab] = [r.steps.length, r.ids.length, r.changed?.length ?? 0, r.turn, r.crab];
    const known = new Map(this.known);
    const { difficulty } = this;
    return () => {
      r.steps.length = steps;
      for (const id of r.ids.splice(ids)) this.number.delete(id);
      if (changed) r.changed!.length = changed;
      else delete r.changed;
      r.turn = turn;
      if (!crab) delete r.crab;
      this.known = new Map(known);
      this.difficulty = difficulty;
    };
  }

  finish(result: GameResult | null, when: number): Replay {
    this.replay.result = result && { winner: result.winner, reason: result.reason, detail: result.detail };
    this.replay.when = when;
    return this.replay;
  }
}

/** A short name for a map, the same each time. */
function stamp(text: string): string {
  let h = 7;
  for (const c of text) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

/** Play a whole replay at once: the battle as it stood at the end, or null if it cannot be played. */
export function endOf(replay: Replay): GameState | null {
  const p = new Player(replay);
  const state = p.begin();
  if (state) p.skipTo(state, replay.steps.length);
  return state;
}

/** The step each turn begins with: the first, and the one after both sides have ended theirs. */
export function turnsOf(replay: Replay): number[] {
  const ends = replay.steps.flatMap(([kind], i) => (kind === 'e' ? [i + 1] : []));
  return [0, ...ends.filter((at, i) => i % 2 === 1 && at < replay.steps.length)];
}

/** The turn that a step belongs to, from 1. */
export const turnAt = (turns: number[], step: number): number => Math.max(1, turns.filter((t) => t <= step).length);

/** Where a press of the button for a turn back (-1) or on (1) goes. Back goes to the start of the turn first, unless it has only just begun. */
export function turnOver(turns: number[], steps: number, at: number, by: 1 | -1): number {
  if (by > 0) return turns.find((t) => t > at) ?? steps;
  return turns.filter((t) => t < at - 2).at(-1) ?? 0;
}

/** Plays a replay, step by step. */
export class Player {
  /** The step to do next. */
  at = 0;
  /** Steps that went otherwise by today's rules than they did then, and were put right. */
  drifted = 0;
  private hp = new Map<string, number>();

  constructor(readonly replay: Replay) {}

  /** The battle as it began, or null if this version of the game does not have it. */
  begin(): GameState | null {
    const r = this.replay;
    let sc = findBattle(r.battle);
    if (!sc) return null;
    if (r.annihilation) sc = annihilationVersion(sc, r.advanced.includes('reprisal'));
    if (r.advanced.length) sc = { ...sc, advanced: r.advanced };
    if (!r.annihilation) sc = ruledVersion(sc);
    // a picture of the ground as it was then must not be taken for the one of today
    const moved = r.map.join() !== sc.map.join();
    if (moved) sc = { ...sc, map: r.map, width: r.map[0].length, height: r.map.length, labels: r.labels, objectives: r.objectives, trains: undefined, oldMap: stamp(r.map.join()) };
    const rules = Number(r.fires ?? 0);
    sc = rules < 7 ? beforeWeather(sc) : withClimate(sc);
    if (rules < 5 && isRandomBattle(r.battle)) sc = { ...sc, clock: undefined, nights: undefined };
    if (rules < 5 && NIGHTS_BEFORE[r.battle]) sc = { ...sc, nights: NIGHTS_BEFORE[r.battle] };
    if (rules < 4) sc = { ...sc, nights: undefined };
    if (rules < 19) sc = { ...sc, leaderless: undefined };
    if (rules < 18) sc = { ...sc, allDig: undefined };
    if (rules < 17) sc = { ...sc, hitched: undefined, charges: sc.id === 'spotsylvania-1864' ? undefined : sc.charges };
    if (rules < 16) sc = { ...sc, cannonade: undefined, charges: sc.id === 'gettysburg-1863' ? undefined : sc.charges };
    if (rules < 15) sc = { ...sc, charges: undefined };
    if (rules < 14) sc = { ...sc, rocks: undefined };
    if (rules < 13) sc = beforeBridges(sc);
    if (rules < 12) sc = beforeTrains(sc);
    if (rules < 3 && isRandomBattle(r.battle)) sc = { ...sc, dryWoods: undefined, storm: undefined };
    sc = { ...sc, asItWas: r.historical, oldAid: rules < 8 || undefined, oldAway: !r.away || undefined, oldWire: rules < 9 || undefined, oldShower: rules < 10 || undefined, oldBlaze: rules < 11 || undefined, fireRules: rules >= 6 ? undefined : (Math.min(rules, 3) as 0 | 1 | 2 | 3), ...(rules < 6 ? { startFires: undefined } : {}), turnLimit: r.turnLimit || Infinity, veterans: r.veterans, careers: r.careers };
    let state: GameState;
    try {
      state = createGame(sc, r.seed, r.extra ?? []);
    } catch {
      return null; // a map with something on it that this version does not know
    }
    state.units = state.units.filter((u) => {
      const i = r.ids.indexOf(u.id);
      if (i < 0 || i * 3 >= r.start.length) return false;
      [u.x, u.y, u.hp] = r.start.slice(i * 3, i * 3 + 3);
      u.start = u.hp;
      u.home = { x: u.x, y: u.y };
      this.hp.set(u.id, u.hp);
      return true;
    });
    state.fielded = { ...r.fielded };
    state.computer = r.computer;
    state.difficulty = r.difficulty;
    return state;
  }

  /** Play on to this step at once, or to the end of the crabs' turn if it is in the middle of that. */
  skipTo(state: GameState, step: number) {
    while (this.next && this.at < step) {
      const { next, action } = this;
      if (next === 'a') this.run(state, 'a', () => performAction(state, action!));
      else if (next === 'c') this.run(state, 'c', () => spawnCrab(state));
      else if (next === 'e') this.run(state, 'e', () => endTurn(state));
      else if (next === 'd') this.run(state, 'd', () => this.sendHome(state));
      else {
        for (const c of liveCrabs(state)) if (this.next === 't') this.run(state, 't', () => crabTurn(state, c));
        this.passCrabs(state);
      }
    }
  }

  /** How many steps of a kind come next. */
  ahead(kind: StepKind): number {
    let n = 0;
    while (this.replay.steps[this.at + n]?.[0] === kind) n++;
    return n;
  }

  /** The newest crab goes home. */
  sendHome(state: GameState) {
    const c = liveCrabs(state).pop();
    if (c) c.hp = 0;
  }

  /** Do what is left of the crabs' turn without them, if by today's rules they are dead already. */
  passCrabs(state: GameState) {
    while (this.next === 't' || this.next === 'd') this.run(state, this.next, () => undefined);
  }

  get next(): StepKind | null {
    return this.replay.steps[this.at]?.[0] ?? null;
  }

  /** The action to do next, if that is what comes next. */
  get action(): UnitAction | null {
    const step = this.replay.steps[this.at];
    if (step?.[0] !== 'a') return null;
    const { ids } = this.replay;
    const [unit, x, y, does, target = 0, flags = 0, work = 0, wx = 0, wy = 0] = step[1];
    return {
      unitId: ids[unit],
      to: { x, y },
      then: DOES[does],
      ...(target ? { targetId: target < 0 ? `crab:${-target}` : ids[target - 1] } : {}),
      ...(flags & 1 ? { outright: true } : {}),
      ...(flags & 6 ? { torpedoed: !!(flags & 2) } : {}),
      ...(work ? { work: WORKS[work - 1], at: { x: wx, y: wy } } : {}),
    };
  }

  /** Do the next step with `act`, and see that it ends as it did then. */
  run<T>(state: GameState, kind: StepKind, act: () => T): T {
    const step = this.replay.steps[this.at];
    if (step?.[0] !== kind) return act();
    for (const [i, d] of this.replay.changed ?? []) if (i === this.at) state.difficulty = d;
    if (step[0] === 'a') {
      const u = state.units.find((v) => v.id === this.replay.ids[step[1][0]]);
      if (u) u.acted = false;
    }
    state.result = null;
    const before = new Map(state.units.map((u) => [u.id, { ...u }]));
    const out = act();
    this.at++;
    // not allowed any more: the unit goes where it went all the same
    if (step[0] === 'a' && !(out as ActionOutcome | undefined)?.ok) {
      const u = state.units.find((v) => v.id === this.replay.ids[step[1][0]]);
      if (u && !state.units.some((v) => v !== u && v.x === step[1][1] && v.y === step[1][2])) [u.x, u.y] = [step[1][1], step[1][2]];
    }
    for (let i = 0; i < step[2].length; i += 2) {
      const id = this.replay.ids[step[2][i]];
      if (step[2][i + 1]) this.hp.set(id, step[2][i + 1]);
      else this.hp.delete(id);
    }
    if (this.settle(state, before, kind === 'a' ? this.replay.steps[this.at - 1][1] : null)) {
      this.drifted++;
      this.correct(out as ActionOutcome | undefined, before, kind);
    }
    if (this.at >= this.replay.steps.length) state.result = this.replay.result;
    else state.result = null;
    return out;
  }

  /** Give every unit the strength it had then. Whether that changed anything. */
  private settle(state: GameState, before: Map<string, Unit>, action: number[] | null): boolean {
    let changed = false;
    const here = new Set(state.units.map((u) => u.id));
    for (const [id, hp] of this.hp) {
      const was = before.get(id);
      if (here.has(id) || !was) continue;
      const [x, y] = action && this.replay.ids[action[0]] === id ? action.slice(1) : [was.x, was.y];
      state.units.push({ ...was, x, y, hp, acted: true });
      changed = true;
    }
    state.units = state.units.filter((u) => {
      const hp = this.hp.get(u.id);
      if (hp === u.hp) return true;
      changed = true;
      if (hp) u.hp = hp;
      return !!hp;
    });
    return changed;
  }

  /** The numbers shown over an attack, when they were others then. */
  private correct(out: ActionOutcome | undefined, before: Map<string, Unit>, kind: StepKind) {
    const action = this.replay.steps[this.at - 1][1];
    if (kind !== 'a' || !out?.attack || !action[4]) return;
    const lost = (n: number) => {
      const id = this.replay.ids[n];
      return Math.max(0, (before.get(id)?.hp ?? 0) - (this.hp.get(id) ?? 0));
    };
    out.attack.damage = lost(action[4] - 1);
    out.attack.counter = lost(action[0]);
    out.attack.defenderDestroyed = !this.hp.has(this.replay.ids[action[4] - 1]);
    out.attack.attackerDestroyed = !this.hp.has(this.replay.ids[action[0]]);
  }
}
