// Text on a card that scrolls when it runs past its room.

import * as Phaser from 'phaser';
import { makeScrollbar, type Scrollbar } from './widgets';

const STEP = 40;

/** Where the last of them ends. */
export const endOf = (items: Phaser.GameObjects.GameObject[]) => Math.max(...items.map((o) => (o as Phaser.GameObjects.Text).y + (o as Phaser.GameObjects.Text).height));

/** Shows only what lies between `top` and `bottom` of texts and lines, with a scrollbar at `x` if there is more. `moved` hears of every move. */
export function clipped(scene: Phaser.Scene, items: Phaser.GameObjects.GameObject[], top: number, bottom: number, x: number, drag: number, moved = () => {}): Scrollbar | null {
  const end = endOf(items);
  if (end <= bottom) return null;
  const start = items.map((o) => (o as Phaser.GameObjects.Text).y);
  const scrollTo = (row: number) => {
    items.forEach((o, i) => {
      const at = start[i] - row * STEP;
      if (o instanceof Phaser.GameObjects.Text) {
        o.setY(at);
        const from = Math.max(0, top - at);
        const to = Math.min(o.height, bottom - at);
        o.setVisible(to > from);
        if (to > from) o.setCrop(0, from, o.width, to - from);
      } else (o as Phaser.GameObjects.Rectangle).setY(at).setVisible(at >= top && at <= bottom);
    });
    moved();
  };
  const visible = Math.floor((bottom - top) / STEP);
  scrollTo(0);
  return makeScrollbar(scene, x, top, bottom - top, { total: visible + Math.ceil((end - bottom) / STEP), visible, onScroll: scrollTo, drag });
}
