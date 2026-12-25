// A line of works: engineers told to dig trenches, set spiked logs or lay a bridge along a line the player has drawn. They do a turn's
// work at the end of each of their side's turns, and move along when nothing more can be reached from where they stand,
// until the line is done, the way is blocked, the enemy comes near, or the player gives them other orders.

import { crabAlive } from './crab';
import { enemyNear, marchPath, marchStop } from './march';
import { fights, key, manhattan, neighbors, unitAt } from './rules';
import type { GameState, Point, Unit } from './types';
import { couldWork, setTerrain, worksHere } from './works';

export type LineKind = NonNullable<Unit['line']>['kind'];

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/** The places of a line where there is still work to do. */
export const lineLeft = (state: GameState, line: NonNullable<Unit['line']>): Point[] => line.tiles.filter((p) => couldWork(state, line.kind, p));

/** `line` drawn on to `to`, by every tile on the way there. Going back over it takes back what comes after. */
export function drawOn(line: Point[], to: Point): Point[] {
  const out = [...line];
  while (!out.length || !same(out.at(-1)!, to)) {
    const at = out.at(-1);
    const dx = at ? to.x - at.x : 0;
    const dy = at ? to.y - at.y : 0;
    // one step at a time, along the longer way first, so that the line has no gaps at its corners
    const next = !at ? to : Math.abs(dx) >= Math.abs(dy) ? { x: at.x + Math.sign(dx), y: at.y } : { x: at.x, y: at.y + Math.sign(dy) };
    const before = out.findIndex((p) => same(p, next));
    if (before >= 0) out.length = before + 1;
    else out.push({ x: next.x, y: next.y });
  }
  return out;
}

/** What engineers do next on their line: work at a place, move to one, or nothing, with the reason. */
export type LineStep = { do: 'work'; at: Point } | { do: 'move'; to: Point } | { do: 'wait' | 'done' } | { do: 'halt'; why: string };

/** What the unit does next on its line, if it has not moved or acted yet. `ordered`: the player has just told it to, whatever enemy is near. */
export function lineStep(state: GameState, u: Unit, ordered = false): LineStep {
  const left = u.line ? lineLeft(state, u.line) : [];
  if (!u.line || !left.length) return { do: 'done' };
  if (crabAlive(state)) return { do: 'wait' };
  const { kind } = u.line;
  if (!ordered && state.units.some((e) => e.side !== u.side && fights(e) && manhattan(e, u) <= 1)) return { do: 'halt', why: 'the enemy is upon them' };
  const at = left.find((p) => manhattan(p, u) <= 1 && worksHere(state, u, u, kind, p));
  if (at) return { do: 'work', at };
  if (!ordered && enemyNear(state, u, u)) return { do: 'halt', why: 'the enemy is near' };
  return moveAlong(state, u, kind, left);
}

/** The way to where the unit can work next: at the first place in the line that is free, from where it can do the most. */
function moveAlong(state: GameState, u: Unit, kind: LineKind, left: Point[]): LineStep {
  const open = left.filter((p) => worksHere(state, u, { x: -1, y: -1 }, kind, p)); // wherever they go, they leave where they are
  const foes = state.units.filter((e) => e.side !== u.side && fights(e));
  let blocked = false;
  for (const p of open) {
    let best: { path: Point[]; score: number[] } | null = null;
    for (const q of [p, ...neighbors(state, p.x, p.y)]) {
      if (kind !== 'dig' && same(p, q)) continue;
      const other = unitAt(state, q.x, q.y);
      if (other && (kind !== 'bridge' || other.side !== u.side)) continue;
      const path = marchPath(state, u, q);
      if (!path?.length) continue;
      if (other) {
        blocked = true;
        continue;
      }
      const works = open.filter((o) => manhattan(o, q) <= 1 && (kind === 'dig' || !same(o, q))).length;
      const inWay = kind === 'spike' && left.some((o) => same(o, q)) ? 1 : 0; // logs cannot go where they stand
      const foe = Math.min(...foes.map((e) => manhattan(e, q)), 99);
      const score = [turnsTo(state, u, path), inWay, -works, -foe, path.length];
      if (!best || less(score, best.score)) best = { path, score };
    }
    if (!best && blocked && kind === 'bridge') break; // a friend is on the end of the bridge: they wait for him to leave it
    if (!best) continue;
    const to = best.path[marchStop(state, u, best.path, undefined, true)];
    if (to) return { do: 'move', to };
    blocked = true; // friends stand in the way for now
  }
  return blocked || open.length < left.length ? { do: 'wait' } : { do: 'halt', why: 'there is no way there' };
}

const less = (a: number[], b: number[]): boolean => {
  const i = a.findIndex((n, k) => n !== b[k]);
  return i >= 0 && a[i] < b[i];
};

/** How many turns the unit needs for a way, as the units stand now. */
function turnsTo(state: GameState, u: Unit, path: Point[]): number {
  let at = { ...u };
  let rest = path;
  for (let turns = 1; ; turns++) {
    const stop = marchStop(state, at, rest);
    if (stop < 0 || stop >= rest.length - 1) return stop < 0 ? turns + rest.length : turns;
    at = { ...at, ...rest[stop] };
    rest = rest.slice(stop + 1);
  }
}

/**
 * The turns on which each place of a line will be done, by its key: 0 is the unit's next turn of work, 1 the one after. An
 * estimate, as if the units around stayed where they are. Places it would not get to are left out.
 */
export function lineDays(state: GameState, unit: Unit): Map<string, number> {
  const days = new Map<string, number>();
  const u: Unit = { ...unit, moved: false, acted: false };
  const then: GameState = { ...state, units: state.units.map((v) => (v.id === u.id ? u : v)) };
  for (let day = 0; day < 99; day++) {
    const step = lineStep(then, u, !day);
    if (step.do === 'move') Object.assign(u, { x: step.to.x, y: step.to.y });
    else if (step.do === 'work') {
      setTerrain(then, step.at, ({ dig: 'works', spike: 'spikes', bridge: 'bridge' } as const)[u.line!.kind]);
      days.set(key(step.at.x, step.at.y), day);
    } else break;
  }
  return days;
}

/** The places of a drawn line that can be worked on, as an order; undefined if there are none. */
export function lineOrder(state: GameState, kind: LineKind, drawn: Point[]): Unit['line'] {
  const tiles = drawn.filter((p) => couldWork(state, kind, p)).map((p) => ({ x: p.x, y: p.y }));
  return tiles.length ? { kind, tiles } : undefined;
}

/** Where the unit could work on its next turn if it ends this one at `from`. */
export const linePlaces = (state: GameState, u: Unit, from: Point, kind: LineKind): Point[] => [from, ...neighbors(state, from.x, from.y)].filter((p) => worksHere(state, u, from, kind, p));

/** Whether there is water to bridge within a turn or two of `at`, so that it is worth offering. */
export const waterNear = (state: GameState, at: Point): boolean => state.terrain.some((r, y) => r.some((_, x) => manhattan(at, { x, y }) <= 5 && couldWork(state, 'bridge', { x, y })));
