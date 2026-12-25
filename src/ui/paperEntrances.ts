// How a newspaper comes onto the screen the first time: the ways of old newsreels and film noir.

import type * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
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

/** The screen is black but for a circle, which looks around the page, finds the headline, and opens on everything. */
function iris({ scene, layer, paper, h, headline, wide, landed }: Stage) {
  sfx.play((s, t) => s.newspaper(t, 0.75));
  const black = scene.add.graphics();
  layer.add(black);
  const top = paper.y - h / 2 + headline;
  const ROW = 4; // drawn in rows, so that its edge has pixels like everything else
  const left = -wide;
  const right = GAME_W + wide;
  const hole = { x: paper.x, y: top, r: 0 };
  const draw = () => {
    black.clear().fillStyle(0x000000, 1);
    for (let row = 0; row < GAME_H; row += ROW) {
      const up = row + ROW / 2 - hole.y;
      const half = Math.round(Math.sqrt(Math.max(0, hole.r * hole.r - up * up)) / ROW) * ROW;
      const from = Math.round((hole.x - half) / ROW) * ROW;
      const to = Math.round((hole.x + half) / ROW) * ROW;
      if (from > left) black.fillRect(left, row, from - left, ROW);
      if (to < right) black.fillRect(to, row, right - to, ROW);
    }
  };
  draw();
  const whole = Math.hypot(right - paper.x, GAME_H - top) + ROW;
  scene.tweens.chain({
    targets: hole,
    tweens: [
      { r: 110, duration: 320, ease: 'Sine.Out' },
      { x: paper.x - 150, y: top + 30, duration: 330, ease: 'Sine.InOut' },
      { x: paper.x + 150, y: top + 90, duration: 480, ease: 'Sine.InOut' },
      { x: paper.x + 20, y: top + 190, duration: 380, ease: 'Sine.InOut' },
      { x: paper.x, y: top, duration: 380, ease: 'Sine.InOut' },
      { r: whole, delay: 120, duration: 550, ease: 'Sine.In' },
    ].map((step) => ({ ...step, onUpdate: draw })),
    onComplete: () => {
      black.destroy();
      landed();
    },
  });
}

const ENTRANCES = [spin, press, dark, iris];
let last = -1;

/** Bring a page in, in one of the ways picked at random, but never the same one twice running. */
export function enter(stage: Stage) {
  const others = ENTRANCES.map((_, i) => i).filter((i) => i !== last);
  last = others[Math.floor(Math.random() * others.length)];
  ENTRANCES[last](stage);
}
