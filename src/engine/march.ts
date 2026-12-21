// Marching orders: a player's unit told to go somewhere too far to reach in one turn. It goes as far as it can
// now, and at the end of each later turn of its side it marches on by itself, until it gets there, the way is
// blocked, the enemy comes near, or the player gives it other orders.

import { moveOf } from './bonus';
import { TERRAIN } from './data';
import { fights, key, manhattan, neighbors, reachableTiles, terrainAt, unitAt } from './rules';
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
      const step = cost(n);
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
 * Where along `path` the unit stops this turn: the furthest tile on it that it can reach now and stop on, or its
 * own tile if it can't make any headway. `reach` is the unit's reachable tiles this turn. A `wary` march stops
 * at the first tile it can stop on within sight of the enemy, rather than walk on past him.
 */
export function marchStop(state: GameState, unit: Unit, path: Point[], reach = reachableTiles(state, unit), wary = false): Point {
  let stop: Point = { x: unit.x, y: unit.y };
  for (const p of path) {
    if (!reach.has(key(p.x, p.y))) break;
    if (!canStop(state, unit, p)) continue;
    stop = p;
    if (wary && enemyNear(state, unit, p)) break;
  }
  return stop;
}

/**
 * The march split into turns: the tiles covered on each, this turn's first (up to `stop`), then a full day's
 * march at a time. Later turns are an estimate, made as if the units around stayed where they are.
 */
export function marchLegs(state: GameState, unit: Unit, path: Point[], stop: Point): Point[][] {
  const at = path.findIndex((p) => p.x === stop.x && p.y === stop.y);
  const legs: Point[][] = [path.slice(0, at + 1)];
  const move = moveOf(state, unit);
  let rest = path.slice(at + 1);
  while (rest.length) {
    let used = 0;
    let end = -1;
    for (let i = 0; i < rest.length; i++) {
      used += TERRAIN[terrainAt(state, rest[i].x, rest[i].y)].cost[unit.type];
      if (used > move) break;
      if (canStop(state, unit, rest[i])) end = i;
    }
    if (end < 0) end = 0; // can't stop anywhere in reach: count it as a day's march anyway, so the estimate ends
    legs.push(rest.slice(0, end + 1));
    rest = rest.slice(end + 1);
  }
  return legs;
}
