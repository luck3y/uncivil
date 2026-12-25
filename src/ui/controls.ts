// Which keys do what, as the player set them. The screens don't listen for keys but for actions ("end the turn"), which
// have standard keys that the player can change; a controller can set off the same actions. Knows nothing about a
// particular game: actions.ts has the list of this one's.

import type * as Phaser from 'phaser';

/** Where an action works. Two actions can share a key if there is no place where both do. */
export type Place = 'menus' | 'battle' | 'replay';

export interface Action {
  id: string;
  name: string;
  /** Its standard keys, at most two, as `keyOf` names them. */
  keys: readonly string[];
  /** Its standard button on a controller, one of PAD_BUTTONS. */
  button?: string;
  places: readonly Place[];
}

/** What an action can have: two keys, and then a button of a controller. */
export const SLOTS = 3;
export const PAD_SLOT = 2;
/** The buttons of a controller, in the browser's order, by the names on an Xbox one. The D-pad comes after them, and always moves. */
export const PAD_BUTTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS'].map((b) => `Pad ${b}`);
const PLAYSTATION = ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3'];
const KEY = 'uncivil.keys';

let actions: readonly Action[] = [];
/** Only what differs from the standard: the keys of an action, '' for an empty place. */
let own = new Map<string, string[]>();

/** The changes in what was stored, leaving out anything that doesn't belong. */
export function readKeys(stored: string | null, list: readonly Action[]): Map<string, string[]> {
  try {
    const all: unknown = JSON.parse(stored ?? '{}');
    if (!all || typeof all !== 'object') return new Map();
    return new Map(Object.entries(all).filter((e): e is [string, string[]] => list.some((a) => a.id === e[0]) && Array.isArray(e[1]) && e[1].length <= SLOTS && e[1].every((k) => typeof k === 'string')));
  } catch {
    return new Map();
  }
}

export function defineActions(list: readonly Action[]) {
  actions = list;
  try {
    own = readKeys(localStorage.getItem(KEY), list);
  } catch {
    own = new Map(); // no storage: the standard keys
  }
}

export const allActions = () => actions;
const find = (id: string) => actions.find((a) => a.id === id);
/** What it has when the player changed nothing, by place. */
const standardOf = (a: Action | undefined): string[] => [a?.keys[0] ?? '', a?.keys[1] ?? '', a?.button ?? ''];

/** An action's keys and its button, by place: '' where there is none. */
export function keysOf(id: string): string[] {
  const standard = standardOf(find(id));
  const keys = own.get(id) ?? standard;
  return standard.map((k, i) => keys[i] ?? k); // stored before there were buttons: the standard one
}

function store() {
  try {
    if (own.size) localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(own)));
    else localStorage.removeItem(KEY);
  } catch {
    // not remembered, but it still works until the game is closed
  }
}

function put(id: string, keys: string[]) {
  const standard = standardOf(find(id));
  if (keys.every((k, i) => k === standard[i])) own.delete(id);
  else own.set(id, keys);
}

/** The other actions that have this key somewhere where this one works too. */
export function takenBy(id: string, key: string): Action[] {
  const places = find(id)?.places ?? [];
  return actions.filter((a) => a.id !== id && keysOf(a.id).includes(key) && a.places.some((p) => places.includes(p)));
}

/** Give an action a key in one of its places, or none with ''. Those that had the key lose it, and are returned. */
export function setKey(id: string, slot: number, key: string): Action[] {
  const losers = key ? takenBy(id, key) : [];
  for (const a of losers) put(a.id, keysOf(a.id).map((k) => (k === key ? '' : k)));
  put(id, keysOf(id).map((k, i) => (i === slot ? key : key && k === key ? '' : k)));
  store();
  version++;
  return losers;
}

export function resetKeys() {
  own.clear();
  version++;
  store();
}

/** The actions that a controller's button does in a place. */
export const actionsOf = (button: string, place: Place): string[] => actions.filter((a) => a.places.includes(place) && keysOf(a.id)[PAD_SLOT] === button).map((a) => a.id);

let pad = false;
let sony = false;
let version = 0;
/** Goes up when a text that names a key has to be written again. */
export const controlsVersion = () => version;
/** Whether the player is using a controller just now, and which: the texts name its buttons then. */
export function setPadInUse(on: boolean, name = '') {
  if (on) sony = /sony|054c|dualshock|dualsense|playstation/i.test(name);
  if (on === pad) return;
  pad = on;
  version++;
}

type Pressed = Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'altKey' | 'metaKey'>;

/** The name of a pressed key: "E", "Space", "ArrowLeft". '' for one that can't be used, such as Shift, or a shortcut of the browser's. */
export function keyOf(e: Pressed): string {
  if (e.ctrlKey || e.altKey || e.metaKey || !e.key || ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Dead', 'Unidentified', 'Process'].includes(e.key)) return '';
  if (e.key === ' ') return 'Space';
  // on a Russian keyboard, say, the key with an E on it as well
  if (e.key.length === 1 && e.key.charCodeAt(0) > 127 && /^Key[A-Z]$/.test(e.code)) return e.code.slice(3);
  return e.key.length === 1 ? e.key.toUpperCase() : e.key;
}

const NAMES: Record<string, string> = { Escape: 'Esc', ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', PageUp: 'Page Up', PageDown: 'Page Down', Delete: 'Del', Insert: 'Ins' };
export const keyName = (key: string) => {
  const button = PAD_BUTTONS.indexOf(key);
  return button >= 0 ? (sony ? PLAYSTATION[button] : key.slice(4)) : (NAMES[key] ?? key);
};

/** The key to name in a text for an action: its first, or "no key". Its button, if there is one, while a controller is in use. */
export function keyFor(id: string): string {
  const keys = keysOf(id);
  const key = (pad && keys[PAD_SLOT]) || keys.slice(0, PAD_SLOT).find((k) => k);
  return key ? keyName(key) : 'no key';
}

/** Put the player's keys in a text: "{undo}: take it back". */
export const withKeys = (text: string): string => text.replace(/\{(\w+)\}/g, (all, id: string) => (find(id) ? keyFor(id) : all));

/** What an action's handler gets: the key's event, or none if it came from elsewhere. */
export type Heard = Pick<KeyboardEvent, 'preventDefault'> & { key?: string };
const SET_OFF = 'action';

/** Call `act` when the player does any of these actions in a scene, until the scene ends or the returned function is called. */
let held = false;
/** While something lies over the whole screen, only the actions that are its own (`always`) are heard. */
export const holdActions = (on: boolean) => void (held = on);

export function onAction(scene: Phaser.Scene, ids: string | string[], act: (e: Heard) => void, always = false): () => void {
  const keyboard = scene.input.keyboard;
  const list = [ids].flat();
  const pressed = (e: KeyboardEvent) => {
    const key = keyOf(e);
    if ((always || !held) && key && list.some((id) => keysOf(id).includes(key))) act(e);
  };
  const setOff = (id: string) => (always || !held) && list.includes(id) && act({ preventDefault: () => {} });
  keyboard?.on('keydown', pressed).on(SET_OFF, setOff);
  return () => void keyboard?.off('keydown', pressed).off(SET_OFF, setOff);
}

/** Do an action without its key. */
export function doAction(game: Phaser.Game, id: string) {
  for (const scene of game.scene.getScenes(true)) if (scene.input.keyboard?.enabled) scene.input.keyboard.emit(SET_OFF, id);
}
