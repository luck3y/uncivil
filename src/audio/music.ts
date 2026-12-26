// Background music, played note by note on sampled instruments (players.ts): the
// menu tune in parlor.ts, the marches in fieldMusic.ts. If the notes can't be
// loaded, a synthesized band plays instead (arrange.ts and band.ts).

import { arrange, type Performance } from './arrange';
import { Band } from './band';
import { BREVET_TUNE, patter } from './brevet';
import { crabPerformance, CRAB_TUNE } from './crabTune';
import { fieldMusic } from './fieldMusic';
import { loudness } from '../ui/settings';
import { loneBugle, parlor } from './parlor';
import { Players } from './players';
import { stringBand } from './stringBand';
import type { Tape } from './tape';
import { CAMPAIGN_TUNE, CAMPAIGN_TUNES, COSTLY_TUNE, DEFEAT_TUNE, IDLE_TUNE, MARCHES, MENU_TUNES, TITLE_TUNE, type TuneDef, VALLEY_TUNE } from './tunes';

/** 'crab' is the giant crab's boss music, looping without a gap while it lives. 'chosen' is a tune picked on the Music screen, and the rest after it. */
type Playlist = GameList | 'chosen';
/** 'defeat' and 'costly' follow the end of a battle. 'idle' is for the main menu, when nobody has touched it for a while. */
export type GameList = 'title' | 'idle' | 'campaign' | 'battle' | 'crab' | 'defeat' | 'costly';
export type Side = 'union' | 'confederate';

/** Every tune in the game. */
export const ALL_TUNES: TuneDef[] = [TITLE_TUNE, ...MENU_TUNES, IDLE_TUNE, CAMPAIGN_TUNE, ...CAMPAIGN_TUNES, VALLEY_TUNE, ...MARCHES, DEFEAT_TUNE, COSTLY_TUNE, BREVET_TUNE, CRAB_TUNE];

export const perform = (def: TuneDef) => (def.style === 'patter' ? patter() : def.style === 'bugle' ? loneBugle(def) : def.style === 'parlor' ? parlor(def) : def.style === 'strings' ? stringBand(def) : fieldMusic(def));

/** Seconds a tune lasts as the game plays it. For the crab's, one time round. */
export const tuneLength = (def: TuneDef) => (def === CRAB_TUNE ? crabPerformance() : perform(def)).length;

const LOOKAHEAD = 0.6; // seconds of audio scheduled ahead
const TICK_MS = 120;
export const GAP = 2.5; // seconds of quiet between tunes
/** How often the next battle tune is one of the leading side's, when a side is well ahead. */
const LEADER_SONG = 0.75;
const STORAGE_KEY = 'uncivil.music';
/** These bring the sampled players to the loudness of the synthesized band. */
const PARLOR_LEVEL = 0.55;
const FIELD_LEVEL = 0.88;
const STRINGS_LEVEL = 0.42;
/** Seconds to wait for the sampled notes before the synthesized band plays instead. */
const PATIENCE = 4;

class MusicPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private band: Band | null = null;
  /** The sampled players have a room of their own, so they skip the echo of the synthesized band. */
  private sampledOut: GainNode | null = null;
  private players: Players | null = null;
  private waitUntil = 0;
  private timer: number | null = null;
  private playlist: Playlist | null = null;
  private order: TuneDef[] = [];
  private side: Side | null = null;
  private place: string | null = null;
  private ahead: (() => Side | null) | null = null;
  private lastTune: TuneDef | null = null;
  private orderIndex = 0;
  /** Current tune and where we are in it. */
  private tune: Performance | null = null;
  private tuneStart = 0; // AudioContext time the tune started
  private cueIdx = 0;
  private enabled = true;
  private listeners = new Set<(title: string | null) => void>();
  private volume = 0.5;

  constructor() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === 'off') this.enabled = false;
    } catch {
      /* storage unavailable */
    }
  }

  get isEnabled() {
    return this.enabled;
  }

  /** The game's one AudioContext, shared with the sound effects. Null until unlocked. */
  get context(): AudioContext | null {
    return this.ctx;
  }

  /** On the menus, rather than in a battle or with the crab. True even while the music is muted. */
  get onMenus(): boolean {
    return !this.tape && this.playlist === 'title' || this.playlist === 'idle' || this.playlist === 'campaign';
  }

  /** The tune now playing, even while muted, and how far through it is, 0 to 1. */
  get current(): { id: string; done: number } | null {
    if (!this.ctx || !this.tune) return null;
    return { id: this.tune.def.id, done: Math.min(1, Math.max(0, (this.ctx.currentTime - this.tuneStart) / this.tune.length)) };
  }

  get nowPlaying(): string | null {
    return this.enabled && this.tune ? this.tune.def.title : null;
  }

  onChange(fn: (title: string | null) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    for (const fn of this.listeners) fn(this.nowPlaying);
  }

  /** Must be called from a user gesture at least once (browser autoplay rules). */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.level();
      bandRoom(this.ctx, this.master, this.ctx.destination);
      this.band = new Band(this.ctx, this.master);
      this.sampledOut = this.ctx.createGain();
      this.sampledOut.gain.value = this.level() * this.sampledLevel();
      this.sampledOut.connect(this.ctx.destination);
      const players = new Players(this.ctx, this.sampledOut);
      this.waitUntil = performance.now() + PATIENCE * 1000;
      void players.load().then((ok) => {
        if (ok) this.players = players;
        this.waitUntil = 0;
      });
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.playlist && this.timer === null) this.startClock();
  }

  /** From any tap: go on after a phone call or a locked screen, or if the browser did not take the press that made the sound as one. */
  wake() {
    if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    try {
      localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    this.applyVolume(0.15);
    this.emit();
  }

  private quiet = false;

  /** Silence the music for a while, as in a balance test, without changing the player's setting. */
  setQuiet(on: boolean) {
    this.quiet = on;
    this.applyVolume(0.15);
  }

  private level() {
    return this.enabled && !this.quiet ? this.volume * loudness('music') : 0;
  }

  private sampledLevel() {
    return this.tune ? sampledLevel(this.tune.def) : this.playlist === 'battle' ? FIELD_LEVEL : PARLOR_LEVEL;
  }

  /** While a replay is saved as a video, what a battle plays goes there, and the menu's music goes on. */
  tape: Tape | null = null;

  /** Glide to the current volume setting. */
  applyVolume(glide = 0.03) {
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(this.level(), this.ctx.currentTime, glide);
    this.sampledOut?.gain.cancelScheduledValues(this.ctx.currentTime);
    this.sampledOut?.gain.setTargetAtTime(this.level() * this.sampledLevel(), this.ctx.currentTime, glide);
  }

  toggle() {
    this.unlock();
    this.setEnabled(!this.enabled);
  }

  /**
   * Switch playlists. Safe to call repeatedly with the same value. In a battle, `side` is the one the player leads,
   * and `ahead` says who is winning by enough to be heard in the songs, if anyone. `place` is the campaign or the battle:
   * one with a tune of its own opens with that.
   */
  play(list: GameList, side: Side | null = null, ahead: (() => Side | null) | null = null, place: string | null = null) {
    if (this.tape) return this.tape.play(list, side, ahead, place);
    this.ahead = ahead;
    if (this.playlist === list && (list !== 'battle' || this.side === side) && (this.place === place || !tuneOf(place))) return;
    this.side = side;
    this.place = place;
    this.start(list, listOf(list, side, place));
  }

  /** Play the first of these from its beginning, then the others in turn, round and round. */
  playChosen(tunes: TuneDef[]) {
    this.unlock();
    this.start('chosen', tunes);
  }

  /** Silence until something is played again. */
  stop() {
    if (this.tape) return this.tape.stop();
    this.playlist = null;
    this.stopClock();
    this.tune = null;
    this.players?.hush();
    this.emit();
  }

  private start(list: Playlist, order: TuneDef[]) {
    this.playlist = list;
    this.order = order;
    this.orderIndex = 0;
    this.lastTune = null; // a new list opens with its own first tune
    if (this.ctx) {
      // fade out whatever is sounding, then start fresh
      this.stopClock();
      this.tune = null;
      this.players?.hush();
      this.startClock();
    }
  }

  private gapTimer: number | null = null;

  private startClock() {
    if (!this.ctx || this.timer !== null) return;
    this.timer = window.setInterval(() => this.tick(), TICK_MS);
    this.tick();
  }

  private stopClock() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    if (this.gapTimer !== null) window.clearTimeout(this.gapTimer);
    this.gapTimer = null;
  }

  private nextTune() {
    if (this.playlist === 'battle' && this.lastTune) chooseNext(this.order, this.orderIndex, this.lastTune, this.ahead?.() ?? null);
    const def = this.order[this.orderIndex % this.order.length];
    this.lastTune = def;
    this.orderIndex++;
    if (this.orderIndex >= this.order.length && this.playlist === 'battle') {
      this.order = marches(this.side);
      this.orderIndex = 0;
    }
    this.tune = def === CRAB_TUNE ? crabPerformance() : this.players ? this.sampled(def, this.players) : arrange(def);
    this.applyVolume();
    this.tuneStart = this.ctx!.currentTime + 0.3;
    this.cueIdx = 0;
    this.emit();
  }

  private sampled(def: TuneDef, players: Players): Performance {
    const { cues, length } = perform(def);
    return { def, cues: cues.map((c) => ({ at: c.at, play: (_, at) => c.play(players, at) })), length, opensAt: 0 };
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx || !this.playlist) return;
    if (!this.tune && this.playlist !== 'crab' && performance.now() < this.waitUntil) return; // the notes are on their way
    if (!this.tune) this.nextTune();
    const tune = this.tune!;
    const horizon = ctx.currentTime + LOOKAHEAD;
    while (this.cueIdx < tune.cues.length) {
      const cue = tune.cues[this.cueIdx];
      const at = this.tuneStart + cue.at;
      if (at > horizon) break;
      cue.play(this.band!, at);
      this.cueIdx++;
    }

    if (tune.def === CRAB_TUNE && this.cueIdx >= tune.cues.length) {
      // the boss music goes round again with no gap, right on the beat
      this.tuneStart += tune.length;
      this.cueIdx = 0;
      return;
    }
    if (this.cueIdx >= tune.cues.length && ctx.currentTime > this.tuneStart + tune.length - 0.05) {
      // let the hall go quiet before the next one
      this.tune = null;
      this.stopClock();
      this.gapTimer = window.setTimeout(() => {
        this.gapTimer = null;
        if (this.playlist) this.startClock();
      }, GAP * 1000);
    }
  }
}

/** The room the synthesized band plays in: a short feedback delay. */
export function bandRoom(ctx: BaseAudioContext, from: AudioNode, to: AudioNode) {
  const delay = ctx.createDelay();
  delay.delayTime.value = 0.13;
  const fb = ctx.createGain();
  fb.gain.value = 0.22;
  const wet = ctx.createGain();
  wet.gain.value = 0.25;
  from.connect(to);
  from.connect(delay);
  delay.connect(fb).connect(delay);
  delay.connect(wet).connect(to);
}

/** How loud the sampled players are, to match the synthesized band. */
export const sampledLevel = (def: TuneDef): number => (def.style === 'fife' ? FIELD_LEVEL : def.style === 'strings' ? STRINGS_LEVEL : PARLOR_LEVEL);

/** The tune that a campaign or a battle opens with, if it has one of its own. */
export const tuneOf = (place: string | null): TuneDef | undefined => (place ? ALL_TUNES.find((t) => t.places?.includes(place)) : undefined);

/** The tunes of a list, in the order they are to be played: the place's own first. */
export function listOf(list: GameList, side: Side | null, place: string | null = null): TuneDef[] {
  const own = list === 'campaign' || list === 'battle' ? tuneOf(place) : undefined;
  const all = tunesOf(list, side);
  return own ? [own, ...all.filter((t) => t !== own)] : all;
}

function tunesOf(list: GameList, side: Side | null): TuneDef[] {
  switch (list) {
    case 'title':
      return [TITLE_TUNE, ...shuffle([...MENU_TUNES])];
    case 'campaign':
      return [CAMPAIGN_TUNE, ...shuffle([...CAMPAIGN_TUNES, ...MENU_TUNES])];
    case 'idle':
      return [IDLE_TUNE];
    case 'battle':
      return marches(side);
    case 'crab':
      return [CRAB_TUNE];
    case 'defeat':
      return [DEFEAT_TUNE];
    case 'costly':
      return [COSTLY_TUNE, CAMPAIGN_TUNE]; // Taps once, and something quiet after it
  }
}

/**
 * When a side is well ahead in a battle, bring one of its songs forward to be next, usually. Once all of its songs
 * have been played, the others have their turn before they come round again.
 */
export function chooseNext(order: TuneDef[], next: number, last: TuneDef, leader: Side | null) {
  if (!leader || Math.random() > LEADER_SONG) return;
  const i = order.findIndex((t, n) => n >= next && t.side === leader && t !== last);
  if (i > next) order.splice(next, 0, ...order.splice(i, 1));
}

/** The marches in a new order. The player's own side's songs come first, and the enemy's last. */
function marches(side: Side | null): TuneDef[] {
  const all = shuffle([...MARCHES]);
  if (!side) return all;
  const place = (t: TuneDef) => (t.side === side ? 0 : t.side ? 2 : 1);
  return all.sort((a, b) => place(a) - place(b));
}

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** One shared player for the whole game. */
export const music = new MusicPlayer();
