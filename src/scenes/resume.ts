// A battle left for the main menu is only put to sleep, so it can go on exactly where it stopped.
// One battle can wait at a time. It is also saved in the browser after every order (`keep` in BattleScene), for when the
// page is closed or another profile takes over (see saves.ts).

import type * as Phaser from 'phaser';
import { chooseCampaign } from '../campaign';
import { putBattleAside } from '../profiles';
import type { Replay } from '../replay';
import type { Film } from '../ui/film';
import type { BattleOptions, BattleScene } from './BattleScene';

/** The battle waiting to be resumed, or null. */
export const waitingBattle = (scene: Phaser.Scene): BattleScene | null => (scene.scene.isSleeping('battle') ? (scene.scene.get('battle') as BattleScene) : null);

/** Give up the waiting battle, if there is one, and the one that is saved. */
export function dropBattle(scene: Phaser.Scene) {
  if (waitingBattle(scene)) scene.scene.stop('battle');
  putBattleAside(null);
}

/** Start a battle in place of this scene and of any battle that is waiting. */
export function startBattle(scene: Phaser.Scene, options: BattleOptions) {
  dropBattle(scene);
  scene.scene.start('battle', options);
}

/** Watch a replay in place of this scene, and go to `from` when done. With a `film` it is made into a video. A battle that is waiting is put aside, to be resumed as before. */
export function watchReplay(scene: Phaser.Scene, replay: Replay, from: BattleOptions['from'], film?: Film) {
  const waiting = waitingBattle(scene);
  const held = waiting?.snapshot;
  if (waiting) scene.scene.stop('battle');
  if (held) putBattleAside(held);
  scene.scene.start('battle', { replay, from, film } satisfies BattleOptions);
}

/** Go back to the waiting battle. */
export function resumeBattle(scene: Phaser.Scene) {
  const waiting = waitingBattle(scene)?.progress;
  if (waiting?.campaign) chooseCampaign(waiting.plan); // another may have been looked at since
  scene.scene.stop();
  scene.scene.wake('battle');
}
