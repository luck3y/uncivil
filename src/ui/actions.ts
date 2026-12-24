// What a player can do with a key in this game, and the standard keys.
import { defineActions, type Action, type Place } from './controls';

const ALL: Place[] = ['menus', 'battle', 'replay'];

/** In the order of the window for the controls, by heading. */
export const ACTIONS: readonly (Action & { group: string })[] = [
  { group: 'Everywhere', id: 'next', name: 'Go on, skip dialog', keys: ['Space', 'Enter'], places: ['menus', 'battle'] },
  { group: 'Everywhere', id: 'back', name: 'Back, cancel', keys: ['Escape'], places: ALL },
  { group: 'Everywhere', id: 'music', name: 'Music on or off', keys: ['M'], places: ALL },
  { group: 'Everywhere', id: 'sounds', name: 'Sounds on or off', keys: ['S'], places: ALL },
  { group: 'Battle', id: 'endTurn', name: 'End the turn', keys: ['E'], places: ['battle'] },
  { group: 'Battle', id: 'undo', name: 'Undo', keys: ['U'], places: ['battle'] },
  { group: 'Battle', id: 'previousUnit', name: 'Previous unit', keys: ['ArrowLeft'], places: ['battle'] },
  { group: 'Battle', id: 'nextUnit', name: 'Next unit', keys: ['ArrowRight'], places: ['battle'] },
  { group: 'Battle', id: 'voices', name: 'Change the voices', keys: ['V'], places: ['battle', 'replay'] },
  { group: 'Replay', id: 'pause', name: 'Pause or play', keys: ['Space'], places: ['replay'] },
  { group: 'Replay', id: 'skipLine', name: 'Skip a line of dialog', keys: ['Enter'], places: ['replay'] },
  { group: 'Menus', id: 'left', name: 'Left', keys: ['ArrowLeft'], places: ['menus'] },
  { group: 'Menus', id: 'right', name: 'Right', keys: ['ArrowRight'], places: ['menus'] },
  { group: 'Menus', id: 'up', name: 'Up', keys: ['ArrowUp'], places: ['menus'] },
  { group: 'Menus', id: 'down', name: 'Down', keys: ['ArrowDown'], places: ['menus'] },
  { group: 'Menus', id: 'pageUp', name: 'A page up', keys: ['PageUp'], places: ['menus'] },
  { group: 'Menus', id: 'pageDown', name: 'A page down', keys: ['PageDown'], places: ['menus'] },
  { group: 'Menus', id: 'first', name: 'To the first', keys: ['Home'], places: ['menus'] },
  { group: 'Menus', id: 'last', name: 'To the last', keys: ['End'], places: ['menus'] },
];

defineActions(ACTIONS);
