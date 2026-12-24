// The sound of a replay saved as a video. The pictures are drawn as fast as the computer can, not at the speed they are
// watched at, so nothing can be recorded from the speakers. Instead the tape notes what is to be heard and when,
// and plays all of it afterwards into a file, out of hearing, some seconds at a time.

import { arrange, type Performance } from './arrange';
import { Band } from './band';
import { Clips } from './clips';
import { crabPerformance, CRAB_TUNE } from './crabTune';
import { bandRoom, chooseNext, GAP, listOf, perform, sampledLevel, type GameList, type Side } from './music';
import { Players } from './players';
import { sfxOutput, SfxSynth } from './sfx';
import type { TuneDef } from './tunes';

export const TAPE_RATE = 48000;
/** Seconds played at a time, and how long the last sounds of each piece may ring on. */
const PIECE = 20;
const RING = 12;
/** Pieces played at the same time. */
const LANES = Math.min(6, Math.max(2, (navigator.hardwareConcurrency || 4) - 2));

/** From 0, silent, to 1. */
export interface Levels {
  music: number;
  sfx: number;
  speech: number;
}

type Sound = (synth: SfxSynth, at: number) => unknown;
interface Tune {
  def: TuneDef;
  at: number;
  /** When it ends, or is cut short. */
  until: number;
  cut: boolean;
}

export class Tape {
  /** Where the video is, in seconds. */
  now = 0;
  /** Nothing is noted while the video skips ahead. */
  running = true;
  private sounds: { at: number; bus: 'sfx' | 'speech'; play: Sound; voice: boolean }[] = [];
  private hushes: number[] = [];
  private tunes: Tune[] = [];
  private list: GameList | null = null;
  private side: Side | null = null;
  private ahead: (() => Side | null) | null = null;
  private order: TuneDef[] = [];
  private index = 0;
  private nextAt = 0;

  sound(play: Sound, bus: 'sfx' | 'speech', voice = false) {
    if (this.running) this.sounds.push({ at: this.now, bus, play, voice });
  }

  /** Whoever is speaking stops. */
  hush() {
    if (this.running) this.hushes.push(this.now);
  }

  play(list: GameList, side: Side | null, ahead: (() => Side | null) | null, place: string | null = null) {
    this.ahead = ahead;
    if (this.list === list && (list !== 'battle' || this.side === side)) return;
    this.cut();
    [this.list, this.side, this.order, this.index] = [list, side, listOf(list, side, place), 0];
    this.nextAt = this.now + 0.3;
  }

  stop() {
    this.cut();
    this.list = null;
  }

  private cut() {
    const t = this.tunes.at(-1);
    if (t && t.until > this.now) [t.until, t.cut] = [this.now, true];
  }

  /** Called at every picture: on to the next tune when it is time. */
  tick() {
    if (!this.running || !this.list || this.now < this.nextAt) return;
    if (this.list === 'battle') {
      if (this.index >= this.order.length) [this.order, this.index] = [listOf('battle', this.side), 0];
      if (this.tunes.length) chooseNext(this.order, this.index, this.tunes.at(-1)!.def, this.ahead?.() ?? null);
    }
    const def = this.order[this.index++ % this.order.length];
    const { length } = def === CRAB_TUNE ? crabPerformance() : perform(def);
    this.tunes.push({ def, at: this.nextAt, until: this.nextAt + length, cut: false });
    this.nextAt += length + (def === CRAB_TUNE ? 0 : GAP); // the crab's goes round and round
  }

  /** All of it, `seconds` long: two channels at a time, in order, to `take`. */
  async develop(seconds: number, levels: Levels, take: (left: Float32Array<ArrayBuffer>, right: Float32Array<ArrayBuffer>, done: number) => Promise<void>) {
    for (const t of this.tunes) if (t.until > seconds) [t.until, t.cut] = [seconds, true];
    const quiet = new OfflineAudioContext(2, 1, TAPE_RATE);
    const clips = new Clips(quiet);
    const players = new Players(quiet, quiet.destination);
    const [sampled] = await Promise.all([players.load(), clips.ready]);
    const pieces = Math.max(1, Math.ceil(seconds / PIECE));
    const played: Promise<AudioBuffer>[] = [];
    const n = PIECE * TAPE_RATE;
    let ringing = [new Float32Array(RING * TAPE_RATE), new Float32Array(RING * TAPE_RATE)];
    for (let i = 0; i < pieces; i++) {
      for (let k = played.length; k < Math.min(pieces, i + LANES); k++) played.push(this.piece(k * PIECE, levels, clips, sampled ? players : null));
      const buffer = await played[i];
      played[i] = null as never; // it is large
      const size = Math.min(n, Math.round(seconds * TAPE_RATE) - i * n);
      const next = [new Float32Array(RING * TAPE_RATE), new Float32Array(RING * TAPE_RATE)];
      const out = [0, 1].map((c) => {
        const all = buffer.getChannelData(c);
        const before = ringing[c];
        for (let s = 0; s < before.length; s++) all[s] += before[s];
        next[c].set(all.subarray(n));
        const o = new Float32Array(Math.max(0, size));
        for (let s = 0; s < o.length; s++) o[s] = Math.max(-1, Math.min(1, all[s]));
        return o;
      });
      ringing = next;
      if (size > 0) await take(out[0], out[1], (i + 1) / pieces);
    }
  }

  /** What begins in the piece from `from` on, with what still rings after it. */
  private piece(from: number, levels: Levels, clips: Clips, players: Players | null): Promise<AudioBuffer> {
    const ctx = new OfflineAudioContext(2, (PIECE + RING) * TAPE_RATE, TAPE_RATE);
    const to = from + PIECE;
    const buses = sfxOutput(ctx, ctx.destination, new Clips(ctx, clips));
    buses.sfx.gain.gain.value *= levels.sfx ** 2;
    buses.speech.gain.gain.value *= levels.speech ** 2;
    this.sounds.forEach((s) => {
      if (s.at < from || s.at >= to || !levels[s.bus]) return;
      const voice = s.play(buses[s.bus].synth, s.at - from + 0.005);
      const stop = s.voice ? this.hushes.find((h) => h > s.at) : undefined;
      if (stop !== undefined && stop - from < PIECE + RING && voice instanceof GainNode) voice.gain.setTargetAtTime(0, stop - from, 0.015);
    });
    if (levels.music) for (const t of this.tunes) if (t.at < to && t.until > from) this.tune(ctx, t, from, levels.music ** 2, players);
    return ctx.startRendering();
  }

  private tune(ctx: OfflineAudioContext, t: Tune, from: number, level: number, players: Players | null) {
    const out = ctx.createGain();
    if (t.cut && t.until - from < PIECE + RING) out.gain.setTargetAtTime(0, Math.max(0, t.until - from), 0.06);
    const due = (at: number) => t.at + at >= from && t.at + at < Math.min(from + PIECE, t.until);
    if (players && t.def !== CRAB_TUNE) {
      const loud = ctx.createGain();
      loud.gain.value = level * sampledLevel(t.def);
      out.connect(loud).connect(ctx.destination);
      const band = new Players(ctx, out, players);
      for (const c of perform(t.def).cues) if (due(c.at)) c.play(band, t.at + c.at - from);
      return;
    }
    const loud = ctx.createGain();
    loud.gain.value = level;
    out.connect(loud);
    bandRoom(ctx, loud, ctx.destination);
    const band = new Band(ctx, out);
    const tune: Performance = t.def === CRAB_TUNE ? crabPerformance() : arrange(t.def);
    for (const c of tune.cues) if (due(c.at)) c.play(band, t.at + c.at - from);
  }
}
