// Marching orders: a player's unit told to go somewhere too far to reach in one turn. It goes as far as it can
// now, and at the end of each later turn of its side it marches on by itself, until it gets there, the way is
// blocked, the enemy comes near, or the player gives it other orders.

import { moveOf } from './bonus';
import { TERRAIN } from './data';
import { canCapture, fights, key, manhattan, neighbors, reachableTiles, stepCost, terrainAt, unitAt } from './rules';
import type { GameState, Point, Unit } from './types';

/**
 * The cheapest way from the unit to `to` with no limit on how far, start left out; null if there is none. Like a
 * move, it passes friends but not enemies. An enemy may stand on `to` itself: the march then ends next to it.
 * Zones of control are left to each turn's own move.
 */
export function marchPath(state: GameState, unit: Unit, to: Point): Point[] | null {
  const cost = (p: Point) => TERRAIN[terrainAt(state, p.x, p.y)].cost[unit.type];
  if (!isFinite(cost(to))) return null;
  const best = new Map<string, { c: number; prev: string | null; p: Point }>([[key(unit.x, unit.y), { c: 0, prev: null, p: { x: unit.x, y: unit.y } }]]);
  const frontier: { k: string; c: number }[] = [{ k: key(unit.x, unit.y), c: 0 }];
  const goal = key(to.x, to.y);
  while (frontier.length) {
    frontier.sort((a, b) => a.c - b.c);
    const cur = frontier.shift()!;
    const at = best.get(cur.k)!;
    if (cur.c > at.c) continue;
    if (cur.k === goal) break;
    for (const n of neighbors(state, at.p.x, at.p.y)) {
      const step = stepCost(state, unit.type, at.p, n);
      if (!isFinite(step)) continue;
      const occupant = unitAt(state, n.x, n.y);
      const k = key(n.x, n.y);
      if (occupant && occupant.side !== unit.side && k !== goal) continue;
      const c = at.c + step;
      if ((best.get(k)?.c ?? Infinity) <= c) continue;
      best.set(k, { c, prev: cur.k, p: n });
      frontier.push({ k, c });
    }
  }
  if (!best.has(goal)) return null;
  const path: Point[] = [];
  for (let k: string | null = goal; k && k !== key(unit.x, unit.y); k = best.get(k)!.prev) path.unshift(best.get(k)!.p);
  return path;
}

/** The way through every one of `stops` in turn, each part of it the cheapest; null if any can't be reached. */
export function routePath(state: GameState, unit: Unit, stops: Point[]): Point[] | null {
  const path: Point[] = [];
  let from: Point = unit;
  for (const to of stops) {
    const part = marchPath(state, { ...unit, x: from.x, y: from.y }, to);
    if (!part) return null;
    path.push(...part);
    from = to;
  }
  return path;
}

/** Everywhere a marching unit has been told to go, in order; none if it isn't marching. */
export const marchStops = (u: Unit): Point[] => (u.march ? [...(u.via ?? []), u.march] : []);

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/** The stops still to come once the unit has gone as far as `path[at]`. */
export function stopsLeft(path: Point[], at: number, stops: Point[]): Point[] {
  let i = 0;
  let from = 0;
  while (i < stops.length) {
    // a stop where the last one was takes no walking
    const found = i > 0 && same(stops[i], stops[i - 1]) ? from - 1 : path.findIndex((p, k) => k >= from && same(p, stops[i]));
    if (found < 0 || found > at) break;
    from = found + 1;
    i++;
  }
  return stops.slice(i);
}

/** Whether the unit would have an objective to take at `p`. */
export const takesAt = (state: GameState, unit: Unit, p: Point): boolean => canCapture(state, { ...unit, x: p.x, y: p.y });

/** How near, in tiles, an enemy soldier may come before a marching unit halts. */
export const CONTACT = 3;

/** An enemy soldier within CONTACT tiles of `p`, if any: one close enough to halt a march. */
export function enemyNear(state: GameState, unit: Unit, p: Point): Unit | undefined {
  return state.units.find((e) => e.side !== unit.side && fights(e) && manhattan(e, p) <= CONTACT);
}

/** Whether the unit may end a move on this tile: empty, or where it already stands. */
const canStop = (state: GameState, unit: Unit, p: Point) => {
  const occupant = unitAt(state, p.x, p.y);
  return !occupant || occupant.id === unit.id;
};

/**
 * Where along `path` the unit stops this turn, as an index: the furthest tile on it that it can reach now and stop
 * on, or -1 if it can't make any headway. It goes no further than one of its `stops` with an objective to take. `reach` is the unit's reachable tiles this turn. A `wary` march stops
 * at the first tile it can stop on within sight of the enemy, rather than walk on past him.
 */
export function marchStop(state: GameState, unit: Unit, path: Point[], reach = reachableTiles(state, unit), wary = false, stops: Point[] = []): number {
  let stop = -1;
  let used = 0;
  for (const [i, p] of path.entries()) {
    used += stepCost(state, unit.type, i ? path[i - 1] : unit, p); // a roundabout way can pass tiles in reach that are too far by it
    if (used > moveOf(state, unit)) break;
    if (!canStop(state, unit, p)) continue; // past a friend: his tile is not among those in reach
    if (!reach.has(key(p.x, p.y))) break;
    stop = i;
    if (wary && enemyNear(state, unit, p)) break;
    if (stops.some((s) => same(s, p)) && takesAt(state, unit, p)) break;
  }
  return stop;
}

/**
 * The march split into turns: the tiles covered on each, this turn's first (up to `path[at]`), then a full day's
 * march at a time. Later turns are an estimate, made as if the units around stayed where they are.
 */
export function marchLegs(state: GameState, unit: Unit, path: Point[], at: number): Point[][] {
  const legs: Point[][] = [path.slice(0, at + 1)];
  const move = moveOf(state, unit);
  let rest = path.slice(at + 1);
  while (rest.length) {
    let used = 0;
    let end = -1;
    for (let i = 0; i < rest.length; i++) {
      used += stepCost(state, unit.type, i ? rest[i - 1] : legs.at(-1)!.at(-1) ?? unit, rest[i]);
      if (used > move) break;
      if (canStop(state, unit, rest[i])) end = i;
    }
    if (end < 0) end = 0; // can't stop anywhere in reach: count it as a day's march anyway, so the estimate ends
    legs.push(rest.slice(0, end + 1));
    rest = rest.slice(end + 1);
  }
  return legs;
}
