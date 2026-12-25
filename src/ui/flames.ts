// How a burning tile looks, by what burns there: flames among the trees, one great blaze over a house, small ones along
// logs and in grass. No Phaser here, so that the tests can read it.

import type { Terrain } from '../engine/types';

export type FlameKind = 'grove' | 'blaze' | 'low' | 'wide';

/** Rows of fires.png, and how many frames each has. */
export const FLAME_ROWS: Record<FlameKind, number> = { grove: 0, blaze: 1, low: 2, wide: 3 };
export const FLAME_FRAMES = 8;

export interface Flame {
  kind: FlameKind;
  /** From the middle of the tile, as a share of its width. */
  x: number;
  y: number;
  /** Its frame against the tile: 1 fills it. */
  size: number;
  /** Drawn this many times as tall as it is in the picture. */
  tall?: number;
}

export function flamesOn(terrain: Terrain): Flame[] {
  if (terrain === 'house' || terrain === 'town' || terrain === 'fort') return [{ kind: 'blaze', x: 0, y: -0.14, size: 1.25 }];
  if (terrain === 'woods') return [{ kind: 'grove', x: 0, y: -0.12, size: 1.35 }];
  return [
    { kind: 'low', x: -0.28, y: -0.2, size: 1.45 },
    { kind: 'low', x: 0.27, y: -0.26, size: 1.3 },
    { kind: 'low', x: 0.02, y: -0.16, size: 1.7 },
  ];
}

/** In front of a unit whose tile burns: a wide fire at its feet, from one side of the tile to the other, low enough to show who it is. */
export const FLAME_IN_FRONT: Flame = { kind: 'wide', x: 0, y: 0.08, size: 1, tall: 1.8 };

/** Fires shrink as they burn down: the share of its full size with this many rounds to go (3 when it has just caught). */
export const flameSize = (turns: number): number => [0.7, 0.7, 0.85, 1][Math.max(0, Math.min(3, turns))];
