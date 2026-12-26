// The eval bar while a giant crab is up: the whole top bar, with the crab's side on the left, old shell overgrown with
// barnacles and seaweed, and everyone else, both armies together, on the right. It covers no part of the map.

import * as Phaser from 'phaser';
import { liveCrabs } from '../engine/crab';
import { strength } from '../engine/rules';
import type { GameState } from '../engine/types';
import { CRAB_KEY, CRAB_POSE } from './crab';
import { getSideLetters } from './settings';
import { lettering, SIDE_COLORS } from './theme';

/** Barnacles and seaweed: eight cells of 32 pixels, four of barnacles, two of hanging weed, then two of growing weed. */
const GROWTHS = 'crab-growths';
const GROWTHS_URL = new URL('../assets/effects/crab-growths.png', import.meta.url).href;
const CELL = 32;
/** A tile of old crab shell, 32 pixels square. */
const SHELL = 'crab-shell';
const SHELL_URL = new URL('../assets/effects/crab-shell.png', import.meta.url).href;

export function loadCrabBar(scene: Phaser.Scene) {
  if (!scene.textures.exists(GROWTHS)) scene.load.image(GROWTHS, GROWTHS_URL);
  if (!scene.textures.exists(SHELL)) scene.load.image(SHELL, SHELL_URL);
}

/** How much more a crab's strength counts than an army's: it hits much harder than it is hit. */
const CRAB_WEIGHT = 2;

/** The armies' share against the crabs, both armies together against every crab. */
export function crabShare(state: GameState): number {
  const crabs = liveCrabs(state).reduce((s, c) => s + c.hp, 0) * CRAB_WEIGHT;
  const armies = strength(state, 'union') + strength(state, 'confederate');
  return armies + crabs > 0 ? armies / (armies + crabs) : 0.5;
}

/** Where the bar is on the desktop. A phone looks at the same place with a camera of its own. */
export const CRAB_BAR = { x: 4, y: 2, h: 44 };

/** Room for the crab's name and chance. */
const WORDS = 320;

/** The crab's side at its full width, drawn once: the bar shows as much of it as the crab has. */
function shellPicture(scene: Phaser.Scene, w: number, h: number): string {
  const key = `crab-bar-${w}`;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, w, h)!;
  const ctx = texture.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#b84e22';
  ctx.fillRect(0, 0, w, h);
  const picture = (name: string) => (scene.textures.exists(name) ? (scene.textures.get(name).getSourceImage() as HTMLImageElement) : null);
  const shell = picture(SHELL);
  if (shell) for (let x = 0; x < w; x += CELL) for (let y = 0; y < h; y += CELL) ctx.drawImage(shell, x, y);
  // old and dark, so that the crab, its growths and the words stand out
  ctx.fillStyle = 'rgba(40, 10, 6, 0.5)';
  ctx.fillRect(0, 0, w, h);
  const growths = picture(GROWTHS);
  if (growths) {
    // thick along both edges, and never quite the same twice, but clear of the words
    const some = (n: number, i: number) => (i * 7 + (i >> 2) * 3) % n;
    for (let i = 0, x = WORDS; x < w - 20; i++, x += 27 + some(4, i) * 5) {
      const low = i % 2 === 0;
      const weed = i % 3 === 1;
      const cell = weed ? (low ? 6 : 4) + some(2, i) : some(4, i);
      ctx.save();
      // the hanging weed hangs from the top; barnacles up there grow downward
      ctx.translate(x, low ? h : 0);
      if (!low && !weed) ctx.scale(1, -1);
      ctx.drawImage(growths, cell * CELL, 0, CELL, CELL, -CELL / 2, low || !weed ? -CELL : 0, CELL, CELL);
      ctx.restore();
    }
  }
  texture.refresh();
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}

/**
 * Makes the bar, hidden, `w` wide. Call the returned function when the battle may have changed: the bar appears with
 * the first crab, slides as the fight goes, and goes with the last one. It returns whether the bar is up.
 */
export function makeCrabBar(scene: Phaser.Scene, state: () => GameState, w: number, depth: number): (y?: number) => boolean {
  const { x, y, h } = CRAB_BAR;
  const layer = scene.add.container(x, y).setDepth(depth).setVisible(false);
  const back = scene.add.graphics();
  const shell = scene.add.image(0, 0, shellPicture(scene, w, h)).setOrigin(0);
  const front = scene.add.graphics();
  const words = (px: number, origin: number, color: string) => scene.add.text(px, h / 2, '', { ...lettering(22, 'bold'), color }).setStroke('#101c44', 6).setOrigin(origin, 0.5);
  const crabWords = words(14, 0, '#ffe0c2');
  const restWords = words(w - 14, 1, '#fff8e0');
  // it walks along the bar, keeping the line
  const crab = scene.textures.exists(CRAB_KEY) ? scene.add.sprite(0, h / 2, CRAB_KEY, CRAB_POSE.stand).setScale(0.5) : null;
  const badge = (letter: string) => scene.add.text(0, h / 2, letter, { ...lettering(16, 'bold'), color: '#fff8e0' }).setStroke('#101c44', 4).setOrigin(0.5);
  const letters = [badge('U'), badge('C')];
  layer.add([back, shell, front, ...letters, crabWords, restWords, ...(crab ? [crab] : [])]);

  let shown = 0.5; // everyone else's share, as drawn
  const draw = () => {
    const split = Math.round(w * (1 - shown));
    const rest = w - split;
    back.clear().fillStyle(0x101c44, 1).fillRect(-3, -2, w + 6, h + 4);
    // everyone else: a band for each army
    back.fillStyle(SIDE_COLORS.union.main, 1).fillRect(split, 0, rest, h / 2);
    back.fillStyle(SIDE_COLORS.confederate.main, 1).fillRect(split, h / 2, rest, h / 2);
    back.fillStyle(0xffffff, 0.16).fillRect(split, 0, rest, 5);
    shell.setCrop(0, 0, split, h).setVisible(split > 0);
    front.clear().fillStyle(0xffffff, 0.14).fillRect(0, 0, split, 4).fillStyle(0x000000, 0.22).fillRect(0, h - 5, w, 5);
    front.fillStyle(0xfff8e0, 0.9).fillRect(w / 2 - 1, -2, 2, 6).fillRect(w / 2 - 1, h - 4, 2, 6); // even
    front.fillStyle(0x101c44, 1).fillRect(split - 2, 0, 4, h);
    letters.forEach((l, i) => l.setPosition(split + 46, h * (i ? 0.75 : 0.25)).setVisible(rest > 100 && getSideLetters()).setScale(0.9));
    crab?.setX(Phaser.Math.Clamp(split, 30, w - 30));
    const pct = Math.round(shown * 100);
    const n = liveCrabs(state()).length;
    crabWords.setText(`${n > 1 ? `${n} GIANT ENEMY CRABS` : 'GIANT ENEMY CRAB'} ${100 - pct}%`);
    restWords.setText(`EVERYONE ELSE ${pct}%`);
    // a side with little room keeps its number, and with less, nothing
    const fit = (t: Phaser.GameObjects.Text, room: number, short: string) => {
      if (t.width > room) t.setText(short);
      t.setVisible(t.width <= room);
    };
    fit(crabWords, split - 50, `${100 - pct}%`);
    fit(restWords, rest - 74, `${pct}%`);
  };

  const proxy = { share: shown };
  return (at = y) => {
    layer.setY(at);
    const s = state();
    const up = liveCrabs(s).length > 0;
    const was = layer.visible;
    layer.setVisible(up);
    if (!up) return false;
    if (!was) proxy.share = shown = 0.5; // it starts from even
    const target = crabShare(s);
    scene.tweens.killTweensOf(proxy);
    if (Math.abs(target - proxy.share) > 0.002) crab?.setFrame(CRAB_POSE.scuttle).setFlipX(target > proxy.share);
    scene.tweens.add({
      targets: proxy,
      share: target,
      duration: was ? 700 : 1400,
      ease: 'Sine.easeInOut',
      onUpdate: () => ((shown = proxy.share), draw()),
      onComplete: () => crab?.setFrame(CRAB_POSE.stand).setFlipX(false),
    });
    draw();
    return true;
  };
}
