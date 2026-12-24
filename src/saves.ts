// Everything the game remembers between visits, in one file the player can keep, and bring back.
// Volumes, music, sounds and gameplay options are left alone throughout.

import type * as Phaser from 'phaser';
import { TERRAIN, UNIT_STATS } from './engine/data';
import { ruleList } from './engine/rules';
import type { Side } from './engine/types';
import { battlesOf, campaigns, getCampaign, readCampaigns, reloadCampaign, replaceCampaign, savedCampaign } from './campaign';
import { planOf } from './scenario/campaigns';
import { medalCount, reloadMedals, replaceMedals, savedMedals } from './medals';
import { addProfile, battleAside, currentProfile, passOn, profiles, putBattleAside, removeProfile, setProfile, wipe } from './profiles';
import { moveReplays, wipeReplays } from './replays';
import { findBattle } from './scenario/index';
import type { BattleScene, SavedBattle } from './scenes/BattleScene';
import { dropBattle, resumeBattle, startBattle, waitingBattle } from './scenes/resume';
import { reloadOptions } from './ui/settings';

const GAME = 'most-uncivil';
const VERSION = 2; // 2: several campaigns

export interface SaveFile {
  game: typeof GAME;
  version: number;
  saved: string;
  campaign: unknown;
  medals: unknown;
  honors: unknown;
  /** A battle that was waiting to be resumed. */
  battle: SavedBattle | null;
}

/** The battle in progress, waiting or put aside, or null. */
function heldBattle(scene: Phaser.Scene): SavedBattle | null {
  return waitingBattle(scene)?.snapshot ?? asideBattle();
}

/** Everything as it stands now, for whoever is playing. */
export function makeSave(scene: Phaser.Scene): SaveFile {
  const { medals, honors } = savedMedals();
  return { game: GAME, version: VERSION, saved: new Date().toISOString(), campaign: savedCampaign(), medals, honors, battle: heldBattle(scene) };
}

/** Offer the save as a file to download. Returns its name. */
export function downloadSave(scene: Phaser.Scene): string {
  const who = currentProfile()?.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'save';
  const name = `most-uncivil-${who}-${new Date().toISOString().slice(0, 10)}.json`;
  download(name, JSON.stringify(makeSave(scene), null, 2));
  return name;
}

/** Hand the player a file. */
export function download(name: string, what: string | Blob) {
  const url = URL.createObjectURL(typeof what === 'string' ? new Blob([what], { type: 'application/json' }) : what);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Ask the browser for a file and hand back its text, or null if none was chosen. */
export function pickFile(accept = '.json,application/json'): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = () => {
      const f = input.files?.[0];
      if (!f) return resolve(null);
      if (f.size > 2_000_000) return resolve('');
      f.text().then(resolve, () => resolve(''));
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isSide = (v: unknown): v is Side => v === 'union' || v === 'confederate';
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((s) => typeof s === 'string');

/** Whether a saved battle is whole and fits its map. */
function battleOk(b: unknown): b is SavedBattle {
  if (!isObj(b) || !isObj(b.state)) return false;
  const sc = typeof b.battle === 'string' ? findBattle(b.battle) : undefined;
  if (!sc || !['union', 'confederate', 'hotseat', 'watch'].includes(b.mode as string)) return false;
  const s = b.state;
  const unitOk = (u: unknown) =>
    isObj(u) && typeof u.id === 'string' && isSide(u.side) && typeof u.type === 'string' && u.type in UNIT_STATS &&
    typeof u.name === 'string' && typeof u.leader === 'string' && isInt(u.x) && isInt(u.y) && u.x >= 0 && u.y >= 0 && u.x < sc.width && u.y < sc.height &&
    isInt(u.hp) && u.hp > 0 && u.hp <= 100 && typeof u.moved === 'boolean' && typeof u.acted === 'boolean' && isObj(u.order) && isObj(u.home);
  const workOk = (w: unknown) =>
    isObj(w) && isInt(w.x) && isInt(w.y) && w.x >= 0 && w.y >= 0 && w.x < sc.width && w.y < sc.height &&
    typeof w.terrain === 'string' && w.terrain in TERRAIN && typeof w.was === 'string' && w.was in TERRAIN;
  const objOk = (o: unknown, i: number) => isObj(o) && o.id === sc.objectives[i].id && isSide(o.owner) && isSide(o.capturedBy) && isInt(o.capturePoints);
  return (
    Array.isArray(s.units) && s.units.every(unitOk) &&
    Array.isArray(s.objectives) && s.objectives.length === sc.objectives.length && s.objectives.every(objOk) &&
    isInt(s.turn) && s.turn >= 1 && isSide(s.active) && isObj(s.fielded) && typeof s.fielded.union === 'number' && typeof s.fielded.confederate === 'number' &&
    typeof s.rngState === 'number' && isInt(s.nextUnitSerial) && isStrings(s.log) && isStrings(s.firedEvents) && isStrings(b.notesSeen ?? []) &&
    (s.dealt === undefined || (isObj(s.dealt) && Object.values(s.dealt).every((n) => typeof n === 'number'))) &&
    (s.works === undefined || (Array.isArray(s.works) && s.works.every(workOk)))
  );
}

/** Read a save file's text: the save, or what is wrong with it. */
export function readSave(text: string): SaveFile | string {
  let f: unknown;
  try {
    f = JSON.parse(text);
  } catch {
    return "That file isn't a Most Uncivil save.";
  }
  if (!isObj(f) || f.game !== GAME) return "That file isn't a Most Uncivil save.";
  if (!isInt(f.version) || f.version > VERSION) return 'That save comes from a newer version of the game.';
  if (f.battle != null && !battleOk(f.battle)) return 'The battle in that save is damaged, so nothing was loaded.';
  return { game: GAME, version: f.version, saved: typeof f.saved === 'string' ? f.saved : '', campaign: f.campaign ?? null, medals: f.medals ?? null, honors: f.honors ?? null, battle: (f.battle as SavedBattle) ?? null };
}

/** A line about what a save holds, or what is kept now if no save is given. */
export function describe(scene: Phaser.Scene, f?: SaveFile): string {
  const parts: string[] = [];
  const kept = f ? readCampaigns(f.campaign) : null;
  const list = kept ? Object.values(kept.all) : campaigns();
  const c = (kept ? kept.all[kept.current] : getCampaign()) ?? list[0];
  if (c) {
    const mine = battlesOf(c);
    parts.push(`${planOf(c.plan).name}${c.side ? '' : ', watched'}, ${mine.filter((b) => c.results[b.id]).length} of ${mine.length} battles`);
    if (list.length > 1) parts.push(`${list.length - 1} more campaign${list.length > 2 ? 's' : ''}`);
  } else parts.push('No campaign');
  const medals = f ? Object.values(isObj(f.medals) ? f.medals : {}).reduce<number>((n, m) => n + (isObj(m) ? Object.keys(m).length : 0), 0) : medalCount();
  parts.push(`${medals} medal${medals === 1 ? '' : 's'}`);
  const b = f ? f.battle : heldBattle(scene);
  if (b) parts.push(`${findBattle(b.battle)?.title ?? 'A battle'} in progress, turn ${b.state.turn}`);
  return parts.join('  ·  ');
}

/** Put a save in place of everything now, then carry on its battle or go back to the main menu. */
export function applySave(scene: Phaser.Scene, f: SaveFile) {
  replaceCampaign(f.campaign);
  replaceMedals({ medals: f.medals, honors: f.honors });
  dropBattle(scene);
  if (f.battle) restoreBattle(scene, f.battle);
  else scene.scene.restart();
}

/** Carry on a battle from where it was kept. */
export function restoreBattle(scene: Phaser.Scene, b: SavedBattle) {
  startBattle(scene, { battle: b.battle, mode: b.mode, campaign: b.campaign, plan: b.plan, annihilation: b.annihilation, advanced: ruleList(b.advanced), restore: b });
  putBattleAside(b); // until the battle saves itself
}

/** The battle to go back to, if there is one: asleep since it was left, or saved when the page was closed. */
export function unfinishedBattle(scene: Phaser.Scene): (Pick<BattleScene['progress'], 'id' | 'title' | 'turn' | 'campaign' | 'plan'> & { go: () => void }) | null {
  const waiting = waitingBattle(scene)?.progress;
  if (waiting) return { ...waiting, go: () => resumeBattle(scene) };
  const b = asideBattle();
  return b && { id: b.battle, title: findBattle(b.battle)!.title, turn: `turn ${b.state.turn}`, campaign: b.campaign ?? false, plan: b.plan ?? '', go: () => restoreBattle(scene, b) };
}

/** The battle that is saved for whoever is playing, or null. */
export function asideBattle(): SavedBattle | null {
  const b = battleAside();
  return battleOk(b) ? b : null;
}

/** Let somebody else play, or nobody: a battle in progress is put aside until this one is back. */
export function playAs(scene: Phaser.Scene, id: string | null) {
  const battle = heldBattle(scene);
  dropBattle(scene);
  putBattleAside(battle);
  setProfile(id);
  reloadCampaign();
  reloadMedals();
  reloadOptions();
}

/** Make a profile and play as it. The first progress of all, made without a profile, goes with it; otherwise it starts afresh. */
export function newProfile(scene: Phaser.Scene, name: string) {
  const p = addProfile(name);
  if (currentProfile()) return playAs(scene, p.id);
  const campaign = savedCampaign();
  const medals = savedMedals();
  const aside = battleAside(); // a battle that waits simply goes on waiting
  setProfile(p.id);
  replaceCampaign(campaign);
  replaceMedals(medals);
  putBattleAside(aside);
  moveReplays(p.id);
  passOn(p.id);
  wipe(null);
}

/** Delete the profile that is playing, and everything it had done. The first of the others plays after that, if there are any. */
export function deleteProfile(scene: Phaser.Scene) {
  const p = currentProfile();
  if (!p) return;
  dropBattle(scene);
  removeProfile(p.id);
  wipeReplays(p.id);
  setProfile(profiles()[0]?.id ?? null);
  reloadCampaign();
  reloadMedals();
  reloadOptions();
}

/** Forget the campaign, medals, campaign honors and any waiting battle of whoever is playing. */
export function resetGame(scene: Phaser.Scene) {
  replaceCampaign(null);
  replaceMedals(null);
  dropBattle(scene);
  scene.scene.restart();
}
