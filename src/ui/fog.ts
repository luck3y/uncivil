// Fog over a battle: a pale veil, and banks of it that drift with the wind.

import * as Phaser from 'phaser';
import type { Sky } from '../engine/types';
import { fogDrift } from './drift';

const FOG = 'fog';
const FOG_URL = new URL('../assets/effects/fog.png', import.meta.url).href;

export function loadFog(scene: Phaser.Scene) {
  if (!scene.textures.exists(FOG)) scene.load.image(FOG, FOG_URL);
}

export interface Fog {
  show(on: boolean): void;
  drift(delta: number, sky?: Sky): void;
}

/**
 * The veil and the thick banks lie on the ground, under the units and their numbers. A second, faint layer passes over the
 * units, faster, so that they stand in the fog and not on it. `veil` is how pale the whole map gets.
 */
export function makeFog(scene: Phaser.Scene, x: number, y: number, w: number, h: number, veil: number): Fog {
  const parts: { o: Phaser.GameObjects.Rectangle | Phaser.GameObjects.TileSprite; alpha: number }[] = [
    { o: scene.add.rectangle(x, y, w, h, 0xb8c0c8).setOrigin(0), alpha: veil },
  ];
  const banks: { t: Phaser.GameObjects.TileSprite; speed: number; at: { x: number; y: number } }[] = [];
  if (scene.textures.exists(FOG)) {
    scene.textures.get(FOG).setFilter(Phaser.Textures.FilterMode.NEAREST);
    for (const [alpha, speed, depth, ax, ay] of [[0.62, 1, 0, 40, 0], [0.2, 1.7, 4, 300, 170]]) {
      const t = scene.add.tileSprite(x, y, w, h, FOG).setOrigin(0).setTileScale(2).setDepth(depth);
      parts.push({ o: t, alpha });
      banks.push({ t, speed, at: { x: ax, y: ay } });
    }
  }
  for (const { o } of parts) o.setAlpha(0).setVisible(false);
  let shown = false;
  return {
    show(on) {
      if (on === shown) return;
      shown = on;
      for (const { o, alpha } of parts) {
        scene.tweens.killTweensOf(o);
        if (on) o.setVisible(true);
        scene.tweens.add({ targets: o, alpha: on ? alpha : 0, duration: 1500, onComplete: () => o.setVisible(shown) });
      }
    },
    drift(delta, sky) {
      if (!banks.length || !banks[0].t.visible) return;
      const by = fogDrift(sky?.wind ?? 6, sky?.mph ?? 0);
      // after a pause it goes on from where it was
      const seconds = Math.min(delta, 100) / 1000;
      for (const b of banks) {
        // in pixels of the picture, which is drawn at twice its size
        b.at.x -= (by.x * b.speed * seconds) / 2;
        b.at.y -= (by.y * b.speed * seconds) / 2;
        b.t.setTilePosition(b.at.x, b.at.y);
      }
    },
  };
}
