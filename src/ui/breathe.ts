// The one way that something on the screen calls for attention: it grows dimmer and brighter again, slowly. Nothing in the
// game flashes, because some people cannot stand it and some get ill from it.

import type * as Phaser from 'phaser';

/** From bright to dim, in milliseconds, and as long back. */
export const BREATH = 1000;

/** `times` is how often; without it, until it is taken away. It ends bright. */
export const breathe = (scene: Phaser.Scene, targets: object, times?: number): Phaser.Tweens.Tween =>
  scene.tweens.add({ targets, alpha: { from: 1, to: 0.4 }, duration: BREATH, yoyo: true, repeat: times ? times - 1 : -1, ease: 'Sine.InOut' });
