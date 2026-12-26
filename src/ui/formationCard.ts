// The details of a formation that a text names, on a card over the screen, as people and places have theirs.

import type * as Phaser from 'phaser';
import type { Scenario } from '../engine/types';
import type { Formation } from '../scenario/orderOfBattle';
import type { Page } from '../scenario/placeNames';
import { formationDetails } from './formationDetails';
import { CARD_MIDDLE } from './personCard';
import { canShowUnits, showUnits } from './showUnits';
import { GAME_H, GAME_W } from './theme';
import { makeButton, panel } from './widgets';

/** `battle` is the one going on, for its flag and its commander on that day. */
export function formationCard(scene: Phaser.Scene, f: Formation, on: { close: () => void; open: (who: Page) => void }, battle?: Scenario): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0).setDepth(50).setName(f.key);
  const [w, h] = [820, 560];
  const x = (GAME_W - w) / 2;
  const y = CARD_MIDDLE - h / 2;
  const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', on.close);
  layer.add([shade, scene.add.zone(x, y, w, h).setOrigin(0).setInteractive(), panel(scene, x, y, w, h)]);
  formationDetails(scene, layer, { x: x + 12, y: y + 8, w: w - 24, h: h - 88 }, f, { big: false, battle, open: on.open });
  const by = y + h - 72;
  if (canShowUnits(scene)) layer.add(makeButton(scene, x + 30, by, 250, 48, 'See it in its army', () => showUnits(scene, { formation: f.key }), { fontSize: 18 }));
  layer.add(makeButton(scene, x + w - 150, by, 120, 48, 'Close', on.close));
  return layer;
}
