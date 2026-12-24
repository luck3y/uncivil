// Players on sampled instruments: single notes made with ElevenLabs, retuned to whatever the tune asks for.

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export type Instrument = 'fiddle' | 'flute' | 'fife' | 'bugle' | 'cello' | 'guitar' | 'banjo';
export type Drum = 'snare' | 'bass';

const DRUMS: Record<Drum, string[]> = { snare: ['snare-hit', 'snare-b', 'snare-c'], bass: ['bass-hit'] };

/**
 * One recorded note: its measured pitch as a MIDI number (the generator does not always play the note in the file's name), and where
 * in the file to start, past the slow beginning of a bow.
 */
export interface Sample {
  file: string;
  midi: number;
  from: number;
  /** Where the steady part ends, in seconds. */
  to: number;
}

interface Loaded extends Sample {
  buffer: AudioBuffer;
  level: number;
}

const FILES = import.meta.glob<string>('../assets/notes/*.mp3', { query: '?url', import: 'default', eager: true });

const NOTES: Record<Instrument, Sample[]> = {
  fiddle: [
    { file: 'fiddle-D4', midi: 61.88, from: 0.35, to: 2.6 },
    { file: 'fiddle-E5', midi: 64, from: 0.3, to: 2.1 },
    { file: 'fiddle-G4', midi: 67.02, from: 0.35, to: 2.3 },
    { file: 'fiddle-B4', midi: 71.05, from: 0.5, to: 2.4 },
    { file: 'fiddle-G5', midi: 79.09, from: 0.4, to: 2.5 },
  ],
  flute: [
    { file: 'flute-D5', midi: 74.05, from: 0.02, to: 2.7 },
    { file: 'flute-G4', midi: 79, from: 0.1, to: 2.8 },
  ],
  fife: [
    { file: 'fife-D5', midi: 74.02, from: 0.05, to: 2.7 },
    { file: 'fife-G5', midi: 79.09, from: 0.05, to: 2.8 },
    { file: 'fife-C6', midi: 84.06, from: 0.1, to: 2.8 },
    { file: 'fife-A5', midi: 93.07, from: 0.05, to: 2.8 },
  ],
  bugle: [
    { file: 'bugle-G4', midi: 67.1, from: 0.3, to: 4.2 },
    { file: 'bugle-C5', midi: 71.69, from: 0.3, to: 4.3 },
    { file: 'bugle-E5', midi: 76.2, from: 0.3, to: 4.6 },
    { file: 'bugle-G5', midi: 79.33, from: 0.1, to: 4.5 },
  ],
  cello: [
    { file: 'cello-D3', midi: 49.78, from: 0.4, to: 2.2 },
    { file: 'cello-G2', midi: 54.88, from: 0.4, to: 1.8 },
  ],
  guitar: [
    { file: 'guitar-G3', midi: 42.99, from: 0, to: 2 },
    { file: 'guitar-D3', midi: 50.01, from: 0, to: 2.4 },
    { file: 'guitar-B3', midi: 70.92, from: 0, to: 1.5 },
  ],
  banjo: [
    { file: 'banjo-B3', midi: 58.99, from: 0, to: 1.9 },
    { file: 'banjo-D4', midi: 61.9, from: 0, to: 1.9 },
    { file: 'banjo-A4', midi: 63.98, from: 0.01, to: 1.9 },
    { file: 'banjo-G4', midi: 66.95, from: 0, to: 1.9 },
  ],
};

export class Players {
  private notes = new Map<Instrument, Loaded[]>();
  private drums = new Map<Drum, { buffer: AudioBuffer; level: number }[]>();
  private bus!: GainNode;
  private room: ConvolverNode;

  constructor(
    private ctx: BaseAudioContext,
    private out: AudioNode,
    /** Has the notes already, for another context. */
    from?: Players,
  ) {
    if (from) [this.notes, this.drums] = [from.notes, from.drums];
    // a small wooden room
    const n = Math.round(ctx.sampleRate * 1.1);
    const room = ctx.createConvolver();
    const echo = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = echo.getChannelData(c);
      let low = 0;
      for (let i = 0; i < n; i++) {
        low += (Math.random() * 2 - 1 - low) * 0.35;
        d[i] = low * Math.pow(1 - i / n, 4);
      }
    }
    room.buffer = echo;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    room.connect(wet).connect(out);
    this.room = room;
    this.newBus();
  }

  private newBus() {
    this.bus = this.ctx.createGain();
    this.bus.connect(this.out);
    this.bus.connect(this.room);
  }

  /** Fade out everything sounding or already scheduled. What is played from now on is heard. */
  hush() {
    this.bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
    this.newBus();
  }

  /** Fetch every note. False if any is missing, and then the synthesized band plays instead. */
  async load(): Promise<boolean> {
    try {
      await Promise.all((Object.keys(NOTES) as Instrument[]).flatMap((who) => NOTES[who].map((s) => this.add(who, s))));
      await Promise.all((Object.keys(DRUMS) as Drum[]).flatMap((which) => DRUMS[which].map((file) => this.addDrum(which, file))));
      return true;
    } catch {
      return false;
    }
  }

  private async add(who: Instrument, s: Sample) {
    const buffer = await this.fetch(s.file);
    const d = buffer.getChannelData(0);
    const a = Math.floor(s.from * buffer.sampleRate);
    const b = Math.min(d.length, Math.floor((who === 'guitar' || who === 'banjo' ? s.from + 0.5 : s.to) * buffer.sampleRate));
    let sum = 0;
    for (let i = a; i < b; i++) sum += d[i] * d[i];
    this.notes.set(who, [...(this.notes.get(who) ?? []), { ...s, buffer, level: 0.2 / Math.sqrt(sum / (b - a)) }]);
  }

  private async fetch(file: string): Promise<AudioBuffer> {
    return this.ctx.decodeAudioData(await (await fetch(FILES[`../assets/notes/${file}.mp3`])).arrayBuffer());
  }

  private async addDrum(which: Drum, file: string) {
    const buffer = await this.fetch(file);
    const d = buffer.getChannelData(0);
    const n = Math.floor(buffer.sampleRate * 0.06); // a stroke is as loud as its start
    let sum = 0;
    for (let i = 0; i < n; i++) sum += d[i] * d[i];
    this.drums.set(which, [...(this.drums.get(which) ?? []), { buffer, level: 0.2 / Math.sqrt(sum / n) }]);
  }

  /** One stroke, 0 to 1 hard. Soft strokes are duller too, and no two are quite alike. */
  strike(which: Drum, at: number, hard: number, pan = 0) {
    const all = this.drums.get(which);
    if (!all) return;
    const s = all[Math.floor(Math.random() * all.length)];
    const src = this.ctx.createBufferSource();
    src.buffer = s.buffer;
    src.playbackRate.value = (which === 'snare' ? 0.92 : 0.85) + Math.random() * 0.05;
    const tone = this.ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = which === 'snare' ? 2200 + 7000 * hard : 900;
    const g = this.ctx.createGain();
    g.gain.value = hard * s.level;
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    src.connect(tone).connect(g).connect(p).connect(this.bus);
    src.start(at);
  }

  private nearest(who: Instrument, midi: number): Loaded | null {
    const all = this.notes.get(who) ?? [];
    // a note played slower sounds fuller, one played faster sounds small: lean toward the sample above
    return all.length ? all.reduce((x, y) => (dist(y.midi, midi) < dist(x.midi, midi) ? y : x)) : null;
  }

  /** A plucked string, left to ring. */
  pluck(midi: number, at: number, dur: number, vol: number, pan = 0, who: 'guitar' | 'banjo' = 'guitar'): void {
    const s = this.nearest(who, midi);
    if (!s) return;
    const { src, g } = this.voice(s, midi, pan);
    const v = vol * s.level;
    g.gain.setValueAtTime(v, at);
    g.gain.setValueAtTime(v, at + dur);
    g.gain.setTargetAtTime(0, at + dur, 0.12);
    src.start(at, s.from);
    src.stop(at + dur + 0.7);
  }

  /** A bowed or blown note. One longer than the sample is played as two bows that overlap. */
  hold(who: Instrument, midi: number, at: number, dur: number, vol: number, pan = 0): void {
    const s = this.nearest(who, midi);
    if (!s) return;
    const rate = midiHz(midi) / midiHz(s.midi);
    const most = (s.to - s.from) / rate - 0.15;
    if (dur > most) {
      const half = Math.max(dur / 2, dur - most);
      this.hold(who, midi, at, dur - half + 0.06, vol, pan);
      return this.hold(who, midi, at + dur - half, half, vol * 0.95, pan);
    }
    const { src, g } = this.voice(s, midi, pan);
    const v = vol * s.level;
    const attack = Math.min(who === 'fife' || who === 'bugle' ? 0.02 : who === 'flute' ? 0.05 : who === 'cello' ? 0.14 : 0.07, dur * 0.4);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(v * 0.85, at + attack);
    g.gain.linearRampToValueAtTime(v, at + Math.max(attack + 0.01, dur * 0.45));
    g.gain.linearRampToValueAtTime(v * 0.75, at + dur);
    g.gain.linearRampToValueAtTime(0, at + dur + (who === 'fife' ? 0.05 : 0.12));
    if (dur > 0.45 && who !== 'cello') {
      // vibrato, once the note has settled
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 5 + Math.random() * 0.6;
      const depth = this.ctx.createGain();
      depth.gain.setValueAtTime(0, at + 0.2);
      depth.gain.linearRampToValueAtTime(who === 'fiddle' ? 13 : who === 'flute' ? 8 : 5, at + dur);
      lfo.connect(depth).connect(src.detune);
      lfo.start(at);
      lfo.stop(at + dur + 0.13);
    }
    src.start(at, s.from);
    src.stop(at + dur + 0.13);
  }

  private voice(s: Loaded, midi: number, pan: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = s.buffer;
    src.playbackRate.value = midiHz(midi) / midiHz(s.midi);
    const g = this.ctx.createGain();
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    src.connect(g).connect(p).connect(this.bus);
    return { src, g };
  }
}

const dist = (sample: number, midi: number) => (sample >= midi ? sample - midi : (midi - sample) * 1.3);
