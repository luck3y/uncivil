import type * as Phaser from 'phaser';
import { getScreenShake } from './settings';

/** Shake the screen for `ms`, unless the player has turned that off. */
export function shake(scene: Phaser.Scene, ms: number, amount: number) {
  if (getScreenShake()) scene.cameras.main.shake(ms, amount);
}
