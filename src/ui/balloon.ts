// Professor Lowe's balloon at Seven Pines: it floats in over the map with him in the basket, hangs there while he
// reports what he sees, and floats away. Made by art/pixellab/build_balloon.py.

import * as Phaser from 'phaser';
import type { DialogLine, Point } from '../engine/types';
import { MAP_X, MAP_Y, TILE } from './theme';

const KEY = 'balloon';
const URL_ = new URL('../assets/scenes/balloon.png', import.meta.url).href;
const W = 128;
const H = 192;
/** The balloon's middle, a little left of the picture's. */
const MID = 61 / W;
type Pose = NonNullable<DialogLine['balloon']>;
/** The frames, in order. */
const POSES: Pose[] = ['telescope', 'notebook', 'pointing'];
/** Over the map and everything on it, under the dialog. A phone shows what is at this depth with the map. */
const DEPTH = 69;

export function loadBalloon(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: W, frameHeight: H });
}

export interface Balloon {
  /** Where it hangs: its middle from side to side. */
  x: number;
  /** The tiles it covers. */
  tiles: Point[];
  /** What the professor does in the basket. */
  pose: (pose: Pose) => void;
  leave: () => void;
}

/** Float the balloon in, to hang from the top of the map over column `col`. `small`: for a phone, which shows less of the map at once. */
export function floatBalloon(scene: Phaser.Scene, col: number, mapHeight: number, small: boolean): Balloon | null {
  if (!scene.textures.exists(KEY)) return null;
  scene.textures.get(KEY).setFilter(Phaser.Textures.FilterMode.NEAREST);
  // on a phone that shows the whole width of the map, this makes two pixels of the screen for each of the picture
  const scale = small ? 1.27 : 2;
  const x = MAP_X + (col + 0.5) * TILE;
  const y = MAP_Y + (small ? 0 : 14);
  // the telegraph wire, down to the ground
  const foot = H * scale;
  const wire = scene.add.graphics().lineStyle(2, 0x2b2419, 0.9).lineBetween(0, foot - 2, 0, MAP_Y + mapHeight * TILE - y - 16);
  const picture = scene.add.image(0, 0, KEY, 0).setOrigin(MID, 0).setScale(scale);
  const body = scene.add.container(0, 0, [wire, picture]);
  const all = scene.add.container(MAP_X - W * scale, y + 50, [body]).setDepth(DEPTH);
  const bob = scene.tweens.add({ targets: body, y: 8, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  const come = scene.tweens.add({ targets: all, x, y, duration: 2200, ease: 'Sine.Out' });
  const at = (px: number, from: number) => Math.floor((px - from) / TILE);
  const [l, r, b] = [at(x - (W * scale) / 2, MAP_X), at(x + (W * scale) / 2, MAP_X), at(y + foot, MAP_Y)];
  return {
    x,
    tiles: [{ x: l, y: 0 }, { x: r, y: 0 }, { x: l, y: b }, { x: r, y: b }],
    pose: (pose) => picture.setFrame(POSES.indexOf(pose)),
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
