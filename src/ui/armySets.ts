// The sets of unit pictures to choose from in the options (Army style). Within a set, everything is drawn to one scale.
// art/pixellab/build_sets.py makes the sheets; the first and the last of the list have their art elsewhere (figures.ts).

import type { UnitType } from '../engine/types';

export const ARMY_SETS = ['realistic', 'giants', 'comic', 'contrast', 'board', 'handheld', 'storybook', 'newspaper', 'skeletons', 'cats', 'crabs'] as const;
export type ArmySet = (typeof ARMY_SETS)[number];
/** How units look: `modern` is the original set, `traditional` the counters of a board wargame. */
export type UnitStyle = 'modern' | ArmySet | 'traditional';

export const UNIT_STYLES: readonly UnitStyle[] = ['modern', ...ARMY_SETS, 'traditional'];

export const STYLE_NAMES: Record<UnitStyle, string> = {
  modern: 'Original',
  realistic: 'Realistic',
  giants: 'Big heads',
  comic: 'Comic book',
  contrast: 'High contrast',
  board: 'Board game',
  handheld: 'Handheld',
  storybook: 'Storybook',
  newspaper: 'Newspaper',
  skeletons: 'Skeletons',
  cats: 'Cats',
  crabs: 'Crabs',
  traditional: 'NATO counters',
};

export const STYLE_NOTES: Record<UnitStyle, string> = {
  modern: 'The figures the game began with. Every unit keeps a pose of its own.',
  realistic: 'Painted miniatures with true proportions. They move.',
  giants: 'One big cartoon soldier for each unit, easy to see from far away. They move.',
  comic: 'Heavy ink, bright colors and heroic poses.',
  contrast: 'Bold shapes in pure colors with a white edge, the easiest to tell apart.',
  board: 'Wooden pieces, blue against red.',
  handheld: 'Four shades for each side, like an old pocket game. They move.',
  storybook: 'Soft watercolors from a picture book. They move.',
  newspaper: 'Wood engravings in ink, with one color for each side.',
  skeletons: 'A ghost army in the best of spirits. They move.',
  cats: 'Both armies are cats. They move.',
  crabs: 'Both armies are crabs, and ride sea horses. They move.',
  traditional: 'The symbols of a board wargame.',
};

export const isArmySet = (s: UnitStyle): s is ArmySet => (ARMY_SETS as readonly string[]).includes(s);

/** The columns of a set's sheet. Its rows are the frames of the Union, then those of the Confederates. */
const KINDS: readonly (UnitType | 'colors')[] = ['infantry', 'cavalry', 'dismounted', 'artillery', 'horse', 'sharpshooter', 'civilian', 'wagon', 'engineer', 'signal', 'ambulance', 'ordnance', 'ironclad', 'gunboat', 'mortar', 'colors'];
export const SET_COLUMNS = KINDS.length;
export const SET_CELL = 64;

/** The column for a unit. One infantry unit in five shows its flag; `pick` is a number that is always the same for a unit. */
export const setColumn = (type: UnitType, pick = 1): number => KINDS.indexOf(type === 'infantry' && pick % 5 === 0 ? 'colors' : type);
