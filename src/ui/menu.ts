// Pieces shared by the title, campaign and battle selection screens.

import * as Phaser from 'phaser';
import { PHONE_H } from './phoneMenu';
import { lettering, GAME_H, GAME_W } from './theme';

/** The quiet stripes behind every menu screen, the bright ones and the two generals of the main menu, and the game's name. */
const ART = { backdrop: 'menu-backdrop', stripes: 'menu-stripes', generals: 'menu-generals', logo: 'menu-logo', field: 'menu-field', bush: 'menu-field-bush' };
const URLS: Record<keyof typeof ART, string> = {
  backdrop: new URL('../assets/menu/backdrop.png', import.meta.url).href,
  stripes: new URL('../assets/menu/stripes.png', import.meta.url).href,
  generals: new URL('../assets/menu/generals.png', import.meta.url).href,
  logo: new URL('../assets/menu/logo.png', import.meta.url).href,
  // a field with two armies on it, for a visitor (crabDream.ts), and the bush at its right once more, by itself, in the same place on a clear picture
  field: new URL('../assets/menu/field.png', import.meta.url).href,
  bush: new URL('../assets/menu/field-bush.png', import.meta.url).href,
};

export function loadBackdrop(scene: Phaser.Scene) {
  for (const [name, key] of Object.entries(ART)) if (!scene.textures.exists(key)) scene.load.image(key, URLS[name as keyof typeof ART]);
}

/** Where a picture of the desktop's shape is on the screen, and at what scale. A phone's screen is wider: fill it, and lose a little at the top and bottom. */
export function backdropPlace(phone?: { full: number } | null): { left: number; top: number; scale: number } {
  if (!phone) return { left: 0, top: 0, scale: 1 };
  const scale = Math.max(phone.full / GAME_W, PHONE_H / GAME_H);
  return { left: (GAME_W - GAME_W * scale) / 2, top: (PHONE_H - GAME_H * scale) / 2, scale };
}

function art(scene: Phaser.Scene, name: keyof typeof ART): Phaser.GameObjects.Image | null {
  if (!scene.textures.exists(ART[name])) return null;
  scene.textures.get(ART[name]).setFilter(Phaser.Textures.FilterMode.NEAREST);
  return scene.add.image(0, 0, ART[name]).setOrigin(0);
}

/** One that fills the screen. */
const wide = (scene: Phaser.Scene, name: keyof typeof ART, at: { left: number; top: number; scale: number }) =>
  art(scene, name)?.setPosition(at.left, at.top).setDisplaySize(GAME_W * at.scale, GAME_H * at.scale) ?? null;

/** The field with the two armies comes slowly over the generals. Returns what takes it away again. */
export function drawField(scene: Phaser.Scene, at: { left: number; top: number; scale: number }): () => void {
  const field = wide(scene, 'field', at)?.setDepth(-1.5).setAlpha(0);
  if (!field) return () => {};
  scene.tweens.add({ targets: field, alpha: 1, duration: 1500 });
  return () => {
    scene.tweens.killTweensOf(field);
    scene.tweens.add({ targets: field, alpha: 0, duration: 400, onComplete: () => field.destroy() });
  };
}

/** The bush in that picture, to go in front of something that stands behind it. */
export const drawBush = (scene: Phaser.Scene, at: { left: number; top: number; scale: number }) => wide(scene, 'bush', at);

/** The stripes behind a menu screen, or plain blue if they did not load. */
export function drawBackdrop(scene: Phaser.Scene, phone?: { full: number } | null, name: 'backdrop' | 'stripes' = 'backdrop') {
  const image = wide(scene, name, backdropPlace(phone)) ?? scene.add.rectangle(-400, 0, GAME_W + 800, 960, 0x2a83d6).setOrigin(0);
  image.setDepth(-2); // with room in front of it for a visitor (crabDream.ts)
}

/** The two generals, as tall as that, with their right side at `right` and cut off at `foot`. */
export function drawGenerals(scene: Phaser.Scene, right: number, foot: number, tall: number) {
  const image = art(scene, 'generals');
  image?.setOrigin(1, 1).setPosition(right, foot).setScale(tall / image.height).setDepth(-1.8);
}

/** The size of the game's name at its own scale. */
export const LOGO = { w: 305, h: 159 };

/** The name of the game, with its top left corner at (x, y). */
export function drawTitle(scene: Phaser.Scene, x: number, y: number, scale: number) {
  if (art(scene, 'logo')?.setPosition(x, y).setScale(scale)) return;
  scene.add.text(x, y, 'MOST\nUNCIVIL', { ...lettering(70 * scale, 'bold'), color: '#ffd21f' }).setStroke('#101c44', 10);
}

/** Heading for a menu screen. */
export function drawHeading(scene: Phaser.Scene, text: string) {
  return scene.add.text(30, 14, text, { ...lettering(40, 'bold'), color: '#fffdf0' }).setStroke('#101c44', 7);
}

