// Where a speaker's small portrait goes on the map. Only sums, in pixels, so
// that they can be tested without a screen: whereabouts.ts draws what comes out of them.

import type { Point } from '../engine/types';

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
 * The middle of the portrait of someone at `at`: just above a place on the map, or at the edge of the map nearest to one
 * beyond it, clear of units if it can be. Null if the speech box covers that, for a portrait anywhere else would say that
 * they are where they are not.
 *
 * `size` is the portrait with its arrow and name, `step` a tile, and `busy` the middles of the units.
 */
export function headPlace(at: Point, map: Box, speech: Box, size: { w: number; h: number }, step: number, busy: Point[]): Point | null {
  const inside = at.x > map.left && at.x < map.right && at.y > map.top && at.y < map.bottom;
  const x = (v: number) => clamp(v, map.left + size.w / 2, map.right - size.w / 2);
  const y = (v: number) => clamp(v, map.top + size.h / 2, map.bottom - size.h / 2);
  const free = (p: Point) => !overlaps(around(p, size.w, size.h), speech);
  if (inside) {
    const p = { x: x(at.x), y: y(at.y - size.h / 2 - 6) };
    return free(p) ? p : null;
  }
  // slide along the edge, but not away from it
  const alongY = at.x <= map.left || at.x >= map.right;
  const places = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => ({ x: x(at.x + (alongY ? 0 : i * step)), y: y(at.y + (alongY ? i * step : 0)) })).filter(free);
  const clear = (p: Point) => !busy.some((u) => overlaps(around(p, size.w - 40, size.h - 40), around(u, step, step)));
  return places.find(clear) ?? places[0] ?? null;
}
