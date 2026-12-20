// Campaign medals and stars.

import * as Phaser from 'phaser';
import { MEDAL_BATTLES } from '../medals';

const SHEET = new URL('../assets/medals/medals.png', import.meta.url).href;
const KEY = 'medals';
const FRAME = { frameWidth: 44, frameHeight: 64 };
/** One column for each battle in order, then the gray medal. Bronze, silver and gold are the rows. */
const COLUMNS = 25;

export function loadMedals(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, SHEET, FRAME);
}

/** The medal for a battle, with its centre at (x, y): bronze, silver or gold for 1 to 3 stars, or a plain gray one for 0. */
export function makeMedal(scene: Phaser.Scene, battle: string, stars: number, x: number, y: number, scale: number): Phaser.GameObjects.Image {
  const column = MEDAL_BATTLES.findIndex((b) => b.id === battle);
  const loaded = scene.textures.exists(KEY);
  if (loaded) scene.textures.get(KEY).setFilter(Phaser.Textures.FilterMode.NEAREST);
  return scene.add
    .image(Math.round(x), Math.round(y), KEY, stars ? (stars - 1) * COLUMNS + column : COLUMNS - 1)
    .setScale(scale)
    .setVisible(loaded);
}

const STAR = '.....#.....|.....#.....|....###....|....###....|###########|.#########.|..#######..|...#####...|..#######..|..###.###..|.##.....##.';

/** A single star, earned or still to earn, centred on (x, y). */
export function makeStar(scene: Phaser.Scene, earned: boolean, x: number, y: number, scale: number): Phaser.GameObjects.Image {
  const key = earned ? 'star-on' : 'star-off';
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 13, 13)!;
    const g = texture.getContext();
    const rows = STAR.split('|');
    const at = (x: number, y: number) => rows[y]?.[x] === '#';
    for (let y = -1; y < 12; y++)
      for (let x = -1; x < 12; x++) {
        const on = at(x, y);
        if (!on && !at(x - 1, y) && !at(x + 1, y) && !at(x, y - 1) && !at(x, y + 1)) continue;
        g.fillStyle = !on ? (earned ? '#5a3604' : '#8b7d5a') : !earned ? '#d8caa4' : x + y < 10 ? '#ffe680' : '#f0b92c';
        g.fillRect(x + 1, y + 1, 1, 1);
      }
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return scene.add.image(Math.round(x), Math.round(y), key).setScale(scale);
}

/** A row of three stars, `earned` of them bright, centred on (x, y). */
export function makeStars(scene: Phaser.Scene, earned: number, x: number, y: number, scale: number): Phaser.GameObjects.Image[] {
  return [0, 1, 2].map((i) => makeStar(scene, i < earned, x + (i - 1) * 14 * scale, y, scale));
}
