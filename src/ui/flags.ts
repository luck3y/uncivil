// The flags beside the objectives: each on a pole of its own, waving, and sliding down as the place is taken.

import * as Phaser from 'phaser';
import type { Side } from '../engine/types';
import { drawObjectiveBox, drawObjectiveFlag, tileX, tileY } from './draw';
import { inkOn, labelColor } from './labelColors';
import { keepApart } from './sheets';
import { getSideLetters } from './settings';
import { MAP_Y, SIDE_COLORS, TILE } from './theme';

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
  keepApart(canvas, 0.5);
  return true;
}

/** A side's flag on its own, waving, its upper left corner at x, y: 30 wide and 25 tall. */
export function makeSideFlag(scene: Phaser.Scene, side: Side, x: number, y: number): Phaser.GameObjects.GameObject {
  if (!enlarged(scene)) {
    // the picture failed to load: the side's letter on its color, square for the Union and round for the Confederacy
    const g = scene.add.graphics();
    g.fillStyle(SIDE_COLORS[side].dark, 1);
    if (side === 'union') g.fillRect(3, 1, 23, 23);
    else g.fillCircle(14.5, 12.5, 12.5);
    const t = scene.add.text(14.5, 12.5, side === 'union' ? 'U' : 'C', { fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5);
    return scene.add.container(x, y, [g, t]);
  }
  let wave = 0;
  const flag = scene.add.image(x, y, BIG, `${side}0`).setOrigin(0).setScale(SCALE);
  const timer = scene.time.addEvent({ delay: WAVE_MS, loop: true, callback: () => flag.setFrame(`${side}${(wave = (wave + 1) % WAVES)}`) });
  flag.once(Phaser.GameObjects.Events.DESTROY, () => timer.remove());
  return flag;
}

/** An objective's flag. `height` is 1 at the top of the pole and 0 at its foot; `right` is the side of the tile it stands on. */
export interface ShownFlag {
  x: number;
  y: number;
  /** Null while nobody holds the place: a bare pole. */
  owner: Side | null;
  height: number;
  right: boolean;
}

/** Over the figures, which may be packed round the place until neither its box nor its flag can be seen. */
const BADGE_DEPTH = 5.2;

/**
 * A square on top of each pole for the Union or a circle for the Confederacy, so that nobody needs to tell blue from red to see who holds a place.
 * It has a star, or the side's letter if the player has those on.
 * Its gold rim tells it from the letters of the units.
 */
function makeBadges(scene: Phaser.Scene): (flags: ShownFlag[]) => void {
  const g = scene.add.graphics().setDepth(BADGE_DEPTH);
  const letters: Phaser.GameObjects.Text[] = [];
  return (flags) => {
    g.clear();
    flags.forEach((f, i) => {
      const x = poleX(f);
      const y = Math.max(MAP_Y + 4, tileY(f.y) - 23);
      const own = f.owner ? labelColor(f.owner, 'side', SIDE_COLORS[f.owner].dark) : 0xffd21f;
      for (const [r, color] of [[11, 0x101c44], [9.5, 0xffd21f], [7, own]]) {
        g.fillStyle(color, 1);
        if (f.owner === 'union') g.fillRect(x - r, y - r, r * 2, r * 2);
        else g.fillCircle(x, y, r + 0.5);
      }
      letters[i] ??= scene.add.text(0, 0, '', { fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#ffffff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(BADGE_DEPTH);
      letters[i].setText(!f.owner || !getSideLetters() ? '★' : f.owner === 'union' ? 'U' : 'C').setColor(inkOn(own)).setPosition(x, y);
    });
  };
}

const poleX = (f: ShownFlag) => (f.right ? tileX(f.x) + TILE + 5 : tileX(f.x) - 5);

/** A layer with the objectives' boxes and flags. Call the returned function to show them as they are now. */
export function makeFlags(scene: Phaser.Scene): (flags: ShownFlag[]) => void {
  const g = scene.add.graphics();
  if (!enlarged(scene)) {
    // drawn in code if the picture failed to load
    const badge = makeBadges(scene);
    return (flags) => {
      g.clear();
      for (const f of flags) drawObjectiveFlag(g, f.x, f.y, f.owner, f.height, f.right);
      badge(flags);
    };
  }
  const layer = scene.add.container(0, 0);
  const badge = makeBadges(scene);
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
    badge(flags);
    flags.forEach((f, i) => {
      drawObjectiveBox(g, f.x, f.y, f.owner);
      const v = (views[i] ??= {
        pole: scene.add.image(0, 0, BIG, 'pole').setOrigin(0.5, 1).setScale(SCALE),
        cloth: scene.add.image(0, 0, BIG, `${f.owner ?? 'union'}0`).setScale(SCALE),
        owner: f.owner ?? 'union',
      });
      if (!v.pole.parentContainer) layer.add([v.pole, v.cloth]);
      v.cloth.setVisible(!!f.owner);
      if (f.owner && v.owner !== f.owner) {
        v.cloth.setFrame(`${f.owner}${wave}`);
        v.owner = f.owner;
      }
      const px = poleX(f);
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
