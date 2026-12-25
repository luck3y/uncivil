// Draws a battle's trains (Scenario.trains) and moves them along the railroad.

import * as Phaser from 'phaser';
import { trainAt } from '../engine/trains';
import type { GameState, Train } from '../engine/types';
import { MAP_X, MAP_Y, TILE } from './theme';

const URL_ = new URL('../assets/units/confederate-train.png', import.meta.url).href;
const KEY = 'confederate-train';
/** Where the smoke comes out, from the front and the top of the picture. */
const STACK = { back: 15, down: 2 };

export function loadTrains(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.image(KEY, URL_);
}

export class Trains {
  private shown = new Map<Train, { image: Phaser.GameObjects.Image; x: number }>();
  private first = true;

  constructor(private scene: Phaser.Scene, private layer: Phaser.GameObjects.Container) {}

  /** Bring every train to where it is now: rolling, or at once. True if one has set off. */
  update(state: GameState, atOnce: boolean): boolean {
    const jump = atOnce || this.first;
    this.first = false;
    let rolling = false;
    for (const train of state.scenario.trains ?? []) {
      if (!this.scene.textures.exists(KEY)) continue;
      const x = trainAt(state, train);
      const was = this.shown.get(train);
      if ((was?.x ?? null) === x) continue;
      const now = was ?? { image: this.scene.add.image(0, MAP_Y + (train.y + 0.5) * TILE + 14, KEY).setOrigin(1, 1), x: -1 };
      if (!was) {
        this.layer.add(now.image);
        this.shown.set(train, now);
      }
      now.x = x ?? -1;
      if (x === null) this.shown.delete(train);
      const to = MAP_X + (now.x + 1) * TILE;
      this.scene.tweens.killTweensOf(now.image);
      const arrive = () => {
        this.place(now.image, to);
        if (x === null) now.image.destroy();
      };
      if (jump) {
        arrive();
        continue;
      }
      rolling = true;
      this.place(now.image, was ? now.image.x : MAP_X);
      let puffAt = 0;
      this.scene.tweens.add({
        targets: now.image,
        x: to,
        duration: 2200,
        ease: 'Sine.InOut',
        onUpdate: (tween) => {
          this.place(now.image, now.image.x);
          if (tween.elapsed < puffAt) return;
          puffAt = tween.elapsed + 160;
          this.puff(now.image);
        },
        onComplete: arrive,
      });
    }
    return rolling;
  }

  /** Put the front of a train at `x`, without the part that is still off the map. */
  private place(image: Phaser.GameObjects.Image, x: number) {
    const hidden = Phaser.Math.Clamp(MAP_X - (x - image.width), 0, image.width);
    image.setX(x).setCrop(hidden, 0, image.width - hidden, image.height);
  }

  private puff(image: Phaser.GameObjects.Image) {
    const x = image.x - STACK.back;
    if (x < MAP_X + 6) return;
    const smoke = this.scene.add.circle(x, image.y - image.height + STACK.down, 4, 0xd8d4c8, 0.8);
    this.layer.add(smoke);
    this.scene.tweens.add({ targets: smoke, y: smoke.y - 24, scale: 2.4, alpha: 0, duration: 1100, onComplete: () => smoke.destroy() });
  }
}
