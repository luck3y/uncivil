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
