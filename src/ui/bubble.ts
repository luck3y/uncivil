// Where whoever speaks is, and where their small portrait goes on the map. Nothing is drawn here, so that it can be tested
// without a screen: whereabouts.ts draws what comes out.

import { pendingReinforcements, reinforcementEdge } from '../engine/rules';
import type { Character, GameState, Point, Scenario, Unit } from '../engine/types';

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const around = (p: Point, w: number, h: number): Box => ({ left: p.x - w / 2, right: p.x + w / 2, top: p.y - h / 2, bottom: p.y + h / 2 });

/**
 * The middle of the portrait of someone at `at`, beyond the map: at the edge nearest to it, clear of units if it can be. Null if the speech box covers that, for a portrait anywhere else would say that
 * they are where they are not.
 *
 * `size` is the portrait with its arrow and name, `step` a tile, `busy` the middles of the units, and `others` those of the
 * portraits that are there already.
 */
export function headPlace(at: Point, map: Box, speech: Box, size: { w: number; h: number }, step: number, busy: Point[], others: Point[] = []): Point | null {
  const x = (v: number) => clamp(v, map.left + size.w / 2, map.right - size.w / 2);
  const y = (v: number) => clamp(v, map.top + size.h / 2, map.bottom - size.h / 2);
  const free = (p: Point) => !overlaps(around(p, size.w, size.h), speech) && !others.some((o) => overlaps(around(p, size.w, size.h), around(o, size.w, size.h)));
  // slide along the edge, but not away from it
  const alongY = at.x <= map.left || at.x >= map.right;
  const places = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => ({ x: x(at.x + (alongY ? 0 : i * step)), y: y(at.y + (alongY ? i * step : 0)) })).filter(free);
  const clear = (p: Point) => !busy.some((u) => overlaps(around(p, size.w - 40, size.h - 40), around(u, step, step)));
  return places.find(clear) ?? places[0] ?? null;
}

/**
 * Where a commander without a unit is shown: beyond the edge of the map behind their own army, which is the way from the
 * middle of the enemy, `foe`, through `at`. All in tiles.
 */
export function behindLines(at: Point, foe: Point | null, width: number, height: number): Point {
  const mid = { x: (width - 1) / 2, y: (height - 1) / 2 };
  let from = foe ?? mid;
  if (Math.hypot(at.x - from.x, at.y - from.y) < 1) from = mid;
  const dx = at.x - from.x;
  const dy = at.y - from.y;
  // how many times that way it takes to get to the edges on that side
  const tx = dx ? ((dx > 0 ? width - 1 : 0) - from.x) / dx : Infinity;
  const ty = dy ? ((dy > 0 ? height - 1 : 0) - from.y) / dy : Infinity;
  if (tx < ty) return { x: dx > 0 ? width + 2 : -3, y: Math.round(from.y + dy * tx) };
  if (ty === Infinity) return { x: Math.round(at.x), y: -3 };
  return { x: Math.round(from.x + dx * ty), y: dy > 0 ? height + 2 : -3 };
}

/** Where a commander is: with units on the map, or at a spot beyond its edge. */
export interface Whereabouts {
  units: Unit[];
  spot: Point | null;
}

const onMap = ({ width, height }: Scenario, p: Point) => p.x >= 0 && p.y >= 0 && p.x < width && p.y < height;

const middle = (units: Point[]): Point | null => (units.length ? { x: units.reduce((n, u) => n + u.x, 0) / units.length, y: units.reduce((n, u) => n + u.y, 0) / units.length } : null);

/** Beyond the edge behind their army as it stood when the battle began, so that they are always found in the same place. */
function behind({ units, width, height }: Scenario, ch: Character, at?: Point): Point | null {
  if (ch.side === 'neutral') return null;
  const where = at ?? middle(units.filter((u) => u.side === ch.side));
  return where && behindLines(where, middle(units.filter((u) => u.side !== ch.side)), width, height);
}

/**
 * `from` overrides where the commander is, for a line about being there; `lastSeen` remembers units that have been on the
 * map. Someone without a unit is shown beyond the edge behind their army, even if they were really somewhere on the map: a
 * portrait pointing at bare ground looks like a mistake.
 */
export function whereabouts(state: GameState, ch: Character, lastSeen: Map<string, Point>, from?: Point): Whereabouts {
  const beyond = (p: Point) => ({ units: [], spot: onMap(state.scenario, p) ? behind(state.scenario, ch, p) : p });
  if (from) return beyond(from);
  const theirs = [...(ch.units ?? []), ...(typeof ch.at === 'string' ? [ch.at] : [])];
  const units = state.units.filter((u) => ch.units?.includes(u.id));
  if (units.length) return { units, spot: null };
  if (typeof ch.at === 'object') return beyond(ch.at);
  const host = state.units.find((k) => k.id === ch.at);
  if (host) return { units: [host], spot: null };
  // still on the road: beyond the edge that the next of their units will come from
  if (ch.side !== 'neutral' && pendingReinforcements(state, ch.side)) {
    const { width, height, reinforcements } = state.scenario;
    for (const r of [...reinforcements].sort((a, b) => a.turn - b.turn)) {
      const u = r.units.find((k) => theirs.includes(k.id) && !lastSeen.has(k.id));
      if (!u) continue;
      const edge = reinforcementEdge(state.scenario, r, u);
      return { units: [], spot: { x: edge === 'west' ? -3 : edge === 'east' ? width + 2 : u.x, y: edge === 'north' ? -3 : edge === 'south' ? height + 2 : u.y } };
    }
  }
  return { units: [], spot: behind(state.scenario, ch) };
}
