// The band: every instrument, synthesized with the Web Audio API. It plays into
// any AudioContext, also an offline one.

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** How loud the chip voices are, after their limiter: the boss music is meant to be a little louder than the marches. */
export const CHIP_LEVEL = 0.45;

export interface Bowing {
  /** Left -1 to right 1. */
  pan: number;
  /** Players in the section, as slightly mistuned oscillators. */
  players: number;
  /** How open the tone is: the filter rises to this many times the pitch. */
  bright: number;
  /** Slide in from this note. */
  from?: number;
}

export class Band {
  private noise: AudioBuffer;
  private strings: GainNode;

  constructor(
    private ctx: BaseAudioContext,
    private out: AudioNode,
  ) {
    this.noise = this.makeNoise();
    // The strings play through the wood of the instruments, then into a hall.
    this.strings = ctx.createGain();
    this.strings.gain.value = 2.1; // a full section is stronger than one fife
    const wood = ctx.createBiquadFilter();
    wood.type = 'peaking';
    wood.frequency.value = 300;
    wood.Q.value = 0.9;
    wood.gain.value = 3;
    const air = ctx.createBiquadFilter();
    air.type = 'highshelf';
    air.frequency.value = 3800;
    air.gain.value = -7;
    const hall = ctx.createConvolver();
    hall.buffer = this.makeHall(2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    this.strings.connect(wood).connect(air);
    air.connect(out);
    air.connect(hall).connect(wet).connect(out);
  }

  /** One bowed note: it swells, opens up, and gets its vibrato once it has settled. */
  bow(midi: number, at: number, dur: number, vol: number, b: Bowing) {
    const ctx = this.ctx;
    const f = midiHz(midi);
    const attack = Math.min(0.14, dur * 0.35);
    const peak = at + Math.max(attack, dur * 0.45);
    const end = at + dur;
    const release = Math.min(0.28, 0.06 + dur * 0.25);

    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.Q.value = 0.4;
    tone.frequency.automationRate = 'k-rate'; // smooth enough, and much less work
    tone.frequency.setValueAtTime(f * 1.8, at);
    tone.frequency.linearRampToValueAtTime(f * b.bright, peak);
    tone.frequency.linearRampToValueAtTime(f * b.bright * 0.6, end + release);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol * 0.75, at + attack);
    g.gain.linearRampToValueAtTime(vol, peak + 0.001);
    g.gain.linearRampToValueAtTime(vol * 0.7, end);
    g.gain.linearRampToValueAtTime(0, end + release);

    const pan = ctx.createStereoPanner();
    pan.pan.value = b.pan;
    tone.connect(g).connect(pan).connect(this.strings);

    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 5 + Math.random() * 0.7;
    const depth = ctx.createGain(); // in cents
    depth.gain.setValueAtTime(0, at);
    depth.gain.setValueAtTime(0, at + Math.min(0.12, dur * 0.4));
    depth.gain.linearRampToValueAtTime(Math.min(16, 5 + dur * 12), end);
    vibrato.connect(depth);
    vibrato.start(at);
    vibrato.stop(end + release);

    for (let i = 0; i < b.players; i++) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      if (b.from !== undefined) {
        o.frequency.setValueAtTime(midiHz(b.from), at);
        o.frequency.exponentialRampToValueAtTime(f, at + 0.09);
      } else o.frequency.setValueAtTime(f, at);
      const spread = b.players > 1 ? (i / (b.players - 1)) * 2 - 1 : 0;
      o.detune.value = spread * 9 + (Math.random() * 4 - 2);
      o.detune.automationRate = 'k-rate';
      depth.connect(o.detune);
      const share = ctx.createGain();
      share.gain.value = 1 / Math.sqrt(b.players);
      o.connect(share).connect(tone);
      o.start(at + (i ? Math.random() * 0.015 : 0)); // nobody in a section starts quite together
      o.stop(end + release);
    }
  }

  fife(midi: number, at: number, dur: number, vol: number) {
    const ctx = this.ctx;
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
    g.connect(this.out);
    // breath chiff at the attack
    this.noiseBurst(at, 0.03, vol * 0.25, 'bandpass', f * 2, 2);
    for (const o of [osc, edge, lfo]) {
      o.start(at);
      o.stop(end + 0.02);
    }
  }

  flute(midi: number, at: number, dur: number, vol: number) {
    const ctx = this.ctx;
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
    g.connect(this.out);
    for (const o of [osc, o2, lfo]) {
      o.start(at);
      o.stop(end + 0.1);
    }
  }

  /** Low sustained hum under the parlor air. */
  drone(midi: number, at: number, dur: number) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = midiHz(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.07, at + 0.3);
    g.gain.linearRampToValueAtTime(0, at + dur);
    osc.connect(g).connect(this.out);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  drumStep(step: number, steps: number, compound: boolean, at: number, spb: number, level: number) {
    const eighth = spb / 2;
    // Bass drum on the big beats
    const big = compound ? step % 3 === 0 : step % 2 === 0;
    if (step === 0) this.bassDrum(at, 0.5 * level);
    else if (big && !compound && step === steps / 2) this.bassDrum(at, 0.3 * level);
    else if (compound && step === 3) this.bassDrum(at, 0.3 * level);
    // Snare: rudimental-ish pattern with a drag before the downbeat
    if (compound) {
      // 6/8: tap on each eighth, accent on beats, a little roll into the next bar
      const accent = step % 3 === 0;
      this.snare(at, (accent ? 0.28 : 0.12) * level);
      if (step === steps - 1) {
        this.snare(at + eighth / 3, 0.09 * level);
        this.snare(at + (2 * eighth) / 3, 0.11 * level);
      }
    } else {
      const accent = step % 2 === 0;
      this.snare(at, (accent ? 0.26 : 0.1) * level);
      if (step % 4 === 3) this.snare(at + eighth / 2, 0.09 * level); // flam-like ruff
    }
  }

  private snare(at: number, vol: number) {
    this.noiseBurst(at, 0.09, vol, 'highpass', 1800, 0.7);
    // body
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, at);
    o.frequency.exponentialRampToValueAtTime(140, at + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.5, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.07);
    o.connect(g).connect(this.out);
    o.start(at);
    o.stop(at + 0.08);
  }

  private bassDrum(at: number, vol: number) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, at);
    o.frequency.exponentialRampToValueAtTime(48, at + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
    o.connect(g).connect(this.out);
    o.start(at);
    o.stop(at + 0.4);
  }

  private noiseBurst(at: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q: number) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filt = ctx.createBiquadFilter();
    filt.type = type;
    filt.frequency.value = freq;
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    src.connect(filt).connect(g).connect(this.out);
    src.start(at, Math.random() * 0.5);
    src.stop(at + dur + 0.01);
  }

  // --- 8-bit voices, for the giant crab's boss music (crabTune.ts) ---

  private pulses = new Map<number, PeriodicWave>();
  private chipBus: AudioNode | null = null;

  /** The chip voices play through a limiter, so the boss music can be loud without its peaks distorting. */
  private chipOut(): AudioNode {
    if (!this.chipBus) {
      const limit = this.ctx.createDynamicsCompressor();
      limit.threshold.value = -10;
      limit.knee.value = 4;
      limit.ratio.value = 12;
      limit.attack.value = 0.003;
      limit.release.value = 0.15;
      // the limiter brings up the quiet parts too: this sets how loud it all is next to the marches
      const level = this.ctx.createGain();
      level.gain.value = CHIP_LEVEL;
      limit.connect(level).connect(this.out);
      this.chipBus = limit;
    }
    return this.chipBus;
  }

  /** A pulse wave of the given duty, like an old game console's square channels. */
  private pulse(duty: number): PeriodicWave {
    let w = this.pulses.get(duty);
    if (!w) {
      const n = 48;
      const real = new Float32Array(n);
      const imag = new Float32Array(n);
      for (let k = 1; k < n; k++) {
        real[k] = Math.sin(2 * Math.PI * k * duty) / (k * Math.PI);
        imag[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (k * Math.PI);
      }
      w = this.ctx.createPeriodicWave(real, imag);
      this.pulses.set(duty, w);
    }
    return w;
  }

  /** One chip note: a pulse wave of `duty` (0.125, 0.25 or 0.5), or 'triangle' for the bass. Hard edges, no swell. */
  chip(midi: number, at: number, dur: number, vol: number, duty: number | 'triangle') {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    if (duty === 'triangle') osc.type = 'triangle';
    else osc.setPeriodicWave(this.pulse(duty));
    osc.frequency.value = midiHz(midi);
    const g = ctx.createGain();
    const end = at + dur;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.004);
    g.gain.setValueAtTime(vol, Math.max(at + 0.005, end - 0.02));
    g.gain.linearRampToValueAtTime(0, end);
    osc.connect(g).connect(this.chipOut());
    osc.start(at);
    osc.stop(end + 0.01);
  }

  /** Chip drums: a kick that drops in pitch, a snare of noise with a snap, or a short hiss of a hi-hat. */
  chipDrum(kind: 'kick' | 'snare' | 'hat', at: number, vol: number) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.connect(this.chipOut());
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, at);
      osc.frequency.exponentialRampToValueAtTime(40, at + 0.12);
      g.gain.setValueAtTime(vol, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
      osc.connect(g);
      osc.start(at);
      osc.stop(at + 0.17);
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = kind === 'hat' ? 7000 : 1200;
    const len = kind === 'hat' ? 0.04 : 0.14;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + len);
    src.connect(hp).connect(g);
    src.start(at, Math.random() * 0.5);
    src.stop(at + len + 0.01);
  }

  private makeNoise(): AudioBuffer {
    const ctx = this.ctx;
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  /** The echo of a hall: noise that dies away and gets darker. */
  private makeHall(seconds: number): AudioBuffer {
    const ctx = this.ctx;
    const n = Math.round(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let low = 0;
      for (let i = 0; i < n; i++) {
        const x = i / n;
        low += (Math.random() * 2 - 1 - low) * (0.7 - 0.6 * x);
        d[i] = low * Math.pow(1 - x, 3.2);
      }
    }
    return buf;
  }
}
