// The newspaper that spins onto the screen after a battle.

import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import type { PaperPicture } from '../scenario/papers';
import { FONT, GAME_H, GAME_W } from './theme';
import { makeButton } from './widgets';

// spelled out one by one so that the build finds and bundles each file
const FILES: Record<string, string> = {
  'antietam-confederate': new URL('../assets/papers/antietam-confederate.jpg', import.meta.url).href,
  'antietam-union': new URL('../assets/papers/antietam-union.jpg', import.meta.url).href,
  'bullrun-confederate': new URL('../assets/papers/bullrun-confederate.jpg', import.meta.url).href,
  'bullrun-union': new URL('../assets/papers/bullrun-union.jpg', import.meta.url).href,
  'chancellorsville-confederate': new URL('../assets/papers/chancellorsville-confederate.jpg', import.meta.url).href,
  'chancellorsville-union': new URL('../assets/papers/chancellorsville-union.jpg', import.meta.url).href,
  'chattanooga-confederate': new URL('../assets/papers/chattanooga-confederate.jpg', import.meta.url).href,
  'chattanooga-union': new URL('../assets/papers/chattanooga-union.jpg', import.meta.url).href,
  'chickamauga-confederate': new URL('../assets/papers/chickamauga-confederate.jpg', import.meta.url).href,
  'chickamauga-union': new URL('../assets/papers/chickamauga-union.jpg', import.meta.url).href,
  'fiveforks-confederate': new URL('../assets/papers/fiveforks-confederate.jpg', import.meta.url).href,
  'fiveforks-union': new URL('../assets/papers/fiveforks-union.jpg', import.meta.url).href,
  'gettysburg-confederate': new URL('../assets/papers/gettysburg-confederate.jpg', import.meta.url).href,
  'gettysburg-union': new URL('../assets/papers/gettysburg-union.jpg', import.meta.url).href,
  'shiloh-confederate': new URL('../assets/papers/shiloh-confederate.jpg', import.meta.url).href,
  'shiloh-union': new URL('../assets/papers/shiloh-union.jpg', import.meta.url).href,
  'sumter-confederate': new URL('../assets/papers/sumter-confederate.jpg', import.meta.url).href,
};

const W = 860;
const H = 614;
const PAD = 30;
const INK = '#26211a';
const FAINT = '#5d5341';
const PAPER = 0xf1e8d0;
const MIDDLE = { x: GAME_W / 2, y: 324 };

const textureKey = (p: PaperPicture) => `paper-${p.file}`;

/** Fetch pictures in the background while the battle is fought. A paper whose picture never arrives is printed without it. */
export function loadPictures(scene: Phaser.Scene, pictures: PaperPicture[]) {
  const textures = scene.textures;
  for (const p of pictures) {
    if (textures.exists(textureKey(p))) continue;
    const img = new Image();
    img.onload = () => {
      if (!textures.exists(textureKey(p))) textures.addImage(textureKey(p), img);
    };
    img.src = FILES[p.file];
  }
}

export interface FrontPage {
  /** Replaces the usual "Late edition" with a black band across the page. */
  banner?: string;
  /** Place and date. */
  dateline: string;
  headline: string;
  deck: string;
  text: string;
  /** Printed in a box under the picture. */
  box: string;
  picture?: PaperPicture;
  wikipedia: string;
  /** Label of the button that closes the paper. */
  next: string;
}

/** Open a web page once the click that asked for it is over; browsers block it earlier on touch screens. */
function openPage(url: string) {
  window.addEventListener('pointerup', () => window.open(url, '_blank', 'noopener'), { once: true });
}

function print(scene: Phaser.Scene, page: FrontPage): Phaser.GameObjects.Container {
  const c = scene.add.container(MIDDLE.x, MIDDLE.y);
  const L = -W / 2 + PAD;
  const R = W / 2 - PAD;
  const top = -H / 2;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.35).fillRect(-W / 2 + 7, top + 9, W, H);
  g.fillStyle(0xd9cba6, 1).fillRect(-W / 2 + 3, top + 4, W, H); // the pages behind
  g.fillStyle(PAPER, 1).fillRect(-W / 2, top, W, H);
  g.lineStyle(1, 0xb7a77f, 1).strokeRect(-W / 2, top, W, H);
  c.add(g);
  const rule = (y: number, thick = 1) => g.fillStyle(0x26211a, 1).fillRect(L, y, R - L, thick);
  const text = (x: number, y: number, s: string, size: number, style = '', color = INK) => {
    const t = scene.add.text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: style });
    c.add(t);
    return t;
  };

  text(0, top + 14, 'The Camp Courier', 42, 'bold').setOrigin(0.5, 0);
  rule(top + 68, 3);
  if (page.banner) g.fillStyle(0x26211a, 1).fillRect(L, top + 68, R - L, 28);
  const strip = page.banner ? '#f1e8d0' : INK;
  const edge = page.banner ? 10 : 0;
  text(L + edge, top + 74, page.dateline, 13, 'italic', strip);
  if (page.banner) text(R - edge, top + 82, page.banner, 18, 'bold', strip).setOrigin(1, 0.5);
  else text(R, top + 74, 'Late edition  ·  Price two cents', 13, 'italic').setOrigin(1, 0);
  rule(top + 95);

  const headline = text(0, top + 102, page.headline, 46, 'bold').setOrigin(0.5, 0);
  if (headline.width > R - L) headline.setFontSize(Math.floor((46 * (R - L)) / headline.width));
  const deck = text(0, headline.y + headline.height + 2, page.deck, 19, 'italic').setOrigin(0.5, 0);
  const y = deck.y + deck.height + 10;
  rule(y);

  // picture, caption and box on the left; the story on the right
  const colW = 352;
  const gap = 26;
  const bottom = H / 2 - 24;
  const box = text(L + colW / 2, 0, page.box, 14, 'bold').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(colW - 24).setLineSpacing(2);
  const boxH = box.height + 16;
  const boxY = bottom - boxH;
  box.setY(boxY + 8);
  g.lineStyle(1.5, 0x26211a, 1).strokeRect(L, boxY, colW, boxH);
  g.lineStyle(0.5, 0x26211a, 1).strokeRect(L + 3, boxY + 3, colW - 6, boxH - 6);
  const p = page.picture;
  if (p && scene.textures.exists(textureKey(p))) {
    const caption = text(L + colW / 2, 0, p.caption, 12.5, 'italic', FAINT).setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(colW - 10);
    const room = boxY - y - 14 - caption.height - 16;
    const img = scene.add.image(L + colW / 2, y + 14, textureKey(p)).setOrigin(0.5, 0).setTint(PAPER);
    img.setScale(Math.min(colW / img.width, room / img.height));
    c.add(img);
    g.lineStyle(2, 0x26211a, 1).strokeRect(img.x - img.displayWidth / 2 - 1, img.y - 1, img.displayWidth + 2, img.displayHeight + 2);
    caption.setY(img.y + img.displayHeight + 5);
  }
  g.fillStyle(0x8b7d5a, 1).fillRect(L + colW + gap / 2, y + 12, 1, bottom - y - 12);
  const story = text(L + colW + gap, y + 12, page.text, 20).setWordWrapWidth(R - L - colW - gap).setLineSpacing(3);
  for (let size = 19; size >= 13 && story.y + story.height > bottom; size--) story.setFontSize(size);
  return c;
}

/** Spin a front page onto the screen. Resolves when the player moves on. */
export function showNewspaper(scene: Phaser.Scene, page: FrontPage): Promise<void> {
  return new Promise((resolve) => {
    const layer = scene.add.container(0, 0).setDepth(200);
    layer.add(scene.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive());
    const paper = print(scene, page);
    layer.add(paper);

    const keys = scene.input.keyboard;
    const close = () => {
      keys?.off('keydown-SPACE', close);
      keys?.off('keydown-ENTER', close);
      layer.destroy(true);
      resolve();
    };
    const landed = () => {
      const w = 280;
      layer.add(makeButton(scene, GAME_W / 2 - w - 12, 655, w, 46, 'Read more on Wikipedia', () => openPage(page.wikipedia), { fontSize: 17 }));
      layer.add(makeButton(scene, GAME_W / 2 + 12, 655, w, 46, page.next, close, { fontSize: 17 }));
      keys?.on('keydown-SPACE', close);
      keys?.on('keydown-ENTER', close);
    };
    const tilt = -1.2;
    paper.setAngle(tilt);
    sfx.play((s, t) => s.newspaper(t, 1.1));
    paper.setScale(0.02);
    scene.tweens.add({ targets: paper, scale: 1, duration: 1100, ease: 'Sine.In' });
    scene.tweens.add({ targets: paper, angle: { from: tilt - 1440, to: tilt }, duration: 1100, ease: 'Sine.Out', onComplete: landed });
  });
}
