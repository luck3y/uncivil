// Color filters for colorblind players, laid over the whole picture. They don't show what colorblindness looks like, as
// the ones in many games do: each moves the difference that its players can't see into colors that they can.

import type * as Phaser from 'phaser';

export type ColorFilter = 'off' | 'deutan' | 'protan' | 'tritan' | 'mono';

/** The rows of a matrix that makes a new red, green and blue out of the old ones. */
type Matrix = readonly (readonly number[])[];

/**
 * The filters, those that most people need first. Each matrix was fitted to the colors that matter in this game (the two
 * sides first of all) with the model of color vision by Machado, Oliveira and Fernandes (2009), at full strength and at
 * half, for milder cases. Every row adds up to 1, so that white, gray and black stay as they are. The filters commonly
 * found in games would do harm here: they make the red and the blue of the two sides look alike.
 * tests/colors.test.ts measures all of this.
 */
export const COLOR_FILTERS: readonly { id: ColorFilter; name: string; also: string; matrix: Matrix }[] = [
  { id: 'off', name: 'Off', also: '', matrix: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { id: 'deutan', name: 'Green-weak', also: 'Deuteranopia, deuteranomaly', matrix: [[1.83, -0.86, 0.03], [0.15, 0.77, 0.08], [-0.05, 0.09, 0.96]] },
  { id: 'protan', name: 'Red-weak', also: 'Protanopia, protanomaly', matrix: [[0.77, 0.23, 0], [0.08, 1.01, -0.09], [-0.33, 0.34, 0.99]] },
  { id: 'tritan', name: 'Blue-weak', also: 'Tritanopia, tritanomaly', matrix: [[1.07, -0.14, 0.07], [-0.1, 0.72, 0.38], [-0.38, 0.08, 1.3]] },
  // gray, but not as light and dark as the colors are: the two sides would be the same gray
  { id: 'mono', name: 'No color', also: 'Achromatopsia', matrix: [[0.36, 0, 0.64], [0.36, 0, 0.64], [0.36, 0, 0.64]] },
];

/** The matrix of a filter at a strength from 0, nothing, to 1. */
export function colorMatrix(id: ColorFilter, strength: number): number[][] {
  const { matrix } = COLOR_FILTERS.find((f) => f.id === id)!;
  return matrix.map((row, i) => row.map((v, j) => (i === j ? 1 : 0) * (1 - strength) + v * strength));
}

const KEY = 'uncivil.colorFilter';
const STRENGTH_KEY = 'uncivil.colorStrength';
let filter: ColorFilter = 'off';
let strength = 1;

try {
  const f = localStorage.getItem(KEY);
  filter = COLOR_FILTERS.find((x) => x.id === f)?.id ?? 'off';
  const s = parseFloat(localStorage.getItem(STRENGTH_KEY) ?? '');
  if (s >= 0 && s <= 1) strength = s;
} catch {
  // no storage: off
}

const keep = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // not remembered, but it still works until the game is closed
  }
};

export const getColorFilter = (): ColorFilter => filter;
export const getColorStrength = (): number => strength;

export function setColorFilter(f: ColorFilter) {
  filter = f;
  keep(KEY, f);
}

export function setColorStrength(s: number) {
  strength = Math.min(1, Math.max(0, s));
  keep(STRENGTH_KEY, String(strength));
}

let resting = false;
/** Without the filter for a while: a video is for everyone to watch. */
export const restColors = (on: boolean) => void (resting = on);

/** Lay the chosen filter over everything that the game draws, from now on. */
export function watchColors(game: Phaser.Game) {
  const laid = new Map<Phaser.Cameras.Scene2D.Camera, { lens: Phaser.Filters.ColorMatrix; as: string }>();
  // looked at before every picture: screens and their cameras come and go
  game.events.on('prerender', () => {
    const as = resting || filter === 'off' ? '' : `${filter} ${strength}`;
    if (!as && !laid.size) return;
    const seen = new Set<Phaser.Cameras.Scene2D.Camera>();
    for (const scene of game.scene.scenes) {
      if (!scene.sys.isVisible() || !scene.sys.isActive()) continue;
      for (const camera of scene.cameras.cameras) {
        const list = camera.filters?.external;
        if (!list) continue; // drawn without WebGL
        let mine = laid.get(camera);
        // a camera that starts again has lost its filters
        if (mine && !list.list.includes(mine.lens)) mine = void laid.delete(camera) as undefined;
        if (!as) continue;
        seen.add(camera);
        if (!mine) laid.set(camera, (mine = { lens: list.addColorMatrix(), as: '' }));
        if (mine.as === as) continue;
        mine.as = as;
        mine.lens.colorMatrix.set([...colorMatrix(filter, strength).flatMap((row) => [...row, 0, 0]), 0, 0, 0, 1, 0]);
      }
    }
    for (const [camera, { lens }] of laid) {
      if (seen.has(camera)) continue;
      camera.filters?.external.remove(lens);
      laid.delete(camera);
    }
  });
}
