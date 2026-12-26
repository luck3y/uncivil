// The kinds of units as silhouettes, for the list in the side panel. The picture is made by art/pixellab/build_silhouettes.py.

import type * as Phaser from 'phaser';
import type { UnitType } from '../engine/types';

const URL_ = new URL('../assets/units/silhouettes.png', import.meta.url).href;
const KEY = 'unit-silhouettes';
const W = 64;
/** As high as the tallest, and the width of each, in the order of the sheet. */
export const SILHOUETTE_H = 32;
export const SILHOUETTES: Record<UnitType, number> = {
  infantry: 26, cavalry: 36, dismounted: 58, artillery: 48, horse: 54, mortar: 36, sharpshooter: 40, civilian: 22,
  wagon: 40, engineer: 30, signal: 25, ambulance: 40, ordnance: 40, ironclad: 54, gunboat: 48,
};

export function loadSilhouettes(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: W, frameHeight: SILHOUETTE_H });
}

export const hasSilhouettes = (scene: Phaser.Scene) => scene.textures.exists(KEY);
/** How wide a kind is when the sheet is `h` high. */
export const silhouetteWidth = (type: UnitType, h: number) => SILHOUETTES[type] * Math.min(1, h / SILHOUETTE_H);

/** One kind of unit, `h` high at most, by its top left corner; or null if the picture failed to load. */
export function makeSilhouette(scene: Phaser.Scene, type: UnitType, h: number, color: number): (Phaser.GameObjects.Image & { shownWidth: number }) | null {
  if (!hasSilhouettes(scene)) return null;
  const img = scene.add.image(0, 0, KEY, Object.keys(SILHOUETTES).indexOf(type)).setOrigin(0).setTint(color).setName(type);
  const scale = Math.min(1, h / SILHOUETTE_H);
  img.setCrop(0, 0, SILHOUETTES[type], SILHOUETTE_H).setScale(scale);
  return Object.assign(img, { shownWidth: silhouetteWidth(type, h) });
}
