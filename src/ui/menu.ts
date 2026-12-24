// Pieces shared by the title, campaign and battle selection screens.

import * as Phaser from 'phaser';
import { lettering, GAME_H, GAME_W } from './theme';

const BACKDROP = 'backdrop';
const BACKDROP_URL = new URL('../assets/menu/backdrop.png', import.meta.url).href;

const TITLE = 'title-lettering';
const TITLE_URL = new URL('../assets/menu/title.png', import.meta.url).href;

export function loadBackdrop(scene: Phaser.Scene) {
  if (!scene.textures.exists(TITLE)) scene.load.image(TITLE, TITLE_URL);
  if (!scene.textures.exists(BACKDROP)) scene.load.image(BACKDROP, BACKDROP_URL);
}

/** Where the picture is on the screen, and at what scale. A phone's screen is wider: fill it, and lose a little at the top and bottom. */
export function backdropPlace(phone?: { left: number; w: number } | null): { left: number; top: number; scale: number } {
  const scale = phone ? phone.w / GAME_W : 1;
  return { left: phone?.left ?? 0, top: (GAME_H - GAME_H * scale) / 2, scale };
}

const BRUSH = 'backdrop-brush';

/** The dark bushes at the right of the picture once more, by themselves, to go in front of something that stands behind them. */
export function drawBrush(scene: Phaser.Scene, at: { left: number; top: number; scale: number }): Phaser.GameObjects.Image | null {
  if (!scene.textures.exists(BACKDROP)) return null;
  if (!scene.textures.exists(BRUSH)) {
    const picture = scene.textures.get(BACKDROP).getSourceImage() as HTMLImageElement;
    const { width: w, height: h } = picture;
    const canvas = scene.textures.createCanvas(BRUSH, w, h)!;
    const ctx = canvas.getContext();
    ctx.drawImage(picture, 0, 0);
    const image = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < w * h; i++) {
      const [r, g, b] = image.data.subarray(i * 4, i * 4 + 3);
      const inBrush = i % w > w * 0.8 && Math.floor(i / w) > h * 0.65;
      if (!inBrush || r + g + b > 110) image.data[i * 4 + 3] = 0;
    }
    ctx.putImageData(image, 0, 0);
    canvas.refresh();
    canvas.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return scene.add.image(at.left, at.top, BRUSH).setOrigin(0).setDisplaySize(GAME_W * at.scale, GAME_H * at.scale);
}

/** Two armies across a field from a cannon, or plain hills if the picture did not load. */
export function drawBackdrop(scene: Phaser.Scene, phone?: { left: number; w: number } | null) {
  if (scene.textures.exists(BACKDROP)) {
    scene.textures.get(BACKDROP).setFilter(Phaser.Textures.FilterMode.NEAREST);
    const image = scene.add.image(0, 0, BACKDROP).setOrigin(0).setDepth(-2); // with room in front of it for a visitor (crabDream.ts)
    const at = backdropPlace(phone);
    image.setPosition(at.left, at.top).setDisplaySize(GAME_W * at.scale, GAME_H * at.scale);
    return;
  }
  const g = scene.add.graphics();
  g.fillGradientStyle(0x3f8fd6, 0x3f8fd6, 0xfbe6b4, 0xfbe6b4, 1);
  g.fillRect(-400, 0, GAME_W + 800, GAME_H * 0.62);
  g.fillStyle(0x7fbd4c, 1).fillRect(-400, GAME_H * 0.62, GAME_W + 800, GAME_H * 0.38);
  g.fillStyle(0x93cb5c, 1);
  for (let i = 0; i < 7; i++) g.fillEllipse(120 + i * 190, GAME_H * 0.63, 340, 70);
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50;
    const y = GAME_H * 0.6 - (i % 3) * 6;
    const r = 18 + (i % 4) * 3;
    g.fillStyle(0x235a2c, 1).fillCircle(x, y, r);
    g.fillStyle(0x3f9440, 1).fillCircle(x - 1, y - 2, r - 3);
    g.fillStyle(0x77c65a, 1).fillCircle(x - r * 0.3, y - r * 0.4, r * 0.4);
  }
}

/** The name of the game on its wooden sign, 496 pixels wide, with its top left corner at (x, y). */
export function drawTitle(scene: Phaser.Scene, x: number, y: number) {
  if (scene.textures.exists(TITLE)) {
    scene.textures.get(TITLE).setFilter(Phaser.Textures.FilterMode.NEAREST);
    scene.add.image(x, y, TITLE).setOrigin(0);
    return;
  }
  scene.add.text(x, y + 26, 'MOST UNCIVIL', { ...lettering(84, 'bold'), color: '#efe3c2' }).setStroke('#1b1712', 8);
}

/** Heading for a menu screen. */
export function drawHeading(scene: Phaser.Scene, text: string) {
  scene.add.text(30, 14, text, { ...lettering(40, 'bold'), color: '#efe3c2' }).setStroke('#1b1712', 7);
}

