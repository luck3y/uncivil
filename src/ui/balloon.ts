// Professor Lowe's balloon at Seven Pines: it floats in over the map with him in the basket, hangs there while he
// reports what he sees, and floats away. Drawn by art/build_balloon.py.

import * as Phaser from 'phaser';
import type { Point } from '../engine/types';
import { MAP_X, MAP_Y, TILE } from './theme';

const KEY = 'balloon';
const URL_ = new URL('../assets/scenes/balloon.png', import.meta.url).href;
const W = 112;
const H = 176;
/** Over the map and everything on it, under the dialog. A phone shows what is at this depth with the map. */
const DEPTH = 69;

export function loadBalloon(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.image(KEY, URL_);
}

export interface Balloon {
  /** Where it hangs: its middle from side to side. */
  x: number;
  /** The tiles it covers. */
  tiles: Point[];
  leave: () => void;
}

/** Float the balloon in, to hang from the top of the map over column `col`. `small`: for a phone, which shows less of the map at once. */
export function floatBalloon(scene: Phaser.Scene, col: number, mapHeight: number, small: boolean): Balloon | null {
  if (!scene.textures.exists(KEY)) return null;
  scene.textures.get(KEY).setFilter(Phaser.Textures.FilterMode.NEAREST);
  const scale = small ? 1.25 : 2;
  const x = MAP_X + (col + 0.5) * TILE;
  const y = MAP_Y + 14;
  // the telegraph wire, down to the ground
  const foot = H * scale;
  const wire = scene.add.graphics().lineStyle(2, 0x2b2419, 0.9).lineBetween(0, foot - 2, 0, MAP_Y + mapHeight * TILE - y - 16);
  const body = scene.add.container(0, 0, [wire, scene.add.image(0, 0, KEY).setOrigin(0.5, 0).setScale(scale)]);
  const all = scene.add.container(MAP_X - W * scale, y + 50, [body]).setDepth(DEPTH);
  const bob = scene.tweens.add({ targets: body, y: 8, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  const come = scene.tweens.add({ targets: all, x, y, duration: 2200, ease: 'Sine.Out' });
  const at = (px: number, from: number) => Math.floor((px - from) / TILE);
  const [l, r, b] = [at(x - (W * scale) / 2, MAP_X), at(x + (W * scale) / 2, MAP_X), at(y + foot, MAP_Y)];
  return {
    x,
    tiles: [{ x: l, y: 0 }, { x: r, y: 0 }, { x: l, y: b }, { x: r, y: b }],
    leave: () => {
      come.stop();
      scene.tweens.add({
        targets: all,
        x: all.x + 260,
        y: -foot - 60,
        duration: 3200,
        ease: 'Sine.In',
        onComplete: () => {
          bob.stop();
          all.destroy();
        },
      });
    },
  };
}
