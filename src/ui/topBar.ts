// The bar over a battle: striped blue, with a navy plate for each thing it tells. The plates are flat, since they are only
// read, where buttons are raised. They have the same place and size in every battle, whatever its name.

import type * as Phaser from 'phaser';
import { MAP_X, PANEL_X } from './theme';
import { leaning } from './widgets';

const [BLUE, STRIPE, NAVY, PLATE, RIM] = [0x2359b8, 0x2b66c9, 0x101c44, 0x17264f, 0x6fa0ea];

/** On a computer: how high the bar is, and where its plates are over the map, the middle one over the map's middle. */
export const BAR_H = 46;
export const PLATE_Y = 4;
export const PLATE_H = 37;
export const PLATES = (() => {
  const [gap, name] = [10, 292];
  const side = (PANEL_X - 8 - MAP_X - name - 2 * gap) / 2;
  return { time: { x: MAP_X, w: side }, name: { x: MAP_X + side + gap, w: name }, weather: { x: MAP_X + side + name + 2 * gap, w: side } };
})();

/** The bar itself, `w` wide and `h` high from the top left of `g`, with a navy line at its foot. */
export function drawBar(g: Phaser.GameObjects.Graphics, w: number, h: number) {
  g.fillStyle(BLUE, 1).fillRect(0, 0, w, h);
  g.fillStyle(STRIPE, 1);
  // the stripes end at the sides, and don't stick out
  for (let x = -h; x < w; x += 84) {
    const [a, b] = [Math.max(0, x), Math.min(w, x + 42)];
    if (x >= 0 && x + 42 + h <= w) g.fillPoints([{ x: x + h, y: 0 }, { x: x + 42 + h, y: 0 }, { x: b, y: h }, { x: a, y: h }] as Phaser.Math.Vector2[], true);
  }
  g.fillStyle(NAVY, 1).fillRect(0, h - 3, w, 3);
}

/** A plate for something to read. */
export function drawInfoPlate(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, fill = PLATE) {
  g.fillStyle(NAVY, 1).fillPoints(leaning(x, y, w, h, 0), true);
  g.fillStyle(RIM, 1).fillPoints(leaning(x, y, w, h, 2), true);
  g.fillStyle(fill, 1).fillPoints(leaning(x, y, w, h, 3.5), true);
}
