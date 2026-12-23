// Player preferences. Sound settings, and rules that only change what a map shows, are remembered in the
// browser when storage is available. Everything else goes back to its default each time the game loads.

import { canSpeak } from '../audio/speech';
import { LOOSE_RULES, ruleList, STANDARD_RULES, type AdvancedRule } from '../engine/rules';

export { DIFFICULTIES, difficultyName, getDifficulty, setDifficulty, type Difficulty } from '../engine/difficulty';

export type UnitStyle = 'modern' | 'traditional';

let unitStyle: UnitStyle = 'modern';

export const getUnitStyle = (): UnitStyle => unitStyle;

export function setUnitStyle(s: UnitStyle) {
  unitStyle = s;
}

/** Historical mode: clicking a unit shows what it really did next. */
let historical = false;

export const getHistorical = (): boolean => historical;

export function setHistorical(on: boolean) {
  historical = on;
}

/** Annihilation, for single battles: win only by destroying every enemy unit. Campaigns save their own choice. */
let annihilation = false;

export const getAnnihilation = (): boolean => annihilation;

export function setAnnihilation(on: boolean) {
  annihilation = on;
}

/** The advanced rules a new battle or campaign starts with. Campaigns save their own choice. */
let advanced: AdvancedRule[] = [...STANDARD_RULES, 'evalbar', 'veterans', 'choose'];

// the loose ones, such as Show all campaign battles, stay as the player left them
const LOOSE_KEY = 'uncivil.rule.';
try {
  advanced = ruleList([...advanced, ...LOOSE_RULES.filter((r) => localStorage.getItem(LOOSE_KEY + r) === 'on')]);
} catch {
  // no storage: off
}

export const getAdvanced = (): AdvancedRule[] => [...advanced];

/** Called after any rule is turned on or off, for screens that show something by one. */
const ruleWatchers = new Set<() => void>();

export function setRule(rule: AdvancedRule, on: boolean) {
  advanced = ruleList(on ? [...advanced, rule] : advanced.filter((r) => r !== rule));
  if (LOOSE_RULES.includes(rule)) {
    try {
      localStorage.setItem(LOOSE_KEY + rule, on ? 'on' : 'off');
    } catch {
      // not remembered, but it still works until the game is closed
    }
  }
  for (const w of ruleWatchers) w();
}

/** Call `watcher` after each change to the rules, until the returned function is called. */
export function watchRules(watcher: () => void): () => void {
  ruleWatchers.add(watcher);
  return () => ruleWatchers.delete(watcher);
}

/**
 * Balance test: battles run with no dialog, music or pauses, the computer moves as fast as it can, and each battle
 * starts again as soon as it ends, keeping a tally. Single battles only, not campaigns or the tutorial.
 */
let balanceTest = false;

export const getBalanceTest = (): boolean => balanceTest;

export function setBalanceTest(on: boolean) {
  balanceTest = on;
}

/**
 * Get crabby, for fun: a button that calls up the giant crab. In a battle it bursts out of the ground, and both
 * armies must fight it before they can fight each other again (engine/crab.ts); on the title screen it shows itself.
 * It can be pressed as often as you like.
 */
const crabbyWatchers = new Set<() => void>();

/** Only for this session: not kept in the browser, nor in a save file. */
let crabCalled = false;

export function getCrabby() {
  crabCalled = true; // the crab is in the Gallery until the game is closed or reloaded
  for (const f of crabbyWatchers) f();
}

/** Whether Get crabby has been pressed in this session, on the title screen or in a battle. */
export const crabSeen = (): boolean => crabCalled;

const despawnWatchers = new Map<() => void, () => boolean>();

/** Despawn crab: sends one crab back into the ground, or calls off one on its way. With none, nothing happens. */
export function despawnCrab() {
  for (const f of despawnWatchers.keys()) f();
}

/** Whether there is a crab to send back. The options leave Despawn crab out when there isn't. */
export const canDespawn = (): boolean => [...despawnWatchers.values()].some((any) => any());

/** Call `f` each time Despawn crab is pressed; `any` says whether there is a crab for it. Returns a function that stops it. */
export function watchDespawn(f: () => void, any: () => boolean): () => void {
  despawnWatchers.set(f, any);
  return () => despawnWatchers.delete(f);
}

/** Call `f` each time Get crabby is pressed; returns a function that stops it. */
export function watchCrabby(f: () => void): () => void {
  crabbyWatchers.add(f);
  return () => crabbyWatchers.delete(f);
}

/** Auto dialog: lines advance by themselves after `dialogSeconds`. */
export const DIALOG_SECONDS = { min: 3, max: 7 };
let autoDialog = false;
let dialogSeconds = 4;

export const getAutoDialog = (): boolean => autoDialog;
export const getDialogSeconds = (): number => dialogSeconds;

export function setAutoDialog(on: boolean) {
  autoDialog = on;
}

/** Kept to half seconds between 3 and 7. */
export function setDialogSeconds(v: number) {
  dialogSeconds = Math.min(DIALOG_SECONDS.max, Math.max(DIALOG_SECONDS.min, Math.round(v * 2) / 2));
}

/** Type out dialog: the words of a speech appear one letter at a time. */
let typeDialog = true;

export const getTypeDialog = (): boolean => typeDialog;

export function setTypeDialog(on: boolean) {
  typeDialog = on;
}

/** Skip dialog: leave out the story conversations. Orders, results, lessons and historical notes stay. */
let skipDialog = false;

export const getSkipDialog = (): boolean => skipDialog;

export function setSkipDialog(on: boolean) {
  skipDialog = on;
}

/** Skip historical notes: historical mode still shows where units really went, without the explanations. */
let skipNotes = false;

export const getSkipNotes = (): boolean => skipNotes;

export function setSkipNotes(on: boolean) {
  skipNotes = on;
}

/** The battle screen made for phones: on by itself on one, unless the player has chosen. Remembered in the browser. */
const PHONE_KEY = 'uncivil.phoneLayout';
let phone: boolean | null = null;
const phoneWatchers = new Set<() => void>();

try {
  const v = localStorage.getItem(PHONE_KEY);
  if (v) phone = v === 'on';
} catch {
  /* storage unavailable: go by the device */
}

/** Whether to use it, given whether this looks like a phone. */
export const usePhoneLayout = (isPhone: boolean): boolean => phone ?? isPhone;

export function setPhoneLayout(on: boolean) {
  phone = on;
  try {
    localStorage.setItem(PHONE_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
  for (const w of phoneWatchers) w();
}

/** Call `watcher` after each change, until the returned function is called. */
export function onPhoneLayout(watcher: () => void): () => void {
  phoneWatchers.add(watcher);
  return () => phoneWatchers.delete(watcher);
}

/** Volume sliders, 0-1. Full is the normal loudness. */
export type VolumeKind = 'music' | 'sfx' | 'speech';

const VOLUME_KEY = 'uncivil.volume.';
const volumes: Record<VolumeKind, number> = { music: 0.5, sfx: 1, speech: 1 };

try {
  for (const kind of Object.keys(volumes) as VolumeKind[]) {
    const v = parseFloat(localStorage.getItem(VOLUME_KEY + kind) ?? '');
    if (v >= 0 && v <= 1) volumes[kind] = v;
  }
} catch {
  /* storage unavailable: keep defaults */
}

export const getVolume = (kind: VolumeKind): number => volumes[kind];

/** The gain for a slider position. Squared, so equal steps sound about equal. */
export const loudness = (kind: VolumeKind): number => volumes[kind] ** 2;

export function setVolume(kind: VolumeKind, v: number) {
  volumes[kind] = Math.min(1, Math.max(0, v));
  try {
    localStorage.setItem(VOLUME_KEY + kind, String(volumes[kind]));
  } catch {
    /* ignore */
  }
}

/** How dialog sounds: made-up mumbling, or the browser's text-to-speech. */
export type DialogVoice = 'mumble' | 'speech';

const VOICE_KEY = 'uncivil.dialogVoice';
let dialogVoice: DialogVoice = 'mumble';

try {
  if (localStorage.getItem(VOICE_KEY) === 'speech') dialogVoice = 'speech';
} catch {
  /* storage unavailable: keep default */
}

/** The voice dialog is heard in: always mumbling where the browser has no voice to speak with, though the choice is kept for when it has. */
export const getDialogVoice = (): DialogVoice => (canSpeak() ? dialogVoice : 'mumble');

export function setDialogVoice(v: DialogVoice) {
  dialogVoice = v;
  try {
    localStorage.setItem(VOICE_KEY, v);
  } catch {
    /* ignore */
  }
}
