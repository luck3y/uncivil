// Background music, synthesized live with the Web Audio API: no audio files.
// Fife tunes get a fife (an octave above written pitch, as fifes sound) with
// snare and bass drum; the title air gets a soft parlor flute with a drone.

import { parseAbc, type ParsedTune } from './abc';
import { loudness } from '../ui/settings';
import { MARCHES, TITLE_TUNE, type TuneDef } from './tunes';

type Playlist = 'title' | 'battle';

const LOOKAHEAD = 0.6; // seconds of audio scheduled ahead
const TICK_MS = 120;
const STORAGE_KEY = 'uncivil.music';

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface Prepared {
  def: TuneDef;
  melody: ParsedTune;
  harmony: ParsedTune | null;
}

const cache = new Map<string, Prepared>();
function prepare(def: TuneDef): Prepared {
  let p = cache.get(def.id);
  if (!p) {
    p = { def, melody: parseAbc(def.abc), harmony: def.harmony ? parseAbc(def.harmony) : null };
    cache.set(def.id, p);
  }
  return p;
}

class MusicPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private playlist: Playlist | null = null;
  private order: TuneDef[] = [];
  private orderIndex = 0;
  /** Current tune and where we are in it. */
  private tune: Prepared | null = null;
  private tuneStart = 0; // AudioContext time the tune started
  private noteIdx = 0;
  private harmIdx = 0;
  private drumBeat = 0; // next drum subdivision index to schedule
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
      // gentle room: a short feedback delay
      const delay = this.ctx.createDelay();
      delay.delayTime.value = 0.13;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.22;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.25;
      this.master.connect(this.ctx.destination);
      this.master.connect(delay);
      delay.connect(fb).connect(delay);
      delay.connect(wet).connect(this.ctx.destination);
      this.noise = this.makeNoise();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.playlist && this.timer === null) this.startClock();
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

  private level() {
    return this.enabled ? this.volume * loudness('music') : 0;
  }

  /** Glide to the current volume setting. */
  applyVolume(glide = 0.03) {
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(this.level(), this.ctx.currentTime, glide);
  }

  toggle() {
    this.unlock();
    this.setEnabled(!this.enabled);
  }

  /** Switch playlists. Safe to call repeatedly with the same value. */
  play(list: Playlist) {
    if (this.playlist === list) return;
    this.playlist = list;
    this.order = list === 'title' ? [TITLE_TUNE] : shuffle([...MARCHES]);
    this.orderIndex = 0;
    if (this.ctx) {
      // fade out whatever is sounding, then start fresh
      this.stopClock();
      this.tune = null;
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
    const def = this.order[this.orderIndex % this.order.length];
    this.orderIndex++;
    if (this.orderIndex >= this.order.length && this.playlist === 'battle') {
      this.order = shuffle([...MARCHES]);
      this.orderIndex = 0;
    }
    this.tune = prepare(def);
    this.tuneStart = this.ctx!.currentTime + 0.3;
    this.noteIdx = 0;
    this.harmIdx = 0;
    this.drumBeat = 0;
    this.emit();
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx || !this.playlist) return;
    if (!this.tune) this.nextTune();
    const tune = this.tune!;
    const spb = 60 / tune.def.bpm; // seconds per quarter-note beat
    const horizon = ctx.currentTime + LOOKAHEAD;
    const fife = tune.def.style === 'fife';

    const m = tune.melody;
    while (this.noteIdx < m.notes.length) {
      const n = m.notes[this.noteIdx];
      const at = this.tuneStart + n.t * spb;
      if (at > horizon) break;
      if (n.midi !== null) {
        if (fife) this.fife(n.midi + 12, at, n.d * spb, 0.16);
        else this.flute(n.midi, at, n.d * spb, 0.2);
      }
      this.noteIdx++;
    }
    const h = tune.harmony;
    if (h) {
      while (this.harmIdx < h.notes.length) {
        const n = h.notes[this.harmIdx];
        const at = this.tuneStart + n.t * spb;
        if (at > horizon) break;
        if (n.midi !== null) this.fife(n.midi + 12, at, n.d * spb, 0.08);
        this.harmIdx++;
      }
    }

    // Drums (fife tunes) or a soft drone (parlor tunes), aligned to the bar.
    const meter = m.meter;
    const compound = meter.den === 8 && meter.num % 3 === 0;
    const sub = compound ? 0.5 : 0.5; // eighth-note grid
    const barBeats = (meter.num * 4) / meter.den;
    const stepsPerBar = Math.round(barBeats / sub);
    for (;;) {
      const beatT = m.pickup + this.drumBeat * sub;
      if (beatT >= m.length - 1e-6) break;
      const at = this.tuneStart + beatT * spb;
      if (at > horizon) break;
      const step = this.drumBeat % stepsPerBar;
      if (fife) this.drumStep(step, stepsPerBar, compound, at, spb);
      else if (step === 0) this.drone(m, beatT, at, barBeats * spb);
      this.drumBeat++;
    }

    const endAt = this.tuneStart + m.length * spb;
    if (this.noteIdx >= m.notes.length && ctx.currentTime > endAt - 0.05) {
      // a bar's rest between tunes, then the next one
      this.tune = null;
      const gap = barBeats * spb;
      this.stopClock();
      this.gapTimer = window.setTimeout(() => {
        this.gapTimer = null;
        if (this.playlist) this.startClock();
      }, gap * 1000);
    }
  }

  // ---- instruments --------------------------------------------------------

  private fife(midi: number, at: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const f = midiHz(midi);
    const end = at + Math.max(0.06, dur * 0.92);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, at);
    // slight vibrato that blooms on long notes
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.6;
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0, at);
    lfoGain.gain.linearRampToValueAtTime(f * 0.006, at + Math.min(0.4, dur));
    lfo.connect(lfoGain).connect(osc.frequency);
    // a touch of upper harmonic for that shrill edge
    const edge = ctx.createOscillator();
    edge.type = 'square';
    edge.frequency.setValueAtTime(f, at);
    const edgeFilter = ctx.createBiquadFilter();
    edgeFilter.type = 'lowpass';
    edgeFilter.frequency.value = f * 3;
    const edgeGain = ctx.createGain();
    edgeGain.gain.value = 0.18;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.018);
    g.gain.setValueAtTime(vol * 0.85, at + 0.05);
    g.gain.linearRampToValueAtTime(0, end);
    osc.connect(g);
    edge.connect(edgeFilter).connect(edgeGain).connect(g);
    g.connect(this.master!);
    // breath chiff at the attack
    this.noiseBurst(at, 0.03, vol * 0.25, 'bandpass', f * 2, 2);
    for (const o of [osc, edge, lfo]) {
      o.start(at);
      o.stop(end + 0.02);
    }
  }

  private flute(midi: number, at: number, dur: number, vol: number) {
    const ctx = this.ctx!;
    const f = midiHz(midi);
    const end = at + dur * 0.97;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = f * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.12;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4.8;
    const lg = ctx.createGain();
    lg.gain.value = f * 0.004;
    lfo.connect(lg).connect(osc.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.06);
    g.gain.setTargetAtTime(vol * 0.7, at + 0.06, 0.4);
    g.gain.linearRampToValueAtTime(0, end + 0.08);
    osc.connect(g);
    o2.connect(g2).connect(g);
    g.connect(this.master!);
    for (const o of [osc, o2, lfo]) {
      o.start(at);
      o.stop(end + 0.1);
    }
  }

  /** Low sustained drone on the bar's first melody note's root, for the parlor air. */
  private drone(m: ParsedTune, beatT: number, at: number, dur: number) {
    const n = m.notes.find((x) => x.t >= beatT - 1e-6 && x.midi !== null);
    if (!n || n.midi === null) return;
    // drop to the tonic-ish octave below middle C range
    let root = n.midi;
    while (root > 55) root -= 12;
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = midiHz(root);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.07, at + 0.3);
    g.gain.linearRampToValueAtTime(0, at + dur);
    osc.connect(g).connect(this.master!);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  private drumStep(step: number, steps: number, compound: boolean, at: number, spb: number) {
    const eighth = spb / 2;
    // Bass drum on the big beats
    const big = compound ? step % 3 === 0 : step % 2 === 0;
    if (step === 0) this.bassDrum(at, 0.5);
    else if (big && !compound && step === steps / 2) this.bassDrum(at, 0.3);
    else if (compound && step === 3) this.bassDrum(at, 0.3);
    // Snare: rudimental-ish pattern with a drag before the downbeat
    if (compound) {
      // 6/8: tap on each eighth, accent on beats, a little roll into the next bar
      const accent = step % 3 === 0;
      this.snare(at, accent ? 0.28 : 0.12);
      if (step === steps - 1) {
        this.snare(at + eighth / 3, 0.09);
        this.snare(at + (2 * eighth) / 3, 0.11);
      }
    } else {
      const accent = step % 2 === 0;
      this.snare(at, accent ? 0.26 : 0.1);
      if (step % 4 === 3) this.snare(at + eighth / 2, 0.09); // flam-like ruff
    }
  }

  private snare(at: number, vol: number) {
    this.noiseBurst(at, 0.09, vol, 'highpass', 1800, 0.7);
    // body
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, at);
    o.frequency.exponentialRampToValueAtTime(140, at + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.5, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.07);
    o.connect(g).connect(this.master!);
    o.start(at);
    o.stop(at + 0.08);
  }

  private bassDrum(at: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, at);
    o.frequency.exponentialRampToValueAtTime(48, at + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
    o.connect(g).connect(this.master!);
    o.start(at);
    o.stop(at + 0.4);
  }

  private noiseBurst(at: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filt = ctx.createBiquadFilter();
    filt.type = type;
    filt.frequency.value = freq;
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    src.connect(filt).connect(g).connect(this.master!);
    src.start(at, Math.random() * 0.5);
    src.stop(at + dur + 0.01);
  }

  private makeNoise(): AudioBuffer {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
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
