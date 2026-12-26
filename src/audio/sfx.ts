// Sound effects. A sound with a recorded clip (clips.ts) plays that; the rest are
// synthesized live with the Web Audio API like the music. `SfxSynth` builds the
// sounds on any audio context (so they can be rendered offline too); `sfx` is the
// game's shared, mutable player.

import type { UnitType } from '../engine/types';
import { setSinger, songTime, type SungLine } from './brevet';
import { Clips } from './clips';
import { music } from './music';
import { getDialogVoice, loudness } from '../ui/settings';
import { say, stopSaying } from './speech';
import type { Tape } from './tape';

const STORAGE_KEY = 'uncivil.sfx';
const VOLUME = 0.6;

/** How a character sounds, for both mumbling and spoken dialog. */
export interface Voice {
  /** Resting pitch in Hz. */
  pitch: number;
  /** Below 1 is a big chest and head; above 1 is a small, squeaky one. */
  size: number;
  /** 1 is normal. */
  speed: number;
  /** Gravel in the voice, 0-1. */
  rough: number;
  /** Picks one of the browser's text-to-speech voices. */
  seed: number;
  /** A crab's mumble: wet, bubbling mouthparts and the click-clack of claws between the syllables. */
  crab?: boolean;
  /** Mumbles every syllable of the line, with a breath at the end of each verse line, not only the first few. */
  whole?: boolean;
}

/** Mouth shapes for mumbling: the first three formants in Hz. `m` is a closed mouth. */
const MOUTH: Record<string, [number, number, number]> = {
  a: [730, 1150, 2450],
  e: [530, 1750, 2480],
  i: [330, 2150, 2900],
  o: [540, 880, 2400],
  u: [350, 900, 2250],
  y: [380, 1950, 2550],
  m: [260, 1000, 2200],
};

/** Where the zap of the vanishing crab starts, in Hz. The browser test listens for it. */
const ZAP_FROM = 2637;

const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

interface NoiseOpts {
  type: BiquadFilterType;
  freq: number;
  /** Filter frequency glides here by the end of the sound. */
  endFreq?: number;
  q?: number;
  attack?: number;
  out?: AudioNode;
}

export class SfxSynth {
  private noiseBuf: AudioBuffer;

  constructor(
    private ctx: BaseAudioContext,
    private out: AudioNode,
    /** Without these every sound is synthesized. */
    private clips?: Clips,
  ) {
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  /** Play a recorded clip; false if there is none, and the caller synthesizes the sound. */
  private clip(name: string, at: number, vol: number, dur?: number): boolean {
    return this.clips?.play(name, at, vol, this.out, dur) ?? false;
  }

  // ---- interface ----------------------------------------------------------

  /** A crab's laser eyes: a buzzing beam sweeping down in pitch. */
  laser(at: number, dur = 0.5) {
    this.tone(at, dur, 0.12, 'sawtooth', 1800, 240, 0.005);
    this.tone(at, dur, 0.08, 'square', 1830, 250, 0.005);
    this.tone(at, dur * 0.6, 0.06, 'sine', 3600, 900, 0.003);
  }

  /** The crab leaves in a hurry: a zap, and claws scuttling away. `near` is how close it was, from 0 to 1. */
  vanish(at: number, near: number) {
    const v = 0.3 + 0.7 * near;
    this.tone(at, 0.2, 0.09 * v, 'sawtooth', ZAP_FROM, 180, 0.003);
    this.tone(at, 0.13, 0.05 * v, 'square', 3900, 500, 0.003);
    for (let i = 0; i < 5; i++) this.noise(at + i * 0.035 + rand(0, 0.015), 0.03, 0.4 * v, { type: 'highpass', freq: 3200, attack: 0.001 });
    // the legs, faster and farther off all the time
    let t = at + 0.2;
    for (let i = 0; i < 14; i++) {
      this.noise(t, 0.018, 0.75 * v * (1 - i / 15), { type: 'bandpass', freq: (i % 2 ? 2300 : 3000) + rand(0, 500), q: 5, attack: 0.001 });
      t += 0.075 - i * 0.0028;
    }
  }

  /** A soft beep for selecting units, pressing buttons and ending the turn. */
  beep(at: number) {
    this.tone(at, 0.16, 0.18, 'sine', 740, 740, 0.012);
    this.tone(at, 0.1, 0.04, 'sine', 1480, 1480, 0.012);
  }

  // ---- movement -----------------------------------------------------------

  /**
   * One unit moving over `tiles` tiles for `dur` seconds: a gallop for cavalry, an
   * engine for boats, and a soft tap a tile for everybody else. `splashes` are offsets (s) when it enters a ford.
   * A `brief` sound ends when the unit does.
   */
  move(at: number, type: UnitType, dur: number, tiles: number, splashes: number[] = [], brief = false) {
    for (const s of splashes) this.splash(at + s);
    const boat = type === 'ironclad' || type === 'gunboat';
    if (type !== 'cavalry' && !boat) {
      this.clips?.hush(at);
      // in a fast replay a tap a tile would be a buzz
      const n = Math.max(1, Math.min(tiles, Math.floor(dur / 0.045)));
      for (let i = 0; i < n; i++) this.tap(at + (i * dur) / n);
      return;
    }
    if (boat ? this.clips?.move('steamer', at, 0.22, this.out, dur, brief) : this.clips?.move('gallop', at, 0.95, this.out, dur, brief)) return;
    if (type === 'cavalry') {
      this.gallop(at, Math.max(dur, 0.4), 0.45);
    } else {
      // the beat of the engine and the churn of the paddlewheel
      const d = Math.max(dur, 0.5);
      this.noise(at, d + 0.3, 0.35, { type: 'lowpass', freq: 260, endFreq: 160, attack: 0.1 });
      for (let t = 0; t < d; t += 0.22) this.noise(at + t, 0.12, 0.2, { type: 'bandpass', freq: 520, q: 2 });
    }
  }

  /** One soft tap: a unit steps onto a tile. */
  private tap(at: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = rand(700, 950);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.4, at);
    g.gain.setTargetAtTime(0, at, 0.008);
    src.connect(filt).connect(g).connect(this.out);
    src.start(at, Math.random());
    src.stop(at + 0.05);
  }

  private gallop(at: number, dur: number, vol: number) {
    const beat = 0.24; // ba-da-dum, ba-da-dum
    for (let t = 0; t < dur; t += beat) {
      [0, 0.06, 0.12].forEach((o, i) => this.hoof(at + t + o + rand(0, 0.008), vol * (i === 2 ? 1 : 0.7)));
    }
  }

  private hoof(at: number, vol: number) {
    this.tone(at, 0.07, vol, 'sine', rand(150, 190), 70);
    this.noise(at, 0.035, vol * 0.5, { type: 'bandpass', freq: rand(600, 900), q: 1.5 });
  }

  private splash(at: number) {
    if (this.clip('splash', at, 0.22)) return;
    this.noise(at, 0.4, 0.28, { type: 'bandpass', freq: 1600, endFreq: 500, q: 0.8, attack: 0.02 });
  }

  // ---- combat -------------------------------------------------------------

  /** Close attack or return fire. `power` (0-1) is the strength of the firing unit. */
  strike(at: number, type: UnitType, power: number) {
    if (type === 'cavalry') {
      if (this.clip('charge', at, 0.3 + power * 0.25)) return;
      this.gallop(at, 0.24, 0.4);
      this.musketry(at + 0.04, 2 + Math.round(power * 2), 0.2, 0.3); // pistols and carbines
      for (let i = 0; i < 2 + Math.round(power * 3); i++) this.saber(at + 0.08 + i * rand(0.07, 0.11), 0.13);
    } else if (type === 'horse') {
      this.cannon(at, 0); // light guns, fired straight at the target
    } else if (type === 'sharpshooter') {
      // one aimed shot: several on top of each other were a cough
      if (!this.clip('shot', at, 0.55 + power * 0.2)) this.musketry(at, 1, 0, 0.45);
    } else if (!this.clip(power > 0.45 ? 'volley' : 'skirmish', at, 0.55 + power * 0.35)) {
      this.musketry(at, 4 + Math.round(power * 14), 0.28, 0.3 + power * 0.25);
    }
  }

  /** A few rocks, one after the other, against wood and dirt. */
  rocks(at: number) {
    for (let i = 0; i < 5; i++) {
      const t = at + 0.2 + i * rand(0.05, 0.1);
      this.tone(t, 0.07, 0.35, 'triangle', rand(150, 260), 70);
      this.noise(t, 0.04, 0.3, { type: 'lowpass', freq: rand(700, 1300), endFreq: 200 });
    }
  }

  /** A ragged volley of `shots` muskets spread over `spread` seconds. */
  private musketry(at: number, shots: number, spread: number, vol: number) {
    for (let i = 0; i < shots; i++) {
      // squared random: most fire on the order, a few stragglers follow
      const t = i === 0 ? at : at + Math.random() ** 2 * spread;
      const v = vol * rand(0.4, 1);
      this.noise(t, 0.05, v, { type: 'highpass', freq: rand(900, 1600) });
      this.noise(t, rand(0.12, 0.2), v * 0.7, { type: 'lowpass', freq: rand(1400, 2400), endFreq: 250 });
    }
    this.tone(at, 0.16, vol * 0.8, 'sine', 130, 50);
    // echo rolling off the hills
    this.noise(at + 0.1, 0.7, vol * 0.25, { type: 'lowpass', freq: 900, endFreq: 200, attack: 0.08 });
  }

  private saber(at: number, vol: number) {
    const f = rand(2100, 2900);
    // inharmonic partials ring like struck steel
    for (const [r, g] of [[1, 1], [1.48, 0.6], [2.13, 0.4]]) this.tone(at, 0.22 * g + 0.06, vol * g, 'sine', f * r, f * r * 0.985);
    this.noise(at, 0.03, vol, { type: 'highpass', freq: 4000 });
  }

  /** The gun fires, and its shell whistles for `flight` seconds. */
  cannon(at: number, flight: number) {
    if (this.clip('cannon', at, 1.8)) {
      if (flight > 0.3) this.clip('shell', at + 0.15, 0.25, flight - 0.3);
      return;
    }
    this.tone(at, 0.5, 0.95, 'sine', 120, 32);
    this.noise(at, 0.06, 0.6, { type: 'highpass', freq: 700 });
    this.noise(at, 0.6, 0.7, { type: 'lowpass', freq: 1300, endFreq: 90 });
    this.tone(at + 0.05, flight - 0.05, 0.07, 'sine', 1700, 750, 0.08);
  }

  /**
   * A gun or a volley from the armies across the field on the menus: a few hundred yards off, so the crack is a little duller than in a battle.
   * `side` is where it is, from -1 on the left to 1 on the right. Silent without its clips.
   */
  acrossTheField(what: 'cannon' | 'volley', at: number, vol: number, side: number) {
    const air = this.ctx.createBiquadFilter();
    air.type = 'lowpass';
    air.frequency.value = what === 'cannon' ? 2800 : 5500;
    const pan = this.ctx.createStereoPanner();
    pan.pan.value = side;
    air.connect(pan).connect(this.out);
    // it comes back off the wooded hills behind them, duller each time
    for (const [wait, hz, level] of [[0.5, 600, 0.2], [1.05, 320, 0.12]]) {
      const hill = this.ctx.createDelay(2);
      hill.delayTime.value = wait * (0.9 + Math.random() * 0.2);
      const far = this.ctx.createBiquadFilter();
      far.type = 'lowpass';
      far.frequency.value = hz;
      const g = this.ctx.createGain();
      g.gain.value = level;
      air.connect(hill).connect(far).connect(g).connect(this.out);
    }
    this.clips?.play(what, at, vol, air); // the shot itself
    this.clips?.play(`${what}-far`, at + 0.05, vol * 0.35, air); // and its rumble going away
  }

  /** A clap, and then a long roll going away over the hills. */
  thunder(at: number) {
    if (this.clip('thunder', at, 0.4)) return;
    this.noise(at, 0.12, 0.45, { type: 'highpass', freq: 900 });
    this.noise(at + 0.05, 2.6, 0.7, { type: 'lowpass', freq: 420, endFreq: 50 });
    for (let i = 0; i < 4; i++) this.noise(at + 0.5 + i * rand(0.35, 0.5), 0.7, 0.4 - i * 0.08, { type: 'lowpass', freq: 220, endFreq: 45, attack: 0.15 });
  }

  explosion(at: number) {
    if (this.clip('explosion', at, 1.3)) return;
    this.tone(at, 0.6, 0.85, 'sine', 90, 28);
    this.noise(at, 0.9, 0.8, { type: 'lowpass', freq: 2400, endFreq: 80 });
    // falling earth and splinters
    for (let i = 0; i < 10; i++) this.noise(at + rand(0.15, 0.7), 0.04, rand(0.04, 0.12), { type: 'bandpass', freq: rand(700, 2600), q: 3 });
  }

  /** A unit breaks: a falling drum ruffle and one last heavy beat. */
  destroyed(at: number) {
    if (!this.clip('destroyed', at, 0.6)) for (let i = 0; i < 9; i++) this.snare(at + i * 0.055, 0.3 - i * 0.025);
    this.tone(at + 0.55, 0.6, 0.6, 'sine', 85, 38);
  }

  /** A newspaper comes in for `dur` seconds, whirling, off the press, unfolding or with the press room next door, and is slapped down on the table. */
  newspaper(at: number, dur: number, how: 'spin' | 'press' | 'open' | 'room') {
    if (!this.clip(`paper-${how}`, at, how === 'room' ? 0.3 : 0.4, dur)) {
      for (let i = 0; i < 5; i++) {
        const k = (i + 1) / 5;
        this.noise(at + dur * (i / 5), dur / 5, 0.05 + k * 0.13, { type: 'bandpass', freq: 500 + k * 500, endFreq: 1300 + k * 900, q: 0.9, attack: 0.07 });
      }
    }
    if (this.clip('newspaper', at + dur, 0.6)) return;
    this.noise(at + dur, 0.09, 0.5, { type: 'lowpass', freq: 2600, endFreq: 400 });
    this.tone(at + dur, 0.14, 0.45, 'sine', 120, 55);
  }

  // ---- signals ------------------------------------------------------------

  capturing(at: number) {
    if (this.clip('capturing', at, 0.35)) return;
    for (let i = 0; i < 6; i++) this.snare(at + i * 0.06, 0.1 + i * 0.025);
    this.snare(at + 0.42, 0.34);
  }

  captured(at: number) {
    if (this.clip('captured', at, 0.38)) return;
    this.bugle(at, [[67, 0.12], [72, 0.12], [76, 0.12], [79, 0.5]]);
  }

  reinforcements(at: number) {
    if (this.clip('reinforcements', at, 0.32)) return;
    this.bugle(at, [[67, 0.13], [67, 0.13], [72, 0.26], [67, 0.13], [72, 0.13], [76, 0.45]]);
  }

  /** A train rolls along the railroad: its whistle, then its engine. */
  train(at: number) {
    if (this.clip('train', at, 0.4)) return;
    for (let i = 0; i < 7; i++) this.noise(at + i * 0.32, 0.2, 0.25, { type: 'bandpass', freq: 480, q: 1, attack: 0.03 });
  }

  /** A short bugle call for a player's turn; plain drum taps for the computer's. */
  turn(at: number, human: boolean) {
    if (this.clip(human ? 'turn-human' : 'turn-computer', at, human ? 0.3 : 0.5)) return;
    if (human) return this.bugle(at, [[67, 0.14], [72, 0.14], [76, 0.36]]);
    this.tone(at, 0.3, 0.4, 'sine', 95, 48);
    this.tone(at + 0.28, 0.3, 0.4, 'sine', 95, 48);
  }

  victory(at: number) {
    if (this.clip('victory', at, 0.5)) return;
    this.bugle(at, [[67, 0.15], [67, 0.15], [72, 0.3], [76, 0.3], [72, 0.15], [76, 0.15], [79, 0.9]]);
    for (let i = 0; i < 12; i++) this.snare(at + 1.2 + i * 0.06, 0.1 + i * 0.012);
  }

  defeat(at: number) {
    if (this.clip('defeat', at, 0.5)) return;
    this.bugle(at, [[67, 0.4], [64, 0.4], [60, 1.1]], 0.12);
    for (const t of [0, 0.8, 1.6]) this.tone(at + t, 0.5, 0.5, 'sine', 80, 40);
  }

  // ---- dialog -------------------------------------------------------------

  /** Sing a line on its notes, one syllable to each, in the same mumbling voice as `talk`. Returns the gain, to cut it off. */
  sing(at: number, line: SungLine, v: Voice, octave = 0, level = 1): GainNode {
    const ctx = this.ctx;
    const voice = ctx.createGain();
    voice.gain.value = level;
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = 3800;
    muffle.connect(voice).connect(this.out);
    const throat = ctx.createGain();
    throat.gain.setValueAtTime(0, at);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.detune.value = (v.seed % 5) * 4 - 8;
    osc.connect(throat);
    const wobble = ctx.createOscillator();
    wobble.frequency.value = 5.6;
    const depth = ctx.createGain();
    depth.gain.value = 14;
    wobble.connect(depth).connect(osc.detune);
    const formants = [1, 0.75, 0.35].map((g, i) => {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = [4, 8, 9][i];
      f.frequency.setValueAtTime(MOUTH.m[i] * v.size, at);
      const out = ctx.createGain();
      out.gain.value = g * 1.2;
      throat.connect(f).connect(out).connect(muffle);
      return f;
    });
    const chest = ctx.createBiquadFilter();
    chest.type = 'lowpass';
    chest.frequency.value = 420;
    const body = ctx.createGain();
    body.gain.value = 0.3;
    throat.connect(chest).connect(body).connect(muffle);
    const from = line.notes[0].t;
    let end = at;
    line.notes.forEach((n, i) => {
      const t = at + songTime(n.t - from);
      const d = songTime(n.d);
      const word = n.syllable.toLowerCase();
      const first = word[0];
      const vowel = word.match(/[aeiou]|y(?!.*[aeiou])/)?.[0] ?? 'e';
      // a consonant shuts the mouth for a moment, and some of them hiss
      const shut = /[aeiou]/.test(first) ? 0.45 : /[mnlrwy]/.test(first) ? 0.3 : 0.04;
      throat.gain.setTargetAtTime(shut, t, 0.008);
      if (/[sfhctkp]/.test(first)) this.noise(t, /[sf]/.test(first) ? 0.06 : 0.025, 0.13, { type: 'bandpass', freq: /[sc]/.test(first) ? 5200 : 2600, q: 1, attack: 0.004, out: voice });
      const strong = i % 2 === 1; // every second syllable has the stress
      throat.gain.setTargetAtTime(strong ? 1 : 0.72, t + 0.03, 0.012);
      osc.frequency.setTargetAtTime(440 * 2 ** ((n.midi + octave * 12 - 69) / 12), t, 0.012);
      formants.forEach((f, k) => f.frequency.setTargetAtTime(MOUTH[vowel][k] * v.size, t + 0.02, 0.018));
      if (/[mn]$/.test(word)) formants.forEach((f, k) => f.frequency.setTargetAtTime(MOUTH.m[k] * v.size, t + d * 0.75, 0.015));
      end = t + d;
    });
    throat.gain.setTargetAtTime(0, end - 0.05, 0.03);
    for (const s of [osc, wobble]) {
      s.start(at);
      s.stop(end + 0.25);
    }
    return voice;
  }

  /**
   * Mumble a line the way game characters do: not the whole text, but a quick
   * "hmm?", "hah!" or "mmh" and then a short run of gibberish made from its
   * first syllables (all of them for a voice with `whole`). It is one continuous voice whose mouth, pitch and loudness
   * glide from sound to sound. Returns the gain so the caller can cut it off.
   */
  talk(at: number, text: string, v: Voice): GainNode {
    const ctx = this.ctx;
    const voice = ctx.createGain();
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass';
    muffle.frequency.value = 3600;
    const extra: AudioScheduledSourceNode[] = [];
    if (v.crab) {
      // bubbling mouthparts: the whole voice flutters on and off, fast and a little unevenly
      const bubble = ctx.createGain();
      bubble.gain.value = 0.85;
      const flutter = ctx.createOscillator();
      flutter.type = 'square';
      flutter.frequency.value = 19;
      const drift = ctx.createOscillator();
      drift.frequency.value = 2.3;
      const driftDepth = ctx.createGain();
      driftDepth.gain.value = 6;
      drift.connect(driftDepth).connect(flutter.frequency);
      const depth = ctx.createGain();
      depth.gain.value = 0.5;
      flutter.connect(depth).connect(bubble.gain);
      muffle.connect(bubble).connect(voice).connect(this.out);
      extra.push(flutter, drift);
    } else muffle.connect(voice).connect(this.out);

    // the throat: a buzz, an octave-down growl and a little breath
    const throat = ctx.createGain();
    throat.gain.setValueAtTime(0, at);
    const pitch = ctx.createConstantSource(); // in cents from the resting pitch
    pitch.offset.setValueAtTime(0, at);
    const wobble = ctx.createOscillator();
    wobble.frequency.value = v.crab ? 11 : 6.5; // a crab gurgles
    const wobbleDepth = ctx.createGain();
    wobbleDepth.gain.value = v.crab ? 70 : 28;
    wobble.connect(wobbleDepth);
    const buzz = (freq: number, level: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      pitch.connect(osc.detune);
      wobbleDepth.connect(osc.detune);
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(throat);
      return osc;
    };
    const breath = ctx.createBufferSource();
    breath.buffer = this.noiseBuf;
    breath.loop = true;
    const breathLevel = ctx.createGain();
    breathLevel.gain.value = 0.05 + v.rough * 0.06;
    breath.connect(breathLevel).connect(throat);
    const sources = [buzz(v.pitch, 1), buzz(v.pitch / 2, v.rough * 0.8), breath, pitch, wobble, ...extra];
    // the click-clack of claws, hard and bright
    const clack = (when: number) => {
      this.noise(when, 0.014, 0.5, { type: 'bandpass', freq: 2600 + Math.random() * 1600, q: 7, attack: 0.001, out: voice });
      this.noise(when + 0.045, 0.012, 0.35, { type: 'bandpass', freq: 3400 + Math.random() * 1200, q: 7, attack: 0.001, out: voice });
    };

    // the mouth: three moving resonances, plus some chest
    const formants = [1, 0.7, 0.3].map((level, i) => {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = [4, 8, 9][i];
      f.frequency.setValueAtTime(MOUTH.m[i] * v.size, at);
      const g = ctx.createGain();
      g.gain.value = level * 1.2;
      throat.connect(f).connect(g).connect(muffle);
      return f;
    });
    const chest = ctx.createBiquadFilter();
    chest.type = 'lowpass';
    chest.frequency.value = 260;
    const chestLevel = ctx.createGain();
    chestLevel.gain.value = 0.18;
    throat.connect(chest).connect(chestLevel).connect(muffle);

    let t = at + 0.01;
    const cents = (ratio: number) => 1200 * Math.log2(ratio);
    const shape = (m: string, quick = 0.022) =>
      formants.forEach((f, i) => {
        // lazy lips: every vowel leans a little toward "uh"
        const lazy = m === 'm' ? MOUTH.m[i] : MOUTH[m][i] * 0.8 + [500, 1400, 2450][i] * 0.2;
        f.frequency.setTargetAtTime(lazy * v.size, t, quick);
      });
    const loud = (level: number, quick = 0.012) => throat.gain.setTargetAtTime(level, t, quick);
    const tune = (ratio: number, quick = 0.03) => pitch.offset.setTargetAtTime(cents(ratio), t, quick);
    const hold = (dur: number) => (t += dur / v.speed);

    const shouts = text.includes('!');
    const asks = !shouts && text.includes('?');
    const power = shouts ? 1 : 0.75;

    // the opening noise
    if (shouts) {
      this.noise(t, 0.07, 0.12, { type: 'bandpass', freq: 1400 * v.size, q: 0.8, attack: 0.02, out: muffle }); // "h"
      hold(0.04);
      shape('a', 0.01);
      tune(1.65, 0.015);
      loud(1);
      hold(0.1);
      tune(1.15, 0.05);
      hold(0.1);
    } else {
      shape('m');
      tune(asks ? 0.95 : 1.2, 0.01);
      loud(0.7, 0.02);
      hold(0.09);
      tune(asks ? 1.6 : 0.88, 0.06);
      hold(asks ? 0.2 : 0.13);
    }
    loud(0, 0.015);
    hold(0.09);

    // gibberish from the line's own syllables: longer lines run on a bit longer
    const all: string[] = text.toLowerCase().match(/[^aeiouy\s]*[aeiouy]+|\n|[^\S\n]+|[,.;:!?]+/g) ?? [];
    const total = all.filter((b) => /[aeiouy]/.test(b)).length;
    const count = v.whole ? total : Math.min(total, Math.max(4, Math.min(11, Math.round(3 + total / 5))));
    let n = 0;
    let wordStart = true;
    let lineAt = 0; // the first syllable of this verse line, and how many it has
    const lineOf = (from: number) => {
      const end = all.indexOf('\n', from);
      return all.slice(from, end < 0 ? undefined : end).filter((b) => /[aeiouy]/.test(b)).length;
    };
    let inLine = lineOf(0);
    for (const [i, b] of all.entries()) {
      if (n >= count) break;
      const vowel = b.match(/[aeiouy]/)?.[0];
      if (!vowel) {
        wordStart = true;
        if (b === '\n' && v.whole) {
          loud(0, 0.05);
          hold(0.24);
          lineAt = n;
          inLine = lineOf(i + 1);
        } else if (/[,.;:!?]/.test(b) && n > 0) {
          loud(0, 0.02);
          hold(0.1);
        }
        continue;
      }
      const k = v.whole ? (n - lineAt) / Math.max(1, inLine - 1) : n / Math.max(1, count - 1); // 0-1 through the phrase
      const final = n === count - 1;
      const stress = wordStart && n % 2 === 0;
      this.consonant(b[0], t, v, muffle, { shape, loud, hold });
      if (v.crab && (wordStart || Math.random() < 0.3)) clack(t);
      shape(vowel);
      loud((stress ? 1 : 0.7) * power);
      // up on the stresses, sagging through the phrase, then a big finish
      const drift = asks ? 0.95 + 0.25 * k : 1.2 - 0.3 * k;
      tune(drift * (stress ? rand(1.2, 1.45) : rand(0.88, 1.05)) * (shouts ? 1.15 : 1), 0.022);
      hold(rand(0.07, 0.1) * (stress ? 1.35 : 1));
      if (final) {
        tune(asks ? 1.7 : shouts ? 1.5 : 0.72, 0.05);
        hold(0.14);
        if (shouts) {
          tune(0.95, 0.05);
          hold(0.08);
        }
      }
      wordStart = false;
      n++;
    }
    loud(0, 0.03);
    for (const s of sources) {
      s.start(at);
      s.stop(t + 0.25);
    }
    return voice;
  }

  /** Close or narrow the mouth before a vowel, by the kind of consonant. */
  private consonant(
    c: string,
    at: number,
    v: Voice,
    out: AudioNode,
    mouth: { shape: (m: string, quick?: number) => void; loud: (level: number, quick?: number) => void; hold: (dur: number) => void },
  ) {
    if (/[bdgptkcq]/.test(c)) {
      // stop: silence, then a pop
      mouth.loud(0, 0.006);
      mouth.shape('m', 0.008);
      mouth.hold(0.038);
      this.noise(at + 0.036 / v.speed, 0.022, 0.1, { type: 'bandpass', freq: (/[tdkc]/.test(c) ? 2600 : 900) * v.size, q: 1.2, out });
    } else if (/[sfhvzxj]/.test(c)) {
      mouth.loud(0.1, 0.01);
      this.noise(at, 0.065, 0.07, { type: 'bandpass', freq: (/[szxj]/.test(c) ? 3400 : 1500) * v.size, q: 1, attack: 0.02, out });
      mouth.hold(0.045);
    } else if (/[mnlrw]/.test(c)) {
      // hummed or liquid: never stops sounding
      mouth.shape(/[mn]/.test(c) ? 'm' : 'u', 0.012);
      mouth.loud(0.4, 0.012);
      mouth.hold(0.05);
    }
  }

  // ---- building blocks ----------------------------------------------------

  /** Notes are [midi, seconds], played one after another. */
  private bugle(at: number, notes: [number, number][], vol = 0.16) {
    const ctx = this.ctx;
    let t = at;
    for (const [midi, dur] of notes) {
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.97, t); // lip into the note
      osc.frequency.linearRampToValueAtTime(f, t + 0.03);
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(f * 1.5, t);
      filt.frequency.linearRampToValueAtTime(f * 4, t + 0.05);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.setValueAtTime(vol, t + dur * 0.75);
      g.gain.linearRampToValueAtTime(0, t + dur * 0.97);
      osc.connect(filt).connect(g).connect(this.out);
      osc.start(t);
      osc.stop(t + dur);
      t += dur;
    }
  }

  private snare(at: number, vol: number) {
    this.noise(at, 0.08, vol, { type: 'highpass', freq: 1800 });
    this.tone(at, 0.06, vol * 0.5, 'triangle', 220, 140);
  }

  private tone(at: number, dur: number, vol: number, type: OscillatorType, from: number, to: number, attack = 0.002) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + dur);
    osc.connect(this.envelope(at, dur, vol, attack));
    osc.start(at);
    osc.stop(at + dur + 0.01);
  }

  private noise(at: number, dur: number, vol: number, o: NoiseOpts) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = o.type;
    filt.Q.value = o.q ?? 0.7;
    filt.frequency.setValueAtTime(o.freq, at);
    if (o.endFreq) filt.frequency.exponentialRampToValueAtTime(o.endFreq, at + dur);
    src.connect(filt).connect(this.envelope(at, dur, vol, o.attack ?? 0.002, o.out));
    src.start(at, Math.random());
    src.stop(at + dur + 0.01);
  }

  private envelope(at: number, dur: number, vol: number, attack: number, out = this.out): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    g.connect(out);
    return g;
  }
}

/** Where the sounds and the voices go: a gain each, and one limiter for both. */
export function sfxOutput(ctx: BaseAudioContext, to: AudioNode, clips: Clips) {
  // Volleys stack many shots: catch the peaks, but keep big units louder than small ones.
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -9;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.12;
  limiter.connect(to);
  const make = () => {
    const gain = ctx.createGain();
    gain.gain.value = VOLUME;
    gain.connect(limiter);
    return { synth: new SfxSynth(ctx, gain, clips), gain };
  };
  return { sfx: make(), speech: make() };
}

class SfxPlayer {
  /** While a replay is saved as a video, its sounds go there and are not heard. */
  tape: Tape | null = null;
  /** Effects and mumbling each have their own synth and gain, so their volumes are separate. */
  private buses: Record<'sfx' | 'speech', { synth: SfxSynth; gain: GainNode }> | null = null;
  private enabled = true;
  private voice: GainNode | null = null;

  constructor() {
    try {
      if (localStorage.getItem(STORAGE_KEY) === 'off') this.enabled = false;
    } catch {
      /* storage unavailable */
    }
  }

  get isEnabled() {
    return this.enabled;
  }

  toggle() {
    this.setEnabled(!this.enabled);
    this.play((s, t) => s.beep(t));
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!on) this.hush();
    try {
      localStorage.setItem(STORAGE_KEY, this.enabled ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    this.applyVolume(); // when off, cuts off anything still sounding
  }

  /** Apply the current volume settings. A line already being read by text-to-speech keeps its volume. */
  applyVolume() {
    if (!this.buses) return;
    for (const kind of ['sfx', 'speech'] as const) this.buses[kind].gain.gain.value = this.enabled ? VOLUME * loudness(kind) : 0;
  }

  /** No sounds or speech for a while, as while the computer moves in a balance test. The player's setting is kept. */
  quiet = false;

  /** Voice a line of dialog as the player prefers, cutting off whoever was speaking. */
  speak(text: string, voice: Voice) {
    this.hush();
    // the browser's own reading voices cannot be recorded, so in a video everybody mumbles
    if (this.tape) return this.tape.sound((s, t) => s.talk(t, text, voice), 'speech', true);
    if (!this.enabled || this.quiet || !loudness('speech') || getDialogVoice() === 'off') return;
    if (getDialogVoice() === 'speech' && say(text, voice, loudness('speech'), () => this.mumble(text, voice))) return;
    this.mumble(text, voice);
  }

  private mumble(text: string, voice: Voice) {
    this.play((s, t) => (this.voice = s.talk(t, text, voice)), 'speech');
  }

  /** Everyone singing now. */
  private choir: GainNode[] = [];

  /** Sing one line of Chamberlain's song: alone, or with all his men. */
  sing(line: SungLine, at: number) {
    if (!music.isEnabled || !loudness('music')) return;
    this.play((s) => {
      const men = [{ size: 1, octave: 0, level: line.all ? 0.45 : 0.65, seed: 2 }];
      if (line.all) men.push({ size: 0.9, octave: -1, level: 0.35, seed: 1 }, { size: 1.12, octave: 0, level: 0.32, seed: 4 }, { size: 0.95, octave: 0, level: 0.32, seed: 0 });
      this.choir = men.map((m, i) => s.sing(at + i * 0.012, line, { pitch: 110, size: m.size, speed: 1, rough: 0, seed: m.seed }, m.octave, m.level));
    }, 'speech');
  }

  hush() {
    this.tape?.hush();
    for (const g of this.choir) g.gain.setTargetAtTime(0, g.context.currentTime, 0.015);
    this.choir = [];
    stopSaying();
    if (this.voice) this.voice.gain.setTargetAtTime(0, this.voice.context.currentTime, 0.015);
    this.voice = null;
  }

  /** Play a sound now: `sfx.play((s, t) => s.explosion(t))`. Silent when off or before audio is unlocked. */
  play(fn: (synth: SfxSynth, at: number) => void, bus: 'sfx' | 'speech' = 'sfx') {
    if (this.tape) return this.tape.sound(fn, bus);
    const ctx = music.context;
    // A suspended context would save sounds up and play them all at once later.
    if (!this.enabled || this.quiet || !ctx || ctx.state !== 'running') return;
    if (!this.buses) {
      this.buses = sfxOutput(ctx, ctx.destination, new Clips(ctx));
      this.applyVolume();
    }
    fn(this.buses[bus].synth, ctx.currentTime + 0.005);
  }
}

/** One shared player for the whole game. */
export const sfx = new SfxPlayer();
setSinger((line, at) => sfx.sing(line, at));
