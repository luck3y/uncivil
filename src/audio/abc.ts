// A small ABC-notation reader: just enough for single-line fife and fiddle
// tunes (notes, accidentals, octaves, lengths, broken rhythm, ties, triplets,
// rests and simple repeats). Output is a flat list of notes in beats.
//
// ABC reference: https://abcnotation.com/wiki/abc:standard:v2.1

export interface Note {
  /** Start time in quarter-note beats from the start of the tune. */
  t: number;
  /** Length in quarter-note beats. */
  d: number;
  /** MIDI note number, or null for a rest. */
  midi: number | null;
}

export interface ParsedTune {
  notes: Note[];
  /** Total length in quarter-note beats. */
  length: number;
  /** Time signature, for the drums. */
  meter: { num: number; den: number };
  /** Length of the pickup (anacrusis) before the first full bar, in beats. */
  pickup: number;
  /** Key note as a pitch class (C = 0), and whether the key is minor. */
  tonic: number;
  minor: boolean;
}

const LETTER_SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];
// Number of sharps (+) or flats (-) for major keys; minor keys use their relative major.
const MAJOR_SIG: Record<string, number> = {
  C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, F: -1, Bb: -2, Eb: -3, Ab: -4,
};
const MINOR_TO_MAJOR: Record<string, string> = {
  Am: 'C', Em: 'G', Bm: 'D', 'F#m': 'A', Dm: 'F', Gm: 'Bb', Cm: 'Eb',
};

function keyAccidentals(key: string): Record<string, number> {
  const k = key.trim().replace(/\s.*$/, '');
  const major = MINOR_TO_MAJOR[k] ?? k.replace(/maj$/i, '');
  const n = MAJOR_SIG[major] ?? 0;
  const acc: Record<string, number> = {};
  if (n > 0) for (let i = 0; i < n; i++) acc[SHARP_ORDER[i]] = 1;
  if (n < 0) for (let i = 0; i < -n; i++) acc[FLAT_ORDER[i]] = -1;
  return acc;
}

function parseFraction(s: string, fallback: number): number {
  const m = /^(\d+)\/(\d+)$/.exec(s.trim());
  return m ? Number(m[1]) / Number(m[2]) : fallback;
}

/** Expand |: ... :| repeats (and the :: shorthand) into a straight sequence of bars. */
function expandRepeats(body: string): string {
  // Normalise repeat tokens
  const s = body.replace(/::/g, ':||:').replace(/\|\]/g, '|');
  const out: string[] = [];
  let sectionStart = 0; // index into out where the current repeatable section begins
  const tokens = s.split(/(\|:|:\||\|\||\|)/);
  for (const tok of tokens) {
    if (tok === '|:') {
      sectionStart = out.length;
    } else if (tok === ':|') {
      out.push(...out.slice(sectionStart));
      sectionStart = out.length;
    } else if (tok === '||' || tok === '|') {
      out.push('|');
    } else if (tok.trim()) {
      out.push(tok);
    }
  }
  return out.join('');
}

export function parseAbc(abc: string): ParsedTune {
  let unit = 1 / 8;
  let meter = { num: 4, den: 4 };
  let key = 'C';
  const bodyLines: string[] = [];
  for (const raw of abc.split('\n')) {
    const line = raw.replace(/%.*$/, '').trim();
    if (!line) continue;
    const field = /^([A-Za-z]):\s*(.*)$/.exec(line);
    if (field) {
      const [, f, v] = field;
      if (f === 'L') unit = parseFraction(v, 1 / 8);
      else if (f === 'M') {
        if (v === 'C') meter = { num: 4, den: 4 };
        else if (v === 'C|') meter = { num: 2, den: 2 };
        else {
          const m = /(\d+)\/(\d+)/.exec(v);
          if (m) meter = { num: Number(m[1]), den: Number(m[2]) };
        }
      } else if (f === 'K') key = v;
      continue;
    }
    bodyLines.push(line.replace(/\\$/, ''));
  }

  const sig = keyAccidentals(key);
  const body = expandRepeats(bodyLines.join(' '))
    .replace(/"[^"]*"/g, '') // chord symbols & annotations
    .replace(/\{[^}]*\}/g, '') // grace notes
    .replace(/![^!]*!/g, ''); // decorations like !trill!

  const notes: Note[] = [];
  const unitBeats = unit * 4; // in quarter notes
  let t = 0;
  let barAcc: Record<string, number> = {};
  let tuplet = 0; // notes left in a triplet, and how much shorter or longer they are
  let squeeze = 1;
  let pendingBroken = 1; // multiplier for the next note from > or <
  let tieNext = false;

  let i = 0;
  let pickup = -1; // time of the first barline
  while (i < body.length) {
    const ch = body[i];
    if (ch === '|') {
      if (pickup < 0) pickup = t;
      barAcc = {};
      i++;
      continue;
    }
    if (ch === '(' && /\d/.test(body[i + 1] ?? '')) {
      tuplet = Number(body[i + 1]);
      squeeze = tuplet === 3 ? 2 / 3 : tuplet === 2 ? 3 / 2 : (tuplet - 1) / tuplet;
      i += 2;
      continue;
    }
    if (ch === '-') {
      tieNext = true;
      i++;
      continue;
    }
    // accidental + note letter, or rest
    const m = /^(\^\^|\^|__|_|=)?([A-Ga-gz])([,']*)(\d*)(\/*)(\d*)([<>]*)/.exec(body.slice(i));
    if (!m) {
      i++; // ignore anything else: spaces, slurs, bowing marks (u, v), dots, etc.
      continue;
    }
    i += m[0].length;
    const [, acc, letter, octMarks, numS, slashes, denS, broken] = m;
    let len = numS ? Number(numS) : 1;
    if (slashes) {
      const den = denS ? Number(denS) : Math.pow(2, slashes.length);
      len /= den;
    }
    len *= pendingBroken;
    pendingBroken = 1;
    if (broken) {
      const n = broken.length;
      const factor = broken[0] === '>' ? 2 - Math.pow(0.5, n) : Math.pow(0.5, n);
      len *= factor;
      pendingBroken = broken[0] === '>' ? Math.pow(0.5, n) : 2 - Math.pow(0.5, n);
    }
    if (tuplet > 0) {
      len *= squeeze;
      tuplet--;
    }
    const d = len * unitBeats;

    let midi: number | null = null;
    if (letter !== 'z') {
      const upper = letter.toUpperCase();
      let octave = letter === upper ? 4 : 5;
      for (const c of octMarks) octave += c === "'" ? 1 : -1;
      let a: number;
      if (acc) {
        a = acc === '^' ? 1 : acc === '^^' ? 2 : acc === '_' ? -1 : acc === '__' ? -2 : 0;
        barAcc[upper + octave] = a;
      } else {
        a = barAcc[upper + octave] ?? sig[upper] ?? 0;
      }
      midi = 12 * (octave + 1) + LETTER_SEMITONE[upper] + a;
    }

    const prev = notes[notes.length - 1];
    if (tieNext && prev && prev.midi === midi) {
      prev.d += d;
    } else {
      notes.push({ t, d, midi });
    }
    tieNext = false;
    t += d;
  }
  const barBeats = (meter.num * 4) / meter.den;
  const pick = pickup > 0 && pickup < barBeats - 1e-6 ? pickup : 0;
  const k = /^([A-G])([b#]?)(m(?!aj))?/.exec(key.trim());
  const tonic = k ? (LETTER_SEMITONE[k[1]] + (k[2] === '#' ? 1 : k[2] === 'b' ? -1 : 0) + 12) % 12 : 0;
  return { notes: notes.filter((n) => n.midi !== null || n.d > 0), length: t, meter, pickup: pick, tonic, minor: !!k?.[3] };
}
