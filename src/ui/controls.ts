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
  places: readonly Place[];
}

/** Keys that an action can have. */
export const SLOTS = 2;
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

/** An action's keys, by place: '' where there is none. */
export function keysOf(id: string): string[] {
  const keys = own.get(id) ?? find(id)?.keys ?? [];
  return Array.from({ length: SLOTS }, (_, i) => keys[i] ?? '');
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
  const standard = find(id)?.keys ?? [];
  if (keys.every((k, i) => k === (standard[i] ?? ''))) own.delete(id);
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
  return losers;
}

export function resetKeys() {
  own.clear();
  store();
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
export const keyName = (key: string) => NAMES[key] ?? key;

/** The key to name in a text for an action: its first, or "no key". */
export function keyFor(id: string): string {
  const key = keysOf(id).find((k) => k);
  return key ? keyName(key) : 'no key';
}

/** Put the player's keys in a text: "{undo}: take it back". */
export const withKeys = (text: string): string => text.replace(/\{(\w+)\}/g, (all, id: string) => (find(id) ? keyFor(id) : all));

/** What an action's handler gets: the key's event, or none if it came from elsewhere. */
export type Heard = Pick<KeyboardEvent, 'preventDefault'> & { key?: string };
const SET_OFF = 'action';

/** Call `act` when the player does any of these actions in a scene, until the scene ends or the returned function is called. */
export function onAction(scene: Phaser.Scene, ids: string | string[], act: (e: Heard) => void): () => void {
  const keyboard = scene.input.keyboard;
  const list = [ids].flat();
  const pressed = (e: KeyboardEvent) => {
    const key = keyOf(e);
    if (key && list.some((id) => keysOf(id).includes(key))) act(e);
  };
  const setOff = (id: string) => list.includes(id) && act({ preventDefault: () => {} });
  keyboard?.on('keydown', pressed).on(SET_OFF, setOff);
  return () => void keyboard?.off('keydown', pressed).off(SET_OFF, setOff);
}

/** Do an action without its key. */
export function doAction(game: Phaser.Game, id: string) {
  for (const scene of game.scene.getScenes(true)) if (scene.input.keyboard?.enabled) scene.input.keyboard.emit(SET_OFF, id);
}
