// How a newspaper comes onto the screen the first time: the ways of old newsreels and film noir.

import type * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { sheet } from './paperArt';
import { GAME_H, GAME_W } from './theme';

interface Stage {
  scene: Phaser.Scene;
  /** Holds the page; what an entrance adds to it for good goes under the page. */
  layer: Phaser.GameObjects.Container;
  paper: Phaser.GameObjects.Container;
  /** The size of the page, and how far below its top the middle of the headline is. */
  w: number;
  h: number;
  headline: number;
  /** How far the screen goes on at both sides, on a phone. */
  wide: number;
  /** The same page once more, without links. */
  copy: () => Phaser.GameObjects.Container;
  landed: () => void;
}

/** It spins closer. */
function spin({ scene, paper, landed }: Stage) {
  sfx.play((s, t) => s.newspaper(t, 1.1));
  paper.setScale(0.02);
  scene.tweens.add({ targets: paper, scale: 1, duration: 1100, ease: 'Sine.In' });
  scene.tweens.add({ targets: paper, angle: { from: -1440, to: 0 }, duration: 1100, ease: 'Sine.Out', onComplete: landed });
}

/** Copies rush up off the press, slower and slower, until one stops. */
function press({ scene, layer, paper, copy, landed }: Stage) {
  sfx.play((s, t) => s.newspaper(t, 1.2));
  const y = paper.y;
  const others = [copy(), copy()];
  layer.add(others);
  const place = (left: number) => {
    paper.y = y + (left % GAME_H);
    others[0].y = paper.y - GAME_H;
    others[1].y = paper.y + GAME_H;
    others[1].setVisible(left > GAME_H); // nothing comes after the last one
  };
  const COPIES = 8;
  place(COPIES * GAME_H);
  scene.tweens.addCounter({
    from: COPIES * GAME_H,
    to: 0,
    duration: 1250,
    ease: 'Quad.Out',
    onUpdate: (tween) => place(tween.getValue() ?? 0),
    onComplete: () => {
      for (const o of others) o.destroy(true);
      paper.y = y;
      landed();
    },
  });
}

/** Old papers are thrown on the table, and then this one on top of them. */
function pile({ scene, layer, paper, w, h, landed }: Stage) {
  sfx.play((s, t) => s.newspaper(t, 0.95));
  const { x, y } = paper;
  const drop = (what: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Visible, delay: number, done?: () => void) => {
    const { scaleX, scaleY } = what; // a sheet is stretched to its size
    what.setVisible(false).setScale(scaleX * 1.7, scaleY * 1.7);
    scene.tweens.add({ targets: what, scaleX, scaleY, delay, duration: 200, ease: 'Quad.In', onStart: () => what.setVisible(true), onComplete: done });
  };
  const under = layer.getIndex(paper);
  [
    { dx: -46, dy: -8, angle: -5, tint: 0xa8997a },
    { dx: 44, dy: 6, angle: 4, tint: 0xb8a987 },
    { dx: -14, dy: 10, angle: -2, tint: 0xc4b592 },
  ].forEach(({ dx, dy, angle, tint }, i) => {
    const old = sheet(scene, w, h).setPosition(x + dx, y + dy).setAngle(angle).setTint(tint);
    layer.addAt(old, under + i);
    drop(old, i * 220);
  });
  drop(paper, 750, landed);
}

/** The room is dark. The page comes slowly closer, and the light flickers on. */
function dark({ scene, layer, paper, wide, landed }: Stage) {
  sfx.play((s, t) => s.newspaper(t, 1.3));
  const night = scene.add.rectangle(-wide, 0, GAME_W + 2 * wide, GAME_H, 0x000000).setOrigin(0);
  layer.add(night);
  paper.setScale(0.8);
  scene.tweens.add({ targets: paper, scale: 1, duration: 1300, ease: 'Sine.Out' });
  // brighter in steps, with two dips: never the quick flashes that hurt some people
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: 1300,
    onUpdate: (tween) => {
      const t = tween.getValue() ?? 0;
      night.setAlpha(t < 0.2 ? 1 : t < 0.38 ? 0.72 : t < 0.48 ? 0.86 : t < 0.68 ? 0.45 : t < 0.76 ? 0.6 : 0.6 * (1 - (t - 0.76) / 0.24));
    },
    onComplete: () => {
      night.destroy();
      landed();
    },
  });
}

/** The screen is black but for a circle on the headline, which waits a moment and then opens on everything. */
function iris({ scene, layer, paper, h, headline, wide, landed }: Stage) {
  sfx.play((s, t) => s.newspaper(t, 0.75));
  const black = scene.add.graphics();
  layer.add(black);
  const x = paper.x;
  const y = paper.y - h / 2 + headline;
  const ROW = 4; // drawn in rows, so that its edge has pixels like everything else
  const left = -wide;
  const right = GAME_W + wide;
  const open = (r: number) => {
    black.clear().fillStyle(0x000000, 1);
    for (let row = 0; row < GAME_H; row += ROW) {
      const up = row + ROW / 2 - y;
      const half = Math.round(Math.sqrt(Math.max(0, r * r - up * up)) / ROW) * ROW;
      if (x - half > left) black.fillRect(left, row, x - half - left, ROW);
      if (x + half < right) black.fillRect(x + half, row, right - x - half, ROW);
    }
  };
  open(0);
  const wider = (from: number, to: number, delay: number, duration: number, ease: string, onComplete?: () => void) =>
    scene.tweens.addCounter({ from, to, delay, duration, ease, onUpdate: (tween) => open(tween.getValue() ?? to), onComplete });
  const whole = Math.hypot(right - x, GAME_H - y) + ROW;
  wider(0, 120, 0, 380, 'Sine.Out', () => wider(120, whole, 320, 600, 'Sine.In', () => {
    black.destroy();
    landed();
  }));
}

const ENTRANCES = [spin, press, pile, dark, iris];
let last = -1;

/** Bring a page in, in one of the ways picked at random, but never the same one twice running. */
export function enter(stage: Stage) {
  const others = ENTRANCES.map((_, i) => i).filter((i) => i !== last);
  last = others[Math.floor(Math.random() * others.length)];
  ENTRANCES[last](stage);
}
