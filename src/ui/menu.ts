// Pieces shared by the title, campaign and battle selection screens.

import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { getHistorical, setHistorical } from './settings';
import { FONT, GAME_H, GAME_W, INK } from './theme';
import { panel } from './widgets';

const BACKDROP = 'backdrop';
const BACKDROP_URL = new URL('../assets/menu/backdrop.png', import.meta.url).href;

export function loadBackdrop(scene: Phaser.Scene) {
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

/** Heading for a menu screen. */
export function drawHeading(scene: Phaser.Scene, text: string) {
  scene.add.text(30, 14, text, { fontFamily: FONT, fontSize: '40px', color: '#efe3c2', fontStyle: 'bold' }).setStroke('#1b1712', 7);
}

/** Tick box for historical mode, centred on (cx, y). */
export function addHistoricalCheckbox(scene: Phaser.Scene, cx: number, y: number) {
  addCheckbox(scene, cx, y, 'Historical mode: see what each unit really did next', getHistorical, setHistorical);
}

/** Tick box for annihilation, centred on (cx, y). */
export function addAnnihilationCheckbox(scene: Phaser.Scene, cx: number, y: number, get: () => boolean, set: (on: boolean) => void) {
  addCheckbox(scene, cx, y, 'Annihilation: win only by destroying every enemy unit', get, set);
}

function addCheckbox(scene: Phaser.Scene, cx: number, y: number, text: string, get: () => boolean, set: (on: boolean) => void) {
  const size = 20;
  const gap = 10;
  const label = scene.add
    .text(cx + (size + gap) / 2, y, text, {
      fontFamily: FONT,
      fontSize: '17px',
      color: INK,
      fontStyle: 'bold',
    })
    .setOrigin(0.5)
    .setDepth(1);
  const w = size + gap + label.width;
  const x = cx - w / 2;
  panel(scene, x - 16, y - 16, w + 32, 32, 0.92);
  const g = scene.add.graphics();
  const draw = () => {
    g.clear();
    g.fillStyle(0xefe3c2, 1).fillRoundedRect(x, y - size / 2, size, size, 4);
    g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(x, y - size / 2, size, size, 4);
    if (get()) g.lineStyle(3.5, 0x2f4e8c, 1).lineBetween(x + 4, y, x + 9, y + 5).lineBetween(x + 8, y + 5, x + 16, y - 5);
  };
  draw();
  const zone = scene.add.zone(cx, y, w + 12, 30).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', () => {
    music.unlock();
    sfx.play((s, t) => s.beep(t));
    set(!get());
    draw();
  });
}
