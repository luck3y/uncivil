// Whom to attack. Every attack is weighed in one measure, strength gained less strength lost, where a full unit is worth UNIT_STATS.value:
// the damage, the danger that is gone with it, the reply that a stun saves, and the reply that is taken. On Normal and Hard (`isSharp`)
// the computer also adds up what all its units still to act could do to each enemy, and what the enemy could do to it afterwards.
//
// All of it is worked out from the battle as it stands and nothing else, so a battle that was saved and loaded goes on the same way.

import { moveOf } from './bonus';
import { CAPTURE_POINTS, TERRAIN, UNIT_STATS } from './data';
import { getDifficulty } from './difficulty';
import { attackRange, canCounter, computeDamage, fights, hasFallen, shareLeft, forecast, inCannonade, key, manhattan, neighbors, stunChance, targetsFrom, terrainAt, type Forecast } from './rules';
import type { GameState, Objective, Point, Side, Unit } from './types';

/** Whether the side to move plans its attacks together and looks at what comes after them: the computer does, but not against a player on Easy. */
export const isSharp = (state: GameState): boolean => !state.quick && (state.active !== state.computer || (state.difficulty ?? getDifficulty()) !== 'easy');

/** The luck of an average shot. */
const LUCK = 4.5;
/** How much of the danger from a unit counts when a part of it is destroyed: it would have hurt us on more turns than one, but might have missed its chance. */
const DANGER = 1.5;
/** Guns hurt without being hurt back. */
const DANGER_FROM_AFAR = 1.4;
/** What it is worth, as a share of a unit's value, to destroy it together with others still to act: with one more, two more, three more. */
const TOGETHER = [0.6, 0.35, 0.15];
/** What it is worth to hit whoever stands on a place that decides the battle now (`decides`). */
export const MATE = 30;
/** The others may not all get there, or be unlucky. */
const TRUST = 0.85;
/** How much of what the enemy could do next turn is held against a place. */
const EXPOSED = 0.35;
/** How much more our losses count when our army is about to break than when it is whole, and the enemy's losses likewise. */
const CARE = 1;
const PRESS_HOME = 0.5;
/** How much more our losses count for a side that wins when time runs out: it need not fight at all. */
const WAITING = 0.4;

const reachCache = new WeakMap<object, Map<string, Set<string>>>();

/** Every tile that this unit could hit on a turn of its own, as if nobody stood in its way. */
export function strikes(state: GameState, u: Unit): Set<string> {
  let perMap = reachCache.get(state.terrain);
  if (!perMap) reachCache.set(state.terrain, (perMap = new Map()));
  const { min, max } = attackRange(state, u, u);
  const move = UNIT_STATS[u.type].indirect ? 0 : moveOf(state, u);
  const id = `${u.type}|${u.x},${u.y}|${move}|${min}-${max}`;
  const known = perMap.get(id);
  if (known) return known;
  const cost = new Map<string, number>([[key(u.x, u.y), 0]]);
  const open: Point[] = [{ x: u.x, y: u.y }];
  for (const p of open) {
    for (const n of neighbors(state, p.x, p.y)) {
      const c = cost.get(key(p.x, p.y))! + TERRAIN[terrainAt(state, n.x, n.y)].cost[u.type];
      if (c > move || c >= (cost.get(key(n.x, n.y)) ?? Infinity)) continue;
      cost.set(key(n.x, n.y), c);
      open.push(n);
    }
  }
  const out = new Set<string>();
  for (const at of cost.keys()) {
    const [x, y] = at.split(',').map(Number);
    for (let dy = -max; dy <= max; dy++)
      for (let dx = -max; dx <= max; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d >= min && d <= max) out.add(key(x + dx, y + dy));
      }
  }
  perMap.set(id, out);
  return out;
}

/** The damage to expect if `a` came and hit `d` where it stands. */
function blow(state: GameState, a: Unit, d: Unit): number {
  const near = UNIT_STATS[a.type].maxRange > 1 || manhattan(a, d) <= 1 ? a : { ...a, x: d.x, y: d.y };
  return computeDamage(state, near, a.hp, d, d.hp, LUCK);
}

/** How near an army is to breaking: 0 for a whole one, 1 for one that breaks. An army that never breaks is never near it. */
export function strain(state: GameState, side: Side): number {
  const line = state.scenario.routThreshold[side];
  return line > 0 ? Math.min(1, Math.max(0, (1 - shareLeft(state, side)) / (1 - line))) : 0;
}

/**
 * Whether the battle hangs on this place now, as a king in check: it has been taken, or one more turn could take it, and
 * whoever wants it then holds all they need. To take it or to save it nothing costs too much (luck3y: "if you can mate the
 * king it doesn't matter what it costs you").
 */
export function decides(state: GameState, o: Objective): boolean {
  if (!hasFallen(state, o) && o.capturePoints > CAPTURE_POINTS / 2) return false;
  if (!state.scenario.needsAll?.includes(o.capturedBy)) return true;
  return state.objectives.every((q) => q === o || q.capturedBy !== o.capturedBy || hasFallen(state, q));
}

/** Whether the enemy is trying to get away, so that this side has to go after him and can't sit and wait. */
export const chasing = (state: GameState, side: Side): boolean => !!state.scenario.exit && state.scenario.exit.side !== side;

/** What has been worked out about the battle for one decision, so that it is worked out once. */
export interface Outlook {
  state: GameState;
  u: Unit;
  danger: Map<string, number>;
  helpers: Map<string, number[]>;
  blows: Map<string, number>;
  /** How many of our units each enemy who can fight could hit where they are. */
  crowd: Map<string, number>;
  foes: Unit[];
  friends: Unit[];
  /** What a loss of ours counts for, and one of the enemy's, by how near each army is to breaking. */
  care: number;
  press: number;
  /** What each unit could hit (`strikes`). */
  hits: Map<string, Set<string>>;
}

export const outlook = (state: GameState, u: Unit): Outlook => ({
  state,
  u,
  danger: new Map(),
  helpers: new Map(),
  blows: new Map(),
  crowd: new Map(),
  foes: state.units.filter((e) => e.side !== u.side && fights(e)),
  friends: state.units.filter((v) => v.side === u.side && v.id !== u.id && fights(v)),
  hits: new Map(),
  care: chasing(state, u.side) ? 1 : 1 + CARE * strain(state, u.side) + (state.scenario.turnLimitWinner === u.side ? WAITING : 0),
  press: 1 + PRESS_HOME * strain(state, u.side === 'union' ? 'confederate' : 'union'),
});

function hitsOf(o: Outlook, u: Unit): Set<string> {
  let hits = o.hits.get(u.id);
  if (!hits) o.hits.set(u.id, (hits = strikes(o.state, u)));
  return hits;
}

/** The worst that this enemy could do to any of our units next turn, in value. */
function dangerOf(o: Outlook, t: Unit): number {
  let worst = o.danger.get(t.id);
  if (worst !== undefined) return worst;
  worst = 0;
  if (fights(t)) {
    const hits = hitsOf(o, t);
    for (const v of o.state.units) if (v.side !== t.side && hits.has(key(v.x, v.y))) worst = Math.max(worst, (Math.min(v.hp, blow(o.state, t, v)) / 100) * UNIT_STATS[v.type].value);
    if (UNIT_STATS[t.type].maxRange > 1) worst *= DANGER_FROM_AFAR;
  }
  o.danger.set(t.id, worst);
  return worst;
}

/** The damage that each other unit of ours still to act could do to this enemy, the most first. */
function helpersFor(o: Outlook, t: Unit): number[] {
  let list = o.helpers.get(t.id);
  if (list) return list;
  list = o.friends
    .filter((v) => !v.acted && hitsOf(o, v).has(key(t.x, t.y)))
    .map((v) => blow(o.state, v, t))
    .sort((a, b) => b - a);
  o.helpers.set(t.id, list);
  return list;
}

/** The chance that an attack destroys its target: the luck is spread evenly between the least and the most. */
const killChance = (f: Forecast, hp: number): number => (f.minDamage >= hp ? 1 : f.maxDamage < hp ? 0 : (f.maxDamage - hp + 1) / (f.maxDamage - f.minDamage + 1));

/** What an attack on `t` from `from` is worth, whoever plans it. `overdue`: never mind what it costs. */
export function attackWorth(o: Outlook, t: Unit, from: Point, overdue = false): { worth: number; damage: number; kill: number } {
  const { state, u } = o;
  const f = forecast(state, u, t, from);
  const damage = Math.min(t.hp, (f.minDamage + f.maxDamage) / 2);
  const kill = killChance(f, t.hp);
  const [mine, theirs] = [UNIT_STATS[u.type].value, UNIT_STATS[t.type].value];
  let worth = ((damage / 100) * theirs * 1.6 + kill * theirs * 0.8) * o.press;
  worth += dangerOf(o, t) * (damage / t.hp) * DANGER;
  // our infantry can go in for nothing against someone who is stunned
  const moved = { ...u, x: from.x, y: from.y };
  const stun = state.scenario.fireRules === 0 || t.shaken || t.stunned ? 0 : (1 - kill) * stunChance(moved, t, damage, inCannonade(state, moved));
  if (stun && helpersFor(o, t).length && canCounter(state, { ...u, x: t.x, y: t.y }, neighbors(state, t.x, t.y)[0], t)) worth += stun * dangerOf(o, t);
  if (!overdue) worth -= (f.counterMax / 100) * mine * (f.counterMax >= u.hp ? 2.2 : 1.1) * o.care;
  return { worth, damage, kill };
}

/** What it adds that others still to act could finish what this attack begins. Nothing, if they could not. */
export function together(o: Outlook, t: Unit, damage: number): number {
  let left = t.hp - damage;
  if (left <= 0) return 0;
  const helpers = helpersFor(o, t);
  for (let i = 0; i < TOGETHER.length && i < helpers.length; i++) {
    left -= helpers[i] * TRUST;
    if (left <= 0) return TOGETHER[i] * UNIT_STATS[t.type].value * (damage / t.hp);
  }
  return 0;
}

/** What one enemy could be expected to do to this unit at `at`: it has only one attack, and others of ours to choose from. */
function harm(o: Outlook, e: Unit, at: Point): number {
  const { state, u } = o;
  if (e.stunned || !hitsOf(o, e).has(key(at.x, at.y))) return 0;
  const id = `${e.id}|${terrainAt(state, at.x, at.y)}`;
  let hit = o.blows.get(id);
  if (hit === undefined) o.blows.set(id, (hit = blow(state, e, { ...u, x: at.x, y: at.y })));
  let crowd = o.crowd.get(e.id);
  if (crowd === undefined) {
    const hits = hitsOf(o, e);
    // those still to act will come up too, where they are close behind
    crowd = o.friends.reduce((n, v) => n + (hits.has(key(v.x, v.y)) ? 1 : !v.acted && manhattan(v, u) <= 4 ? 0.5 : 0), 0);
    o.crowd.set(e.id, crowd);
  }
  return hit / (1 + crowd * 0.5);
}

/** What standing at `at` could cost this unit on the enemy's next turn, in value. */
export function exposure(o: Outlook, at: Point): number {
  let sum = 0;
  for (const e of o.foes) sum += harm(o, e, at);
  const { hp, type } = o.u;
  return EXPOSED * o.care * UNIT_STATS[type].value * ((Math.min(hp, sum) / 100) * 1.6 + (sum >= hp ? 0.8 : 0));
}

/** What an attack takes off that, because the target is weaker or gone. */
export const relief = (o: Outlook, t: Unit, at: Point, damage: number): number => EXPOSED * o.care * UNIT_STATS[o.u.type].value * (harm(o, t, at) / 100) * 1.6 * (damage / t.hp);

/** A little that is different every turn, so that nobody can count on which of two attacks as good as each other it will be. It takes nothing from the battle's own luck. */
export function whim(state: GameState, u: Unit, t: Unit): number {
  let h = (state.rngState ^ (state.turn * 0x9e3779b1)) | 0;
  for (const c of u.id + t.id) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return ((h >>> 8) & 255) / 255 / 2;
}

/** Whom a unit on guard attacks at the end of its side's turn, from where it stands: the enemy in range most worth it. Null with nobody in range. */
export function guardTarget(state: GameState, u: Unit): Unit | null {
  if (!u.guard || u.acted) return null;
  const o = outlook(state, u);
  let best: { t: Unit; worth: number } | null = null;
  for (const t of targetsFrom(state, u, u)) {
    const place = state.objectives.find((q) => q.x === t.x && q.y === t.y && decides(state, q));
    const worth = attackWorth(o, t, u, !!place).worth + (place ? MATE : 0);
    if (!best || worth > best.worth) best = { t, worth };
  }
  return best?.t ?? null;
}
