// A battle left for the main menu is only put to sleep, so it can go on exactly where it stopped.
// One battle can wait at a time, and only until the page is closed.

import type * as Phaser from 'phaser';
import type { BattleOptions, BattleScene } from './BattleScene';

/** The battle waiting to be resumed, or null. */
export const waitingBattle = (scene: Phaser.Scene): BattleScene | null => (scene.scene.isSleeping('battle') ? (scene.scene.get('battle') as BattleScene) : null);

/** Give up the waiting battle, if there is one. */
export function dropBattle(scene: Phaser.Scene) {
  if (waitingBattle(scene)) scene.scene.stop('battle');
}

/** Start a battle in place of this scene and of any battle that is waiting. */
export function startBattle(scene: Phaser.Scene, options: BattleOptions) {
  dropBattle(scene);
  scene.scene.start('battle', options);
}

/** Go back to the waiting battle. */
export function resumeBattle(scene: Phaser.Scene) {
  scene.scene.stop();
  scene.scene.wake('battle');
}
