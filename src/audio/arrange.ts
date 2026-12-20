// Turns a single melody line into a performance: the lone voice plays the first
// bars by itself, then a string section takes the same melody over and opens it
// out, with chords worked out from the melody.

import { parseAbc, type ParsedTune } from './abc';
import type { Band } from './band';
import type { TuneDef } from './tunes';

export interface Cue {
  /** Seconds from the start of the tune. */
  at: number;
  play: (band: Band, at: number) => void;
}

export interface Performance {
  def: TuneDef;
  cues: Cue[];
  /** Seconds. */
  length: number;
  /** When the strings come in, in seconds. */
  opensAt: number;
}

export interface Chord {
  t: number;
  d: number;
  /** Pitch classes, root first. */
  tones: number[];
}

const pc = (m: number) => ((m % 12) + 12) % 12;
const MAJOR = [0, 4, 7];
const MINOR = [0, 3, 7];

/** Chords of the key: steps above the key note, shape, and how much we like it. */
const IN_MAJOR: [number, number[], number][] = [[0, MAJOR, 0.45], [5, MAJOR, 0.3], [7, MAJOR, 0.35], [9, MINOR, 0.2], [2, MINOR, 0.1]];
const IN_MINOR: [number, number[], number][] = [[0, MINOR, 0.45], [10, MAJOR, 0.3], [8, MAJOR, 0.25], [3, MAJOR, 0.2], [5, MINOR, 0.15], [7, MAJOR, 0.1]];

/** One chord for every two or three beats, chosen to fit the melody and to lead well into each other. */
export function harmonize(m: ParsedTune): Chord[] {
  const span = m.meter.den === 8 ? 3 : 2;
  const choices = m.minor ? IN_MINOR : IN_MAJOR;
  const spans: { t: number; d: number; fit: number[] }[] = [];
  for (let t = m.pickup; t < m.length - 1e-6; t += span) {
    const d = Math.min(span, m.length - t);
    const fit = choices.map(([step, shape, liking]) => {
      const tones = shape.map((s) => pc(m.tonic + step + s));
      let score = liking;
      for (const n of m.notes) {
        const shared = Math.min(n.t + n.d, t + d) - Math.max(n.t, t);
        if (n.midi === null || shared <= 1e-6) continue;
        const good = tones.includes(pc(n.midi));
        score += (shared / d) * (good ? 1 : -1.2);
        if (n.t <= t + 1e-6) score += good ? 0.4 : -0.4; // the note on the beat counts most
      }
      return score;
    });
    spans.push({ t, d, fit });
  }
  const home = 0;
  const fifth = choices.findIndex(([s]) => s === 7);
  spans[0].fit[home] += 0.4;
  spans[spans.length - 1].fit[home] += 4;
  // best path through the chords
  const best: number[][] = [spans[0].fit];
  const back: number[][] = [];
  for (let i = 1; i < spans.length; i++) {
    back.push([]);
    best.push(
      spans[i].fit.map((fit, c) => {
        const from = best[i - 1].map((b, p) => b + (p === fifth && c === home ? 0.25 : p === c ? -0.12 : 0));
        const p = from.indexOf(Math.max(...from));
        back[i - 1][c] = p;
        return from[p] + fit;
      }),
    );
  }
  const last = best[best.length - 1];
  const path = [last.indexOf(Math.max(...last))];
  for (let i = back.length - 1; i >= 0; i--) path.unshift(back[i][path[0]]);
  return spans.map((s, i) => {
    const [step, shape] = choices[path[i]];
    return { t: s.t, d: s.d, tones: shape.map((x) => pc(m.tonic + step + x)) };
  });
}

/** The two middle notes of a chord, under the melody and close to where the players already are. */
function middleVoices(chord: Chord, under: number, before: number[]): number[] {
  const top = Math.max(57, Math.min(67, under - 2));
  const notes: number[] = [];
  for (let n = 50; n <= top; n++) if (chord.tones.includes(pc(n))) notes.push(n);
  let pick = notes.slice(-2);
  let least = Infinity;
  for (const a of notes)
    for (const b of notes) {
      if (b <= a || pc(a) === pc(b)) continue;
      const third = chord.tones[1];
      const cost = Math.abs(a - before[0]) + Math.abs(b - before[1]) + (pc(a) === third || pc(b) === third ? 0 : 5);
      if (cost < least) [least, pick] = [cost, [a, b]];
    }
  return pick;
}

const cache = new Map<string, Performance>();

export function arrange(def: TuneDef): Performance {
  const known = cache.get(def.id);
  if (known) return known;
  const m = parseAbc(def.abc);
  const second = def.harmony ? parseAbc(def.harmony) : null;
  const spb = 60 / def.bpm; // seconds per quarter-note beat
  const bar = (m.meter.num * 4) / m.meter.den;
  const compound = m.meter.den === 8;
  const fife = def.style === 'fife';
  const opens = m.pickup + bar * (m.meter.den === 4 && m.meter.num === 4 ? 2 : 3);

  // The last two bars slow down.
  const slowFrom = m.length - 2 * bar;
  const when = (beat: number) => (beat + 0.25 * Math.max(0, beat - slowFrom) ** 2 / (2 * bar)) * spb;
  const lasting = (n: { t: number; d: number }) => when(n.t + n.d) - when(n.t);

  // Loudness: it grows for three quarters of the tune, and every four bars breathe.
  const feeling = (beat: number) => {
    const x = (beat - opens) / (m.length - opens);
    const breath = ((beat - m.pickup) / (4 * bar)) % 1;
    return (x < 0.75 ? 0.6 + 0.4 * (x / 0.75) : 1 - 0.3 * ((x - 0.75) / 0.25)) * (0.86 + 0.14 * Math.sin(Math.PI * breath));
  };

  const cues: Cue[] = [];
  const cue = (beat: number, play: Cue['play']) => cues.push({ at: when(beat), play });

  // The lone voice. Once the strings are in, it only colors them from far away.
  for (const n of m.notes) {
    if (n.midi === null) continue;
    const midi = n.midi;
    const d = lasting(n);
    const level = n.t < opens ? 1 : n.t < opens + bar ? 0.5 : 0.22;
    cue(n.t, (b, at) => (fife ? b.fife(midi + 12, at, d, 0.16 * level) : b.flute(midi, at, d, 0.2 * level)));
  }

  // Violins: the melody, from one bow to the next.
  const halfway = (opens + m.length) / 2;
  let before: number | undefined;
  for (const n of m.notes) {
    if (n.midi === null || n.t < opens - 1e-6) {
      before = undefined;
      continue;
    }
    const midi = n.midi;
    const d = lasting(n);
    const vol = 0.1 * feeling(n.t);
    const leap = before === undefined ? 0 : Math.abs(midi - before);
    const from = d > 0.4 && leap > 1 && leap < 10 ? before : undefined; // slide into the long notes
    cue(n.t, (b, at) => b.bow(midi, at, d, vol, { pan: -0.35, players: 4, bright: 5.5, from }));
    if (n.t >= halfway) cue(n.t, (b, at) => b.bow(midi + 12, at, d, vol * 0.32, { pan: -0.55, players: 3, bright: 3, from: from && from + 12 }));
    before = midi;
  }
  for (const n of second?.notes ?? []) {
    if (n.midi === null || n.t < opens - 1e-6) continue;
    const midi = n.midi;
    cue(n.t, (b, at) => b.bow(midi, at, lasting(n), 0.055 * feeling(n.t), { pan: 0.1, players: 3, bright: 4 }));
  }

  // Violas, cellos and basses: the chords. A chord that stays is one long bow of up to two spans.
  const chords = harmonize(m);
  let middle = [55, 59];
  for (let i = 0; i < chords.length; i++) {
    const c = { ...chords[i] };
    if (c.t < opens - 1e-6) continue;
    if (chords[i + 1]?.tones[0] === c.tones[0]) c.d += chords[++i].d;
    const over = m.notes.filter((n) => n.midi !== null && n.t < c.t + c.d - 1e-6 && n.t + n.d > c.t + 1e-6).map((n) => n.midi!);
    middle = middleVoices(c, Math.min(80, ...over), middle);
    let root = 36 + pc(c.tones[0]);
    if (root < 40) root += 12; // C, C sharp, D and E flat go up into the cellos' good range
    const d = lasting(c);
    const vol = feeling(c.t + c.d / 2);
    const [low, high] = middle;
    cue(c.t, (b, at) => {
      b.bow(high, at, d, 0.05 * vol, { pan: 0.15, players: 3, bright: 3.5 });
      b.bow(low, at, d, 0.055 * vol, { pan: 0.3, players: 3, bright: 3.5 });
      b.bow(root, at, d, 0.085 * vol, { pan: 0.45, players: 2, bright: 5 });
      if (c.t >= halfway) b.bow(root + 12, at, d, 0.04 * vol, { pan: 0.4, players: 2, bright: 4 });
    });
  }

  // Under the lone flute a hum, as before. Drums only with the strings, and far off.
  const steps = Math.round(bar * 2); // eighth notes
  for (let s = 0; ; s++) {
    const t = m.pickup + s / 2;
    if (t >= m.length - 1e-6) break;
    if (fife && t >= opens - 1e-6) cue(t, (b, at) => b.drumStep(s % steps, steps, compound, at, spb, 0.32 * feeling(t)));
    if (!fife && t < opens - 1e-6 && s % steps === 0) {
      let hum = m.notes.find((n) => n.t >= t - 1e-6 && n.midi !== null)!.midi!;
      while (hum > 55) hum -= 12;
      cue(t, (b, at) => b.drone(hum, at, bar * spb));
    }
  }

  cues.sort((a, b) => a.at - b.at);
  const performance: Performance = { def, cues, length: when(m.length), opensAt: when(opens) };
  cache.set(def.id, performance);
  return performance;
}
