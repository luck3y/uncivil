// Whose chin can be cut out of their portrait (cutoutMouth.ts), and where it is. While a giant crab is about, theirs flap when
// they speak: whoever isn't here talks with a still face. Every battle has some on both sides, if anyone there has a portrait.

/** The first and last column and row of a chin in the portrait, in its own pixels: [left, top, right, bottom]. The cut is just under the mouth, and a beard goes with it. */
export const CHINS: Record<string, [left: number, top: number, right: number, bottom: number]> = {
  alden: [25, 39, 36, 45],
  ames: [22, 40, 35, 46],
  anderson: [20, 41, 35, 48],
  aphill: [23, 43, 43, 56],
  aswilliams: [20, 37, 39, 51],
  banks: [24, 40, 35, 46],
  beauregard: [24, 38, 38, 44],
  bgrimes: [13, 36, 38, 49],
  birney: [21, 39, 36, 47],
  bjohnson: [20, 39, 40, 52],
  blunt: [15, 35, 38, 45],
  bragg: [22, 37, 38, 45],
  breckinridge: [26, 42, 36, 48],
  buchanan: [24, 40, 37, 47],
  burnside: [26, 41, 38, 47],
  cheatham: [29, 37, 38, 44],
  cjones: [20, 39, 38, 50],
  cleburne: [25, 42, 37, 49],
  clevans: [20, 33, 31, 39],
  colquitt: [20, 42, 41, 60],
  couch: [22, 41, 39, 48],
  crook: [20, 39, 40, 59],
  cshamilton: [20, 41, 40, 52],
  cswinder: [21, 35, 33, 48],
  curtis: [22, 43, 38, 51],
  custer: [25, 43, 38, 51],
  dhhill: [22, 40, 37, 49],
  dodge: [23, 40, 35, 49],
  early: [22, 42, 40, 54],
  ewell: [22, 43, 41, 54],
  farragut: [23, 39, 37, 46],
  fitzlee: [11, 42, 43, 61],
  gaillard: [23, 37, 36, 44],
  gcstrong: [22, 41, 33, 46],
  ghgordon: [15, 34, 35, 46],
  gordon: [25, 42, 34, 56],
  gpharrison: [22, 41, 35, 48],
  grant: [20, 37, 36, 43],
  hampton: [25, 40, 35, 47],
  hancock: [26, 37, 36, 45],
  hardee: [26, 38, 37, 49],
  hebert: [20, 40, 40, 53],
  heiman: [26, 41, 38, 50],
  herron: [22, 35, 30, 40],
  hindman: [20, 33, 34, 42],
  hoke: [19, 42, 38, 53],
  hood: [20, 37, 40, 54],
  hooker: [23, 37, 36, 41],
  howard: [20, 44, 39, 51],
  igwsteedman: [25, 41, 37, 51],
  jackson: [18, 38, 40, 52],
  jcdavis: [22, 43, 39, 53],
  jdjohnston: [20, 41, 38, 50],
  jkduncan: [23, 41, 38, 46],
  johnston: [25, 38, 39, 47],
  jrhawley: [24, 45, 38, 54],
  jrtucker: [19, 39, 39, 51],
  leonsmith: [22, 40, 35, 47],
  lewwallace: [21, 40, 37, 60],
  logan: [25, 43, 37, 49],
  longstreet: [20, 37, 39, 53],
  lyon: [22, 42, 39, 51],
  magruder: [26, 38, 37, 45],
  mcclellan: [22, 41, 40, 50],
  mcclernand: [20, 42, 38, 54],
  mccook: [23, 39, 39, 48],
  mcculloch: [20, 40, 38, 50],
  mcdowell: [24, 35, 36, 45],
  mclaws: [16, 40, 43, 57],
  mcpherson: [16, 43, 35, 53],
  meade: [25, 38, 36, 47],
  pemberton: [20, 40, 39, 52],
  pickett: [25, 41, 39, 48],
  pope: [19, 40, 42, 57],
  porter: [21, 40, 40, 52],
  potter: [19, 39, 38, 50],
  price: [22, 36, 39, 46],
  relee: [21, 36, 38, 44],
  renshaw: [25, 39, 35, 46],
  ricketts: [18, 39, 40, 55],
  rosecrans: [21, 41, 38, 50],
  rsripley: [28, 42, 38, 48],
  schofield: [16, 41, 41, 57],
  scurry: [23, 38, 38, 54],
  sdlee: [20, 39, 38, 48],
  seymour: [25, 44, 36, 51],
  shelby: [22, 36, 38, 50],
  sheridan: [22, 38, 36, 43],
  sherman: [20, 37, 36, 44],
  sigel: [22, 41, 34, 49],
  slocum: [23, 38, 35, 48],
  snbenjamin: [20, 40, 30, 49],
  stahel: [21, 38, 33, 45],
  stanley: [19, 44, 40, 58],
  stevenson: [20, 43, 40, 58],
  tappan: [22, 37, 33, 45],
  thomas: [22, 36, 37, 45],
  tilghman: [24, 45, 37, 52],
  vanbrunt: [22, 42, 38, 48],
  vandorn: [23, 40, 35, 46],
  walke: [23, 38, 37, 45],
  warley: [25, 45, 34, 54],
  weitzel: [24, 40, 36, 49],
  wfsmith: [24, 43, 40, 53],
  wharton: [20, 34, 38, 60],
  whiting: [24, 40, 37, 48],
  wlamb: [21, 34, 31, 40],
  woodt: [20, 41, 36, 48],
  wright: [19, 43, 39, 54],
};

/** Chamberlain sings, so his is cut pixel by pixel, from under his moustache: the first and the last pixel of each row from `top`. */
export const CHAMBERLAIN = { top: 42, rows: [[27, 32], [25, 32], [24, 33], [23, 33], [22, 33], [22, 32], [23, 32], [24, 31]] as [number, number][] };

export const hasChin = (id: string): boolean => id === 'chamberlain' || id in CHINS;

/** How long a syllable takes, and how long before the first. */
const SYLLABLE = 115;
const BREATH = 200;
/** A mumbled line is over after this many. */
const MUMBLED = 11;
const OPEN: Record<string, number> = { a: 1, o: 0.85, i: 0.7, e: 0.6, u: 0.45, y: 0.45 };

/** How far open the mouth is for a syllable, from 0 to 1. */
export const vowelOpen = (syllable: string): number => OPEN[syllable.toLowerCase().match(/[aeiou]|y/)?.[0] ?? 'e'];

/** How far open a mouth is so many milliseconds into a line. It goes on for as long as the line is being read aloud (`reading`), over and over if need be. */
export function talkingAt(text: string, ms: number, reading = false): number {
  const said = text.toLowerCase().match(/[aeiouy]+/g) ?? [];
  const n = Math.floor((ms - BREATH) / SYLLABLE);
  if (!said.length || n < 0 || (!reading && n >= Math.min(MUMBLED, said.length))) return 0;
  return (ms - BREATH) / SYLLABLE - n > 0.6 ? 0 : vowelOpen(said[n % said.length]);
}
