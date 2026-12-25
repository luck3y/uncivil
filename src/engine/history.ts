// Historical mode: what a unit really did at this point in the battle.

import type { UnitAction } from './actions';
import { distanceField } from './ai';
import { activeUnits, canCapture, forecast, inBounds, key, mineRisk, neighbors, reachableTiles, stepCost, targetsFrom } from './rules';
import { workTiles } from './works';
import type { GameResult, GameState, HistoricalStep, Point, Unit } from './types';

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

/** Where the unit was really heading this turn. */
function historicalStep(state: GameState, unit: Unit): HistoricalStep | null {
  const track = state.scenario.history?.units[unit.id]?.track;
  return track ? (track.filter((s) => s.turn <= state.turn).pop() ?? track[0]) : null;
}

/**
 * The next action for a computer side replaying history: every unit gets as
 * close as it can to where it really was. Units that can reach their place go
 * first, so a marching column clears the road for the units behind. Null when
 * the side is done.
 */
export function nextHistoricalAction(state: GameState): UnitAction | null {
  const sapper = activeUnits(state).find((u) => historicalStep(state, u)?.blows && workTiles(state, u, u, 'mine').length);
  if (sapper) return { unitId: sapper.id, to: { x: sapper.x, y: sapper.y }, then: 'work', work: 'mine', at: { x: sapper.x, y: sapper.y } };
  for (const u of activeUnits(state)) {
    const [bridge] = historicalStep(state, u)?.burns ? workTiles(state, u, u, 'burn') : [];
    if (bridge) return { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'burn', at: bridge };
    const lays = historicalStep(state, u)?.lays;
    if (lays && workTiles(state, u, u, 'bridge').some((p) => p.x === lays.x && p.y === lays.y)) return { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'bridge', at: lays };
  }
  const takes = (u: Unit) => historicalStep(state, u)?.takes === true;
  let best: { unit: Unit; to: Point; left: number } | null = null;
  // ambulances last, so that those they tend have already done what they did
  const active = activeUnits(state);
  const soldiers = active.filter((u) => u.type !== 'ambulance');
  for (const unit of soldiers.length ? soldiers : active) {
    const step = historicalStep(state, unit) ?? unit;
    const field = distanceField(state, unit.type, [{ x: step.x, y: step.y }]);
    const leftFrom = (p: Point) => field.get(key(p.x, p.y)) ?? 99;
    let to: Point = { x: unit.x, y: unit.y };
    for (const n of reachableTiles(state, unit).values()) if (leftFrom(n) < leftFrom(to)) to = { x: n.x, y: n.y };
    const left = leftFrom(to) + (takes(unit) ? 1000 : 0); // taking an objective can end the battle, so it comes last
    if (!best || left < best.left) best = { unit, to, left };
  }
  if (!best) return null;
  const { unit, to } = best;
  const moved = { ...unit, x: to.x, y: to.y, moved: unit.moved || to.x !== unit.x || to.y !== unit.y };
  if (takes(unit) && canCapture(state, moved)) return { unitId: unit.id, to, then: 'capture', outright: true };
  const [flames] = workTiles(state, unit, to, 'douse');
  if (flames) return { unitId: unit.id, to, then: 'work', work: 'douse', at: flames };
  const [wounded] = workTiles(state, unit, to, 'tend');
  if (wounded) return { unitId: unit.id, to, then: 'work', work: 'tend', at: wounded };
  const sinks = historicalStep(state, unit)?.sinks;
  if (sinks && targetsFrom(state, moved, to).some((t) => t.id === sinks)) return { unitId: unit.id, to, then: 'attack', targetId: sinks, outright: true };
  // Fire on whoever is in reach, but not at a loss, and only wipe out units that were really lost.
  const survived = (u: Unit) => state.turn < (state.scenario.history?.units[u.id]?.lostOn ?? Infinity);
  const torpedoed = mineRisk(state, unit, to) > 0 ? !survived(unit) : undefined;
  let target: Unit | null = null;
  let gain = 0;
  for (const t of targetsFrom(state, moved, to)) {
    const f = forecast(state, unit, t, to);
    if ((f.maxDamage >= t.hp && survived(t)) || (f.counterMax >= unit.hp && survived(unit))) continue;
    const g = (f.minDamage + f.maxDamage) / 2 - f.counterMax;
    if (g > gain) {
      gain = g;
      target = t;
    }
  }
  return target ? { unitId: unit.id, to, then: 'attack', targetId: target.id, torpedoed } : { unitId: unit.id, to, then: 'wait', torpedoed };
}

/** The surrender that ended the real battle, once a replay has got that far and the side to move is done. */
export function historicalEnding(state: GameState): GameResult | null {
  const e = state.scenario.history?.ending;
  if (!e || state.scenario.annihilation || state.turn < e.turn || state.active === state.scenario.firstSide) return null;
  return { winner: e.winner, reason: 'objective', detail: e.detail };
}

export function historicalMove(state: GameState, unit: Unit): HistoricalMove | null {
  const history = state.scenario.history;
  const entry = history?.units[unit.id];
  if (!history || !entry || state.turn > history.times.length) return null;
  const step = historicalStep(state, unit)!;
  const path = cheapestPath(state, unit, step);
  const tiles = reachableTiles(state, unit);
  let reach = path.length - 1;
  while (reach >= 0 && !tiles.has(key(path[reach].x, path[reach].y))) reach--;
  return { step, time: historicalTime(state), uncertain: entry.uncertain ?? false, path, reach };
}

/** Clock time of this turn, or nothing once the battle has outlasted the real one. */
export function historicalTime(state: GameState): string {
  return state.scenario.history?.times[state.turn - 1] ?? '';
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
      const cost = n.cost + stepCost(state, unit.type, n, p);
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
