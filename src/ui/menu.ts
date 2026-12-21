// Pieces shared by the title, campaign and battle selection screens.

import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { getHistorical, setHistorical } from './settings';
import { lettering, GAME_H, GAME_W, INK } from './theme';
import { icon, labelPlate } from './widgets';

const BACKDROP = 'backdrop';
const BACKDROP_URL = new URL('../assets/menu/backdrop.png', import.meta.url).href;

const TITLE = 'title-lettering';
const TITLE_URL = new URL('../assets/menu/title.png', import.meta.url).href;

export function loadBackdrop(scene: Phaser.Scene) {
  if (!scene.textures.exists(TITLE)) scene.load.image(TITLE, TITLE_URL);
  if (!scene.textures.exists(BACKDROP)) scene.load.image(BACKDROP, BACKDROP_URL);
}

/** Morning over a farm road, or plain hills if the picture did not load. */
export function drawBackdrop(scene: Phaser.Scene) {
  if (scene.textures.exists(BACKDROP)) {
    scene.textures.get(BACKDROP).setFilter(Phaser.Textures.FilterMode.NEAREST);
    scene.add.image(0, 0, BACKDROP).setOrigin(0).setDisplaySize(GAME_W, GAME_H);
    return;
  }
  const g = scene.add.graphics();
  g.fillGradientStyle(0x3f8fd6, 0x3f8fd6, 0xfbe6b4, 0xfbe6b4, 1);
  g.fillRect(0, 0, GAME_W, GAME_H * 0.62);
  g.fillStyle(0x7fbd4c, 1).fillRect(0, GAME_H * 0.62, GAME_W, GAME_H * 0.38);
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

/** The name of the game on its wooden sign, twice its size, with its top left corner at (x, y). */
export function drawTitle(scene: Phaser.Scene, x: number, y: number) {
  if (scene.textures.exists(TITLE)) {
    scene.textures.get(TITLE).setFilter(Phaser.Textures.FilterMode.NEAREST);
    scene.add.image(x, y, TITLE).setOrigin(0).setScale(2);
    return;
  }
  scene.add.text(x, y + 26, 'MOST UNCIVIL', { ...lettering(84, 'bold'), color: '#efe3c2' }).setStroke('#1b1712', 8);
}

/** Heading for a menu screen. */
export function drawHeading(scene: Phaser.Scene, text: string) {
  scene.add.text(30, 14, text, { ...lettering(40, 'bold'), color: '#efe3c2' }).setStroke('#1b1712', 7);
}

/** Tick box for historical mode, centred on (cx, y). */
export function addHistoricalCheckbox(scene: Phaser.Scene, cx: number, y: number) {
  addCheckbox(scene, cx, y, 'Historical mode: see what each unit really did next', getHistorical, setHistorical);
}

/** Tick box for annihilation, centred on (cx, y). */
export function addAnnihilationCheckbox(scene: Phaser.Scene, cx: number, y: number, get: () => boolean, set: (on: boolean) => void) {
  addCheckbox(scene, cx, y, 'Annihilation: win only by destroying every enemy unit', get, set);
}

/** Tick box for the advanced rules, centred on (cx, y). */
export function addAdvancedCheckbox(scene: Phaser.Scene, cx: number, y: number, get: () => boolean, set: (on: boolean) => void) {
  addCheckbox(scene, cx, y, 'Advanced rules: zones of control and flanking', get, set);
}

function addCheckbox(scene: Phaser.Scene, cx: number, y: number, text: string, get: () => boolean, set: (on: boolean) => void) {
  const size = 26;
  const gap = 10;
  const label = scene.add
    .text(cx + (size + gap) / 2, y, text, {
      ...lettering(17, 'bold'),
      color: INK,
    })
    .setOrigin(0.5)
    .setDepth(1);
  const w = size + gap + label.width;
  const x = cx - w / 2;
  const pad = 20; // room between the plate's edge and the box or the words
  labelPlate(scene, x - pad, y - 20, w + 2 * pad, 40, 0.92);
  const g = scene.add.graphics();
  const box = icon(scene, 'box', x + size / 2, y);
  const ticked = icon(scene, 'ticked', x + size / 2, y);
  const draw = () => {
    g.clear();
    ticked?.setVisible(get());
    if (box) return;
    g.fillStyle(0xefe3c2, 1).fillRoundedRect(x, y - size / 2, size, size, 4);
    g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(x, y - size / 2, size, size, 4);
    if (get()) g.lineStyle(3.5, 0x2f4e8c, 1).lineBetween(x + 4, y, x + 9, y + 5).lineBetween(x + 8, y + 5, x + 16, y - 5);
  };
  draw();
  const zone = scene.add.zone(cx, y, w + 2 * pad, 40).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', () => {
    music.unlock();
    sfx.play((s, t) => s.beep(t));
    set(!get());
    draw();
  });
}
