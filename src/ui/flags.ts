// The flags beside the objectives: each on a pole of its own, waving, and sliding down as the place is taken.

import * as Phaser from 'phaser';
import type { Side } from '../engine/types';
import { drawObjectiveFlag, tileX, tileY } from './draw';
import { TILE } from './theme';

const SHEET = 'flags';
const SHEET_URL = new URL('../assets/flags/flags.png', import.meta.url).href;
const FLAG = { w: 24, h: 20 };
const POLE = { x: 98, w: 13, h: 44 };
const WAVES = 4;
const WAVE_MS = 170;
/** Like the figures: enlarged in hard-edged steps first, then shown smaller, so the pixels stay even. */
const STEPS = 5;
const SCALE = 1.25 / STEPS;
const BIG = 'flags-big';

export function loadFlags(scene: Phaser.Scene) {
  if (!scene.textures.exists(SHEET)) scene.load.image(SHEET, SHEET_URL);
}

function enlarged(scene: Phaser.Scene): boolean {
  if (scene.textures.exists(BIG)) return true;
  if (!scene.textures.exists(SHEET)) return false;
  const source = scene.textures.get(SHEET).getSourceImage() as HTMLImageElement;
  const canvas = scene.textures.createCanvas(BIG, source.width * STEPS, source.height * STEPS);
  if (!canvas) return false;
  canvas.context.imageSmoothingEnabled = false;
  canvas.context.drawImage(source, 0, 0, source.width * STEPS, source.height * STEPS);
  canvas.refresh();
  (['union', 'confederate'] as Side[]).forEach((side, row) => {
    for (let i = 0; i < WAVES; i++) canvas.add(`${side}${i}`, 0, i * FLAG.w * STEPS, row * FLAG.h * STEPS, FLAG.w * STEPS, FLAG.h * STEPS);
  });
  canvas.add('pole', 0, POLE.x * STEPS, 0, POLE.w * STEPS, POLE.h * STEPS);
  return true;
}

/** An objective's flag. `height` is 1 at the top of the pole and 0 at its foot; `right` is the side of the tile it stands on. */
export interface ShownFlag {
  x: number;
  y: number;
  owner: Side;
  height: number;
  right: boolean;
}

/** A layer with the objectives' gold boxes and flags. Call the returned function to show them as they are now. */
export function makeFlags(scene: Phaser.Scene): (flags: ShownFlag[]) => void {
  const g = scene.add.graphics();
  if (!enlarged(scene)) {
    // drawn in code if the picture failed to load
    return (flags) => {
      g.clear();
      for (const f of flags) drawObjectiveFlag(g, f.x, f.y, f.owner, f.height, f.right);
    };
  }
  const layer = scene.add.container(0, 0);
  const views: { pole: Phaser.GameObjects.Image; cloth: Phaser.GameObjects.Image; owner: Side }[] = [];
  let wave = 0;
  scene.time.addEvent({
    delay: WAVE_MS,
    loop: true,
    callback: () => {
      wave = (wave + 1) % WAVES;
      views.forEach((v, i) => v.cloth.setFrame(`${v.owner}${(wave + i) % WAVES}`)); // not all in step
    },
  });
  return (flags) => {
    g.clear();
    flags.forEach((f, i) => {
      g.lineStyle(3, 0xd4a017, 1).strokeRect(tileX(f.x) + 2, tileY(f.y) + 2, TILE - 4, TILE - 4);
      const v = (views[i] ??= {
        pole: scene.add.image(0, 0, BIG, 'pole').setOrigin(0.5, 1).setScale(SCALE),
        cloth: scene.add.image(0, 0, BIG, `${f.owner}0`).setScale(SCALE),
        owner: f.owner,
      });
      if (!v.pole.parentContainer) layer.add([v.pole, v.cloth]);
      if (v.owner !== f.owner) v.cloth.setFrame(`${f.owner}${wave}`);
      v.owner = f.owner;
      const px = f.right ? tileX(f.x) + TILE + 5 : tileX(f.x) - 5;
      // taller than its tile, so in the top row it stands a little lower
      const foot = tileY(f.y) + TILE + (f.y > 0 ? 0 : 10);
      const top = foot - POLE.h * STEPS * SCALE;
      v.pole.setPosition(px, foot);
      const way = f.right ? 1 : -1;
      v.cloth.setOrigin(f.right ? 0 : 1, 0).setFlipX(!f.right);
      v.cloth.setPosition(px + way, top + 4 + 22 * (1 - Phaser.Math.Clamp(f.height, 0, 1)));
    });
  };
}
