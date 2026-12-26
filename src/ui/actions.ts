// What a player can do with a key in this game, and the standard keys and controller buttons.
import { defineActions, type Action, type Place } from './controls';

const ALL: Place[] = ['menus', 'battle', 'replay'];

/** In the order of the window for the controls, by heading. */
export const ACTIONS: readonly (Action & { group: string })[] = [
  { group: 'Everywhere', id: 'click', name: 'Click', keys: [], button: 'Pad A', places: ALL },
  { group: 'Everywhere', id: 'next', name: 'Go on, skip dialog', keys: ['Space', 'Enter'], button: 'Pad Menu', places: ['menus', 'battle'] },
  { group: 'Everywhere', id: 'back', name: 'Back, cancel', keys: ['Escape'], button: 'Pad B', places: ALL },
  { group: 'Everywhere', id: 'music', name: 'Music on or off', keys: ['M'], places: ALL },
  { group: 'Everywhere', id: 'sounds', name: 'Sounds on or off', keys: ['S'], places: ALL },
  { group: 'Battle', id: 'endTurn', name: 'End the turn', keys: ['E'], button: 'Pad Y', places: ['battle'] },
  { group: 'Battle', id: 'undo', name: 'Undo', keys: ['U'], button: 'Pad X', places: ['battle'] },
  { group: 'Battle', id: 'previousUnit', name: 'Previous unit', keys: ['ArrowLeft'], button: 'Pad LB', places: ['battle'] },
  { group: 'Battle', id: 'nextUnit', name: 'Next unit', keys: ['ArrowRight', 'Tab'], button: 'Pad RB', places: ['battle'] },
  { group: 'Battle', id: 'threats', name: 'What the enemy can reach', keys: ['T'], button: 'Pad LS', places: ['battle'] },
  { group: 'Battle', id: 'voices', name: 'Change the voices', keys: ['V'], places: ['battle', 'replay'] },
  { group: 'Replay', id: 'pause', name: 'Pause or play', keys: ['Space'], button: 'Pad Menu', places: ['replay'] },
  { group: 'Replay', id: 'skipLine', name: 'Skip a line of dialog', keys: ['Enter'], button: 'Pad X', places: ['replay'] },
  { group: 'Menus', id: 'left', name: 'Left', keys: ['ArrowLeft'], button: 'Pad LT', places: ['menus'] },
  { group: 'Menus', id: 'right', name: 'Right', keys: ['ArrowRight'], button: 'Pad RT', places: ['menus'] },
  { group: 'Menus', id: 'up', name: 'Up', keys: ['ArrowUp'], places: ['menus'] },
  { group: 'Menus', id: 'down', name: 'Down', keys: ['ArrowDown'], places: ['menus'] },
  { group: 'Menus', id: 'pageUp', name: 'A page up', keys: ['PageUp'], button: 'Pad LB', places: ['menus'] },
  { group: 'Menus', id: 'pageDown', name: 'A page down', keys: ['PageDown'], button: 'Pad RB', places: ['menus'] },
  { group: 'Menus', id: 'first', name: 'To the first', keys: ['Home'], places: ['menus'] },
  { group: 'Menus', id: 'last', name: 'To the last', keys: ['End'], places: ['menus'] },
];

defineActions(ACTIONS);
