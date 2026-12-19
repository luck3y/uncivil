// Sound effects, synthesized live with the Web Audio API like the music: no
// audio files. `SfxSynth` builds the sounds on any audio context (so they can
// be rendered offline too); `sfx` is the game's shared, mutable player.

import type { UnitType } from '../engine/types';
import { music } from './music';

const STORAGE_KEY = 'uncivil.sfx';
const VOLUME = 0.6;

/** Mouth shapes for the mumbled dialog voices: the first two formants in Hz. */
const VOWELS: Record<string, [number, number]> = {
  a: [760, 1250],
  e: [540, 1800],
  i: [360, 2200],
  o: [500, 900],
  u: [370, 1000],
  y: [400, 2000],
};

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
  ) {
    const len = ctx.sampleRate * 2;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  // ---- interface ----------------------------------------------------------

  click(at: number) {
    this.tone(at, 0.05, 0.25, 'triangle', 900, 500);
    this.noise(at, 0.02, 0.1, { type: 'highpass', freq: 3000 });
  }

  /** Two light snare taps: a unit comes to attention. */
  select(at: number) {
    this.snare(at, 0.16);
    this.snare(at + 0.07, 0.26);
  }

  // ---- movement -----------------------------------------------------------

  /**
   * One unit moving for `dur` seconds: marching feet, a gallop, or a gun
   * carriage behind its team. `splashes` are offsets (s) when it enters a ford.
   */
  move(at: number, type: UnitType, dur: number, splashes: number[] = []) {
    if (type === 'infantry') {
      const n = Math.max(3, Math.round(dur / 0.13));
      for (let i = 0; i < n; i++) this.footfall(at + i * 0.13, i % 2 ? 0.95 : 1.25);
    } else if (type === 'cavalry') {
      this.gallop(at, Math.max(dur, 0.4), 0.45);
    } else {
      const d = Math.max(dur, 0.45);
      this.gallop(at, d, 0.2);
      // iron tyres over rough ground, with the odd jolt
      this.noise(at, d + 0.2, 0.5, { type: 'lowpass', freq: 190, endFreq: 110, attack: 0.06 });
      for (let t = 0.05; t < d; t += rand(0.09, 0.16)) this.noise(at + t, 0.04, 0.16, { type: 'bandpass', freq: rand(700, 1300), q: 5 });
    }
    for (const s of splashes) this.splash(at + s);
  }

  /** Several boots landing almost together. */
  private footfall(at: number, vol: number) {
    for (let i = 0; i < 4; i++) {
      const t = at + rand(0, 0.025);
      this.noise(t, 0.07, vol * 0.5, { type: 'lowpass', freq: rand(320, 520) });
      this.noise(t, 0.03, vol * 0.12, { type: 'bandpass', freq: rand(1800, 2800), q: 1 });
    }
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
    this.noise(at, 0.4, 0.28, { type: 'bandpass', freq: 1600, endFreq: 500, q: 0.8, attack: 0.02 });
  }

  // ---- combat -------------------------------------------------------------

  /** Close attack or return fire. `power` (0-1) is the strength of the firing unit. */
  strike(at: number, type: UnitType, power: number) {
    if (type === 'cavalry') {
      this.gallop(at, 0.24, 0.4);
      this.musketry(at + 0.04, 2 + Math.round(power * 2), 0.2, 0.3); // pistols and carbines
      for (let i = 0; i < 2 + Math.round(power * 3); i++) this.saber(at + 0.08 + i * rand(0.07, 0.11), 0.13);
    } else {
      this.musketry(at, 4 + Math.round(power * 14), 0.28, 0.3 + power * 0.25);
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
    this.tone(at, 0.5, 0.95, 'sine', 120, 32);
    this.noise(at, 0.06, 0.6, { type: 'highpass', freq: 700 });
    this.noise(at, 0.6, 0.7, { type: 'lowpass', freq: 1300, endFreq: 90 });
    this.tone(at + 0.05, flight - 0.05, 0.07, 'sine', 1700, 750, 0.08);
  }

  explosion(at: number) {
    this.tone(at, 0.6, 0.85, 'sine', 90, 28);
    this.noise(at, 0.9, 0.8, { type: 'lowpass', freq: 2400, endFreq: 80 });
    // falling earth and splinters
    for (let i = 0; i < 10; i++) this.noise(at + rand(0.15, 0.7), 0.04, rand(0.04, 0.12), { type: 'bandpass', freq: rand(700, 2600), q: 3 });
  }

  /** A unit breaks: a falling drum ruffle and one last heavy beat. */
  destroyed(at: number) {
    for (let i = 0; i < 9; i++) this.snare(at + i * 0.055, 0.3 - i * 0.025);
    this.tone(at + 0.55, 0.6, 0.6, 'sine', 85, 38);
  }

  // ---- signals ------------------------------------------------------------

  capturing(at: number) {
    for (let i = 0; i < 6; i++) this.snare(at + i * 0.06, 0.1 + i * 0.025);
    this.snare(at + 0.42, 0.34);
  }

  captured(at: number) {
    this.bugle(at, [[67, 0.12], [72, 0.12], [76, 0.12], [79, 0.5]]);
  }

  reinforcements(at: number) {
    this.bugle(at, [[67, 0.13], [67, 0.13], [72, 0.26], [67, 0.13], [72, 0.13], [76, 0.45]]);
  }

  /** A short bugle call for a player's turn; plain drum taps for the computer's. */
  turn(at: number, human: boolean) {
    if (human) return this.bugle(at, [[67, 0.14], [72, 0.14], [76, 0.36]]);
    this.tone(at, 0.3, 0.4, 'sine', 95, 48);
    this.tone(at + 0.28, 0.3, 0.4, 'sine', 95, 48);
  }

  victory(at: number) {
    this.bugle(at, [[67, 0.15], [67, 0.15], [72, 0.3], [76, 0.3], [72, 0.15], [76, 0.15], [79, 0.9]]);
    for (let i = 0; i < 12; i++) this.snare(at + 1.2 + i * 0.06, 0.1 + i * 0.012);
  }

  defeat(at: number) {
    this.bugle(at, [[67, 0.4], [64, 0.4], [60, 1.1]], 0.12);
    for (const t of [0, 0.8, 1.6]) this.tone(at + t, 0.5, 0.5, 'sine', 80, 40);
  }

  // ---- dialog -------------------------------------------------------------

  /**
   * Mumble a line in a made-up language: one blip per syllable, shaped by the
   * line's own vowels, with rests at punctuation. Returns the voice's gain so
   * the caller can cut it off.
   */
  talk(at: number, text: string, pitch: number): GainNode {
    const voice = this.ctx.createGain();
    voice.connect(this.out);
    let t = at;
    for (const sentence of text.match(/[^.!?;:]+[.!?;:]*/g) ?? []) {
      const asks = sentence.includes('?');
      const shouts = sentence.includes('!');
      const bits = sentence.toLowerCase().match(/[^aeiouy\s,]*[aeiouy]+|[\s,]+/g) ?? [];
      const count = bits.filter((b) => /[aeiouy]/.test(b)).length;
      let n = 0;
      for (const b of bits) {
        const vowel = b.match(/[aeiouy]/)?.[0];
        if (!vowel) {
          t += b.includes(',') ? 0.14 : 0.025;
          continue;
        }
        const k = n++ / Math.max(1, count - 1); // 0-1 through the sentence
        // statements drift down, questions lift at the end
        const tune = asks ? 0.95 + 0.4 * k ** 3 : 1.08 - 0.2 * k;
        const f = pitch * tune * (shouts ? 1.18 : 1) * rand(0.92, 1.1);
        const dur = rand(0.085, 0.12) * (n === count ? 1.5 : 1);
        this.syllable(t, dur, shouts ? 1.1 : 0.9, f, VOWELS[vowel], /^[^aeiouy]/.test(b), voice);
        t += dur;
      }
      t += 0.22;
    }
    return voice;
  }

  private syllable(at: number, dur: number, vol: number, f: number, formants: [number, number], consonant: boolean, out: AudioNode) {
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f * 1.06, at);
    osc.frequency.linearRampToValueAtTime(f * 0.94, at + dur);
    const env = this.envelope(at, dur, vol, 0.018, out);
    formants.forEach((hz, i) => {
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.Q.value = 5;
      // the mouth opens into the vowel: "wah"
      filt.frequency.setValueAtTime(hz * 0.65, at);
      filt.frequency.linearRampToValueAtTime(hz, at + dur * 0.4);
      const g = this.ctx.createGain();
      g.gain.value = i === 0 ? 1 : 0.5;
      osc.connect(filt).connect(g).connect(env);
    });
    if (consonant) this.noise(at, 0.025, vol * 0.1, { type: 'bandpass', freq: rand(1500, 3200), q: 1.5, out });
    osc.start(at);
    osc.stop(at + dur + 0.01);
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

class SfxPlayer {
  private synth: SfxSynth | null = null;
  private master: GainNode | null = null;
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
    this.enabled = !this.enabled;
    try {
      localStorage.setItem(STORAGE_KEY, this.enabled ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    // cut off anything still sounding
    if (this.master) this.master.gain.value = this.enabled ? VOLUME : 0;
    this.play((s, t) => s.click(t));
  }

  /** Mumble a line of dialog, cutting off whoever was speaking. */
  speak(text: string, pitch: number) {
    this.hush();
    this.play((s, t) => (this.voice = s.talk(t, text, pitch)));
  }

  hush() {
    if (this.voice) this.voice.gain.setTargetAtTime(0, this.voice.context.currentTime, 0.015);
    this.voice = null;
  }

  /** Play a sound now: `sfx.play((s, t) => s.explosion(t))`. Silent when off or before audio is unlocked. */
  play(fn: (synth: SfxSynth, at: number) => void) {
    const ctx = music.context;
    // A suspended context would save sounds up and play them all at once later.
    if (!this.enabled || !ctx || ctx.state !== 'running') return;
    if (!this.synth) {
      this.master = ctx.createGain();
      this.master.gain.value = VOLUME;
      // Volleys stack many shots: catch the peaks, but keep big units louder than small ones.
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -9;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.12;
      this.master.connect(limiter).connect(ctx.destination);
      this.synth = new SfxSynth(ctx, this.master);
    }
    fn(this.synth, ctx.currentTime + 0.005);
  }
}

/** One shared player for the whole game. */
export const sfx = new SfxPlayer();
