// Only one battle can be in progress. Before another one takes its place, this asks.

import type * as Phaser from 'phaser';
import { unfinishedBattle } from '../saves';
import type { BattleOptions } from '../scenes/BattleScene';
import { startBattle } from '../scenes/resume';
import { onAction } from './controls';
import { enlarge } from './phoneMenu';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { makeButton, panel } from './widgets';

/** Start a battle, but if another one is in progress ask first. `held` is told when the question comes up, and when it is gone without a battle. */
export function startOrAsk(scene: Phaser.Scene, options: BattleOptions, phone: unknown, held: (open: boolean) => void) {
  const waiting = unfinishedBattle(scene);
  if (!waiting) return startBattle(scene, options);
  held(true);
  const text = (y: number, words: string, size: number, color = INK, style = '') =>
    scene.add.text(GAME_W / 2, y, words, { ...lettering(size, style), color, align: 'center', lineSpacing: 3 }).setOrigin(0.5, 0).setWordWrapWidth(620);
  const close = () => {
    deaf();
    layer.destroy();
    scene.time.delayedCall(0, () => held(false)); // after this click or key has run its course
  };
  const layer = scene.add.container(0, 0).setDepth(7000);
  layer.add([
    scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x0b1433, 0.8).setOrigin(0).setInteractive(),
    panel(scene, 290, 200, 700, 300),
    text(226, 'Give up your battle in progress?', 28, INK, 'bold'),
    text(278, `${waiting.title}, ${waiting.turn}, is saved and waiting for you. Only one battle can be, so if you start another one it is lost.`, 19, '#55607f'),
    makeButton(scene, 320, 382, 206, 72, 'Resume it', () => waiting.go(), { look: 'gold', fontSize: 20 }),
    makeButton(scene, 537, 382, 206, 72, 'Give it up', () => startBattle(scene, options), { look: 'red', fontSize: 20 }),
    makeButton(scene, 754, 382, 206, 72, 'Cancel', close, { fontSize: 20 }),
  ]);
  if (phone) enlarge(layer, 1.3);
  const deaf = onAction(scene, 'back', close);
}
