// Which part of the map a phone shows as the player's turn comes.

import type { GameState, Point } from '../engine/types';

const WEIGHT = 3;

/** The tiles of the army whose turn it is. A unit with an enemy beside it is there three times: it needs looking at first. */
export function armyTiles(state: GameState): Point[] {
  const mine = state.units.filter((u) => u.side === state.active);
  const foes = state.units.filter((u) => u.side !== state.active);
  return mine.flatMap((u) => Array.from({ length: foes.some((f) => Math.abs(f.x - u.x) + Math.abs(f.y - u.y) === 1) ? WEIGHT : 1 }, () => ({ x: u.x, y: u.y })));
}

/** Those of the tiles that are in one window of `w` by `h` tiles, as many as possible. */
export function mostOf(tiles: Point[], w: number, h: number): Point[] {
  let best: Point[] = [];
  for (const { x } of tiles)
    for (const { y } of tiles) {
      const seen = tiles.filter((t) => t.x >= x && t.x < x + w && t.y >= y && t.y < y + h);
      if (seen.length > best.length) best = seen;
    }
  return best;
}

/**
 * The move that brings one of the `covered` places of an objective out from under the buttons, and leaves in view all of `others` that are in view now;
 * or null if there is none. `movesFor` has the ways to do it, of which the shortest that will do is taken; `seen` tells whether a place would be in view with the map's middle at a point.
 */
export function uncovering(covered: Point[], others: Point[], from: Point, movesFor: (t: Point) => Point[], seen: (t: Point, at: Point) => boolean): Point | null {
  const now = others.filter((t) => seen(t, from));
  const far = (p: Point) => Math.hypot(p.x - from.x, p.y - from.y);
  return covered.flatMap((t) => movesFor(t).filter((at) => seen(t, at) && now.every((o) => seen(o, at)))).sort((a, b) => far(a) - far(b))[0] ?? null;
}

/**
 * Where the middle of a phone's screen may look, across a map from `left` to `right` that is seen at `zoom` on a screen `wide`. A map that is narrower than the
 * screen stands to the left of the buttons, which take the last `buttons` of it, as far as it can. `over` is how much further the map may go to the left.
 */
export function acrossMap(left: number, right: number, zoom: number, wide: number, buttons: number, over: number): { from: number; to: number } {
  const half = wide / 2 / zoom;
  const size = (right - left) * zoom;
  // on the screen, from its left edge
  const middle = Math.min(wide / 2, Math.max(size / 2, wide - buttons - size / 2));
  const from = size >= wide ? left + half : (left + right) / 2 + (wide / 2 - middle) / zoom;
  return { from, to: Math.max(from, right - half + over) };
}

/**
 * The zoom at which a map of `map` can be seen whole on a screen of `screen`: beside or above the `buttons` in its corner if it stays at least at `least` for
 * that (`clear`), or else with them on it. `above`: it is larger above them than beside them.
 */
export function wholeMap(map: { w: number; h: number }, screen: { w: number; h: number }, buttons: { w: number; h: number }, least: number): { zoom: number; clear: boolean; above: boolean } {
  const all = Math.min(screen.w / map.w, screen.h / map.h);
  const [beside, over] = [(screen.w - buttons.w) / map.w, (screen.h - buttons.h) / map.h];
  const off = Math.min(all, Math.max(beside, over));
  const above = over > beside && off >= least;
  return off >= least ? { zoom: off, clear: true, above } : { zoom: all, clear: false, above };
}

/** The orders in rows along the foot of a tablet, under the map: how many in a row and how wide each is. One row if they are no narrower than `least` in it. */
export function inStrip(count: number, room: number, gap: number, least: number, most: number): { perRow: number; w: number } {
  const perRow = Math.min(count, Math.max(1, Math.floor((room + gap) / (least + gap))));
  // even rows, rather than one full and one nearly empty
  const even = Math.ceil(count / Math.ceil(count / perRow));
  return { perRow: even, w: Math.min(most, Math.floor((room - (even - 1) * gap) / even)) };
}

export interface Pane { left: number; right: number; top: number; foot: number }
interface Box { x: number; y: number; w: number; h: number }

/**
 * Where to look, so that a part of the map is inside one of these panes of the screen, which nothing covers: the one that takes the least moving among
 * those it fits in, or the first if it fits in none. All of `pane` is on the screen, whose middle looks at `from`; `zoom` is from the map to the screen.
 */
export function leastMove(box: Box, panes: Pane[], from: Point, middle: Point, zoom: number): Point {
  const along = (lo: number, size: number, at: number, room: number) => (size >= room ? lo + size / 2 : Math.min(Math.max(at, lo + size - room / 2), lo + room / 2));
  const aims = panes.map((p) => {
    // how far the middle of the pane is from the middle of the screen, on the map
    const [dx, dy] = [((p.left + p.right) / 2 - middle.x) / zoom, ((p.top + p.foot) / 2 - middle.y) / zoom];
    const [w, h] = [(p.right - p.left) / zoom, (p.foot - p.top) / zoom];
    const at = { x: along(box.x, box.w, from.x + dx, w) - dx, y: along(box.y, box.h, from.y + dy, h) - dy };
    return { at, fits: box.w <= w && box.h <= h, far: Math.hypot(at.x - from.x, at.y - from.y) };
  });
  const good = aims.filter((a) => a.fits);
  return (good.length ? good.reduce((a, b) => (b.far < a.far ? b : a)) : aims[0]).at;
}
