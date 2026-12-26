// From the page of a person or a place to their units on the Units screen.

import type * as Phaser from 'phaser';
import type { UnitsShown } from '../scenario/commands';

/** Only from the screens under Intel: a battle, or a choice half made, would be lost. */
export const canShowUnits = (scene: Phaser.Scene): boolean => ['people', 'places', 'formations'].includes(scene.scene.key);

export const showUnits = (scene: Phaser.Scene, show: UnitsShown) => scene.scene.start('formations', { show });
