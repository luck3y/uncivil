// Historical mode: what a unit really did at this point in the battle.

import { TERRAIN } from './data';
import { inBounds, key, neighbors, reachableTiles, terrainAt } from './rules';
import type { GameState, HistoricalStep, Point, Unit } from './types';

export interface HistoricalMove {
  step: HistoricalStep;
  /** Clock time this turn stands for. */
  time: string;
  /** Not well covered by the sources used. */
  uncertain: boolean;
  /** Cheapest way there for this unit, start excluded. Empty if it is already there. */
  path: Point[];
  /** How far along the path it can get this turn, as an index into `path`; -1 if nowhere. */
  reach: number;
}

export function historicalMove(state: GameState, unit: Unit): HistoricalMove | null {
  const history = state.scenario.history;
  const entry = history?.units[unit.id];
  if (!history || !entry) return null;
  const step = entry.track.filter((s) => s.turn <= state.turn).pop() ?? entry.track[0];
  const path = cheapestPath(state, unit, step);
  const tiles = reachableTiles(state, unit);
  let reach = path.length - 1;
  while (reach >= 0 && !tiles.has(key(path[reach].x, path[reach].y))) reach--;
  return { step, time: historicalTime(state), uncertain: entry.uncertain ?? false, path, reach };
}

export function historicalTime(state: GameState): string {
  const times = state.scenario.history?.times ?? [];
  return times[Math.min(state.turn, times.length) - 1] ?? '';
}

/** Cheapest route over the terrain, however many turns it takes. Other units are ignored. */
function cheapestPath(state: GameState, unit: Unit, to: Point): Point[] {
  if (!inBounds(state, to.x, to.y)) return [];
  const start = key(unit.x, unit.y);
  const best = new Map([[start, { x: unit.x, y: unit.y, cost: 0, prev: '' }]]);
  const open = new Set([start]);
  while (open.size) {
    const k = [...open].reduce((a, b) => (best.get(b)!.cost < best.get(a)!.cost ? b : a));
    open.delete(k);
    const n = best.get(k)!;
    for (const p of neighbors(state, n.x, n.y)) {
      const cost = n.cost + TERRAIN[terrainAt(state, p.x, p.y)].cost[unit.type];
      const pk = key(p.x, p.y);
      if (!isFinite(cost) || cost >= (best.get(pk)?.cost ?? Infinity)) continue;
      best.set(pk, { x: p.x, y: p.y, cost, prev: k });
      open.add(pk);
    }
  }
  const path: Point[] = [];
  for (let n = best.get(key(to.x, to.y)); n?.prev; n = best.get(n.prev)) path.unshift({ x: n.x, y: n.y });
  return path;
}
