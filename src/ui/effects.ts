// Smoke, flashes, explosions and dust: short pixel art animations over the map.

import * as Phaser from 'phaser';
import { FLAME_FRAMES, FLAME_ROWS, type Flame, type FlameKind } from './flames';
import { TILE } from './theme';

const SHEET = 'effects';
const SHEET_URL = new URL('../assets/effects/effects.png', import.meta.url).href;
const CELL = 64;
const FIRES = 'fires';
const FIRES_URL = new URL('../assets/effects/fires.png', import.meta.url).href;

/** Cells of the sheet in the order they are shown, counted from 0 along the rows, and how long each stays. */
const EFFECTS = {
  volley: { cells: [0, 1, 2, 3], ms: 95 },
  cannon: { cells: [4, 5, 6, 7], ms: 110 },
  explosion: { cells: [8, 9, 10, 11], ms: 100 },
  /** What is left over a unit that is gone. */
  wreck: { cells: [10, 11], ms: 220 },
  dirt: { cells: [12], ms: 160 },
  dust: { cells: [13], ms: 120 },
  splash: { cells: [14], ms: 160 },
  sabers: { cells: [15], ms: 220 },
};
export type Effect = keyof typeof EFFECTS;

export function loadEffects(scene: Phaser.Scene) {
  if (!scene.textures.exists(SHEET)) scene.load.spritesheet(SHEET, SHEET_URL, { frameWidth: CELL, frameHeight: CELL });
  if (!scene.textures.exists(FIRES)) scene.load.spritesheet(FIRES, FIRES_URL, { frameWidth: CELL, frameHeight: CELL });
}

/** One of the flames on a burning tile (flames.ts), around the middle of the tile, flickering. `share` shrinks it toward its foot. */
export function flameSprite(scene: Phaser.Scene, f: Flame, x: number, y: number, share = 1): Phaser.GameObjects.Sprite | null {
  if (!scene.textures.exists(FIRES)) return null;
  scene.textures.get(FIRES).setFilter(Phaser.Textures.FilterMode.NEAREST);
  const name = (k: FlameKind) => `fire-${k}`;
  if (!scene.anims.exists(name(f.kind))) {
    const start = FLAME_ROWS[f.kind] * FLAME_FRAMES;
    scene.anims.create({ key: name(f.kind), frames: scene.anims.generateFrameNumbers(FIRES, { start, end: start + FLAME_FRAMES - 1 }), frameRate: 9, repeat: -1 });
  }
  const full = (f.size * TILE) / CELL;
  // the foot of the flames stays where it is
  const foot = y + f.y * TILE + (full * CELL) / 2;
  return scene.add.sprite(x + f.x * TILE, foot, FIRES).setOrigin(0.5, 1).setScale(full * share, full * share * (f.tall ?? 1)).play({ key: name(f.kind), startFrame: Math.floor(Math.random() * FLAME_FRAMES) });
}

export const hasEffects = (scene: Phaser.Scene): boolean => scene.textures.exists(SHEET);

/**
 * Show an effect centred on (x, y) and let it fade. Nothing waits for it.
 * `angle` is the way a shot points, in radians. `grow` makes it swell as it fades.
 */
export function playEffect(scene: Phaser.Scene, effect: Effect, x: number, y: number, opts: { angle?: number; scale?: number; flip?: boolean; depth?: number; grow?: number } = {}) {
  if (!hasEffects(scene)) return;
  scene.textures.get(SHEET).setFilter(Phaser.Textures.FilterMode.NEAREST);
  const { cells, ms } = EFFECTS[effect];
  const { angle = 0, scale = 1, flip = false, depth = 42, grow = 1 } = opts;
  const image = scene.add.image(x, y, SHEET, cells[0]).setDepth(depth).setScale(scale).setRotation(angle).setFlipX(flip);
  // pointing left, turn it over, so that the light still comes from above
  if (Math.cos(angle) < -0.01) image.setFlipY(true);
  cells.slice(1).forEach((cell, i) => scene.time.delayedCall(ms * (i + 1), () => image.scene && image.setFrame(cell)));
  scene.tweens.add({ targets: image, alpha: 0, scale: scale * grow, delay: ms * cells.length, duration: 240, onComplete: () => image.destroy() });
}
