// Where a speaker's small portrait goes on the map, and where the tail of the speech box points. Only sums, in pixels, so
// that they can be tested without a screen: whereabouts.ts and BattleScene draw what comes out of them.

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

/** The longest that a tail gets, and how far it stays from the middle of what it points at. */
const LONGEST = 110;
const SHORT_OF = 34;

/**
 * The tail from the edge of a speech box towards the nearest of `targets` that can be seen: where it starts on the edge
 * (within one of `spans`) and where it ends. Null if there is nobody near enough: one that stops halfway points at whatever
 * is there, and the gold outline shows who speaks. `way` is -1 for up, 1 for down.
 */
export function tailTo(targets: Point[], speech: Box, way: 1 | -1, spans: [number, number][]): { from: Point; to: Point } | null {
  const edge = way < 0 ? speech.top : speech.bottom;
  const found = targets
    .filter((t) => (t.y - edge) * way > SHORT_OF / 2) // on this side of the box, and not under it
    .map((t) => {
      const x = spans.map(([l, r]) => clamp(t.x, l, r)).sort((a, b) => Math.abs(a - t.x) - Math.abs(b - t.x))[0];
      return { t, x, far: Math.hypot(t.x - x, t.y - edge) };
    })
    .sort((a, b) => a.far - b.far)[0];
  if (!found || found.far > LONGEST + SHORT_OF) return null;
  const { t, x, far } = found;
  const k = Math.max(far - SHORT_OF, 16) / far;
  return { from: { x, y: edge }, to: { x: x + (t.x - x) * k, y: edge + (t.y - edge) * k } };
}
