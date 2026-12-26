// Portraits for the dialog box: pixel art for the commanders in SHEETS, and
// cartoons drawn with Phaser Graphics for the others. Each officer is loosely based on how the real person looked
// in the 1860s: give a new character an entry in LOOKS to style them.
//
// Drawn on a 104 x 132 card centred on (0, 0). The face sits around (0, -10),
// and `w` below is always half the width of the head.

import { CRAB_FACE } from './crab';
import * as Phaser from 'phaser';
import type { Character } from '../engine/types';
import { SIDE_COLORS } from './theme';

interface Look {
  face?: 'oval' | 'round' | 'gaunt';
  hair: number;
  style?: 'short' | 'wavy' | 'receding' | 'bald';
  beard?: 'full' | 'long' | 'short' | 'goatee' | 'sideburns' | 'whiskers';
  moustache?: 'thick' | 'droop' | 'curled';
  hat?: 'kepi' | 'slouch' | 'plumed';
  brow?: 'stern' | 'calm' | 'worried';
  skin?: 'brown';
  glasses?: boolean;
  /** Forehead and cheek lines. */
  lined?: boolean;
}

const BLACK_HAIR = 0x2c2420;
const DARK = 0x46301f;
const BROWN = 0x6b4527;
const AUBURN = 0x9c4a22;
const GREY = 0x8d8880;
const WHITE = 0xd9d4c8;

const LOOKS: Record<string, Look> = {
  // Union
  mcdowell: { face: 'round', hair: DARK, style: 'short', beard: 'goatee', moustache: 'thick', brow: 'worried' },
  hunter: { hair: BLACK_HAIR, style: 'wavy', moustache: 'droop', brow: 'calm', lined: true },
  heintzelman: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'full', moustache: 'droop', brow: 'stern', lined: true },
  tyler: { hair: WHITE, style: 'wavy', beard: 'whiskers', brow: 'stern', lined: true },
  sherman: { face: 'gaunt', hair: AUBURN, style: 'short', beard: 'short', moustache: 'thick', brow: 'stern', lined: true },
  burnside: { face: 'round', hair: DARK, style: 'bald', beard: 'sideburns', moustache: 'thick', brow: 'calm' },
  griffin: { face: 'gaunt', hair: DARK, moustache: 'droop', hat: 'kepi', brow: 'stern' },
  barry: { hair: GREY, beard: 'short', moustache: 'thick', hat: 'kepi', brow: 'calm' },
  howard: { hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  anderson: { hair: GREY, style: 'wavy', brow: 'worried', lined: true },
  doubleday: { face: 'round', hair: DARK, style: 'wavy', moustache: 'thick', hat: 'kepi', brow: 'stern' },
  seymour: { hair: BROWN, style: 'receding', beard: 'goatee', moustache: 'droop', brow: 'calm' },
  jcdavis: { face: 'gaunt', hair: DARK, beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'stern' },
  grant: { hair: BROWN, style: 'short', beard: 'short', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  prentiss: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'whiskers', brow: 'stern' },
  hurlbut: { face: 'round', hair: DARK, style: 'wavy', moustache: 'thick', brow: 'worried' },
  whlwallace: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'short', moustache: 'thick', brow: 'calm' },
  lewwallace: { hair: BLACK_HAIR, style: 'wavy', beard: 'long', moustache: 'droop', brow: 'calm' },
  buell: { hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  peabody: { face: 'round', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'worried' },
  webster: { hair: GREY, beard: 'whiskers', hat: 'kepi', brow: 'calm', lined: true },
  mcclellan: { face: 'round', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', hat: 'kepi', brow: 'worried' },
  hooker: { hair: BROWN, style: 'wavy', beard: 'sideburns', brow: 'calm' },
  mansfield: { hair: WHITE, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm', lined: true },
  sumner: { face: 'gaunt', hair: WHITE, style: 'wavy', beard: 'full', moustache: 'droop', brow: 'stern', lined: true },
  meagher: { face: 'round', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'stern' },
  sickles: { face: 'round', hair: DARK, style: 'receding', beard: 'goatee', moustache: 'curled', hat: 'kepi', brow: 'stern' },
  couch: { face: 'gaunt', hair: BROWN, style: 'receding', beard: 'full', moustache: 'droop', brow: 'worried' },
  meade: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'stern', lined: true },
  schurz: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'curled', brow: 'worried', glasses: true },
  buford: { face: 'gaunt', hair: BROWN, style: 'short', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  reynolds: { face: 'gaunt', hair: DARK, style: 'short', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'calm' },
  hancock: { face: 'round', hair: BROWN, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  chamberlain: { face: 'gaunt', hair: BROWN, style: 'receding', moustache: 'droop', brow: 'calm' },
  rosecrans: { face: 'oval', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'worried' },
  garfield: { face: 'round', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'calm' },
  thomas: { face: 'round', hair: GREY, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern', lined: true },
  woodt: { face: 'oval', hair: DARK, style: 'short', beard: 'short', moustache: 'thick', hat: 'kepi', brow: 'stern' },
  wilder: { face: 'oval', hair: DARK, style: 'short', beard: 'goatee', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  granger: { face: 'gaunt', hair: BLACK_HAIR, style: 'wavy', beard: 'short', moustache: 'droop', brow: 'stern' },
  sheridan: { face: 'round', hair: BLACK_HAIR, style: 'short', beard: 'goatee', moustache: 'droop', hat: 'kepi', brow: 'stern' },
  custer: { face: 'gaunt', hair: AUBURN, style: 'wavy', moustache: 'droop', hat: 'slouch', brow: 'calm' },
  warren: { face: 'gaunt', hair: BLACK_HAIR, style: 'short', moustache: 'droop', brow: 'worried' },
  sedgwick: { face: 'round', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'calm' },
  getty: { face: 'gaunt', hair: GREY, style: 'receding', moustache: 'droop', brow: 'stern', lined: true },
  wadsworth: { face: 'gaunt', hair: WHITE, style: 'receding', beard: 'sideburns', brow: 'stern', lined: true },
  mcpherson: { hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  logan: { face: 'round', hair: BLACK_HAIR, style: 'wavy', moustache: 'droop', hat: 'slouch', brow: 'stern' },
  dodge: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'short', moustache: 'thick', hat: 'kepi', brow: 'stern' },
  leggett: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  wright: { face: 'round', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  emory: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'sideburns', moustache: 'thick', brow: 'stern', lined: true },
  hayes: { face: 'round', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'calm' },
  franklin: { face: 'round', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'worried' },
  pope: { face: 'round', hair: DARK, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'stern' },
  gibbon: { face: 'oval', hair: BROWN, style: 'short', moustache: 'droop', hat: 'slouch', brow: 'calm' },
  sigel: { face: 'gaunt', hair: BLACK_HAIR, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'worried' },
  kearny: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'goatee', moustache: 'curled', hat: 'kepi', brow: 'stern' },
  porter: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  hovey: { face: 'oval', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'stern' },
  mcclernand: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  lyon: { face: 'gaunt', hair: AUBURN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  sturgis: { face: 'round', hair: DARK, style: 'wavy', moustache: 'droop', beard: 'goatee', brow: 'calm' },
  totten: { face: 'oval', hair: DARK, style: 'short', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'stern' },
  cfsmith: { face: 'gaunt', hair: WHITE, style: 'receding', moustache: 'droop', brow: 'stern', lined: true },
  butterfield: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'droop', hat: 'kepi', brow: 'stern' },
  mccook: { face: 'round', hair: BROWN, style: 'wavy', brow: 'calm' },
  starkweather: { face: 'oval', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern' },
  hazen: { face: 'round', hair: BROWN, style: 'short', beard: 'goatee', moustache: 'droop', hat: 'kepi', brow: 'stern' },
  upton: { face: 'gaunt', hair: BROWN, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  wfsmith: { face: 'round', hair: BROWN, style: 'receding', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  schofield: { face: 'round', hair: BROWN, style: 'receding', beard: 'long', moustache: 'thick', brow: 'calm' },
  stanley: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'stern' },
  opdycke: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', hat: 'kepi', brow: 'stern' },
  cox: { face: 'gaunt', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  wilson: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'goatee', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  steedman: { face: 'round', hair: DARK, style: 'wavy', moustache: 'droop', hat: 'slouch', brow: 'stern' },
  ajsmith: { face: 'oval', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm', lined: true },
  mcarthur: { face: 'round', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'stern' },
  // Confederate
  sdlee: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  apstewart: { face: 'oval', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  rhanderson: { face: 'oval', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  hoke: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  beauregard: { hair: BLACK_HAIR, beard: 'goatee', moustache: 'curled', hat: 'kepi', brow: 'calm' },
  johnston: { hair: GREY, style: 'bald', beard: 'goatee', moustache: 'thick', brow: 'calm', lined: true },
  jackson: { hair: DARK, beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'stern' },
  bee: { hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'droop', brow: 'worried' },
  evans: { face: 'gaunt', hair: BLACK_HAIR, style: 'receding', beard: 'short', moustache: 'curled', brow: 'stern' },
  alexander: { hair: BROWN, style: 'short', beard: 'short', moustache: 'thick', brow: 'calm' },
  kirbysmith: { hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', glasses: true, brow: 'calm' },
  early: { face: 'gaunt', hair: GREY, beard: 'long', moustache: 'droop', hat: 'slouch', brow: 'stern', lined: true },
  hampton: { face: 'round', hair: DARK, style: 'wavy', beard: 'sideburns', moustache: 'thick', brow: 'stern' },
  asjohnston: { hair: GREY, style: 'receding', moustache: 'thick', brow: 'stern', lined: true },
  bragg: { face: 'gaunt', hair: GREY, style: 'wavy', beard: 'short', moustache: 'thick', brow: 'stern', lined: true },
  hardee: { hair: GREY, style: 'short', beard: 'goatee', moustache: 'droop', brow: 'calm', lined: true },
  polk: { face: 'round', hair: WHITE, style: 'receding', beard: 'sideburns', brow: 'calm', lined: true },
  breckinridge: { hair: DARK, style: 'wavy', moustache: 'droop', brow: 'calm' },
  ruggles: { face: 'gaunt', hair: WHITE, beard: 'long', moustache: 'thick', hat: 'kepi', brow: 'stern', lined: true },
  cleburne: { face: 'gaunt', hair: BROWN, beard: 'goatee', moustache: 'thick', hat: 'kepi', brow: 'calm' },
  forrest: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', hat: 'slouch', brow: 'stern' },
  relee: { hair: WHITE, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm', lined: true },
  longstreet: { face: 'round', hair: BROWN, style: 'receding', beard: 'long', moustache: 'thick', brow: 'stern' },
  hood: { face: 'gaunt', hair: AUBURN, style: 'wavy', beard: 'long', moustache: 'droop', brow: 'worried' },
  dhhill: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  rodes: { hair: BROWN, style: 'wavy', moustache: 'droop', brow: 'stern' },
  mclaws: { face: 'round', hair: BLACK_HAIR, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  ewell: { face: 'gaunt', hair: BROWN, style: 'bald', beard: 'full', moustache: 'droop', brow: 'worried' },
  pickett: { face: 'round', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'curled', brow: 'calm' },
  armistead: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm', lined: true },
  fitzlee: { face: 'round', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', hat: 'plumed', brow: 'calm' },
  gordon: { face: 'gaunt', hair: BLACK_HAIR, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  ramseur: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  gregg: { face: 'oval', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm', lined: true },
  pemberton: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'worried' },
  stevenson: { face: 'oval', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'worried', lined: true },
  bowen: { face: 'oval', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', hat: 'slouch', brow: 'stern' },
  loring: { face: 'round', hair: BLACK_HAIR, style: 'receding', beard: 'goatee', moustache: 'curled', brow: 'stern' },
  tilghman: { face: 'gaunt', hair: BLACK_HAIR, style: 'short', beard: 'goatee', moustache: 'droop', hat: 'kepi', brow: 'calm' },
  price: { face: 'round', hair: WHITE, style: 'wavy', beard: 'sideburns', brow: 'calm' },
  mcculloch: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'stern' },
  pearce: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  weightman: { face: 'gaunt', hair: BLACK_HAIR, style: 'wavy', beard: 'goatee', moustache: 'droop', brow: 'stern' },
  floyd: { face: 'round', hair: DARK, style: 'wavy', brow: 'worried' },
  pillow: { face: 'oval', hair: GREY, style: 'wavy', beard: 'whiskers', brow: 'stern' },
  buckner: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  cheatham: { face: 'round', hair: DARK, style: 'receding', moustache: 'droop', brow: 'stern' },
  wheeler: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  pegram: { face: 'oval', hair: DARK, style: 'short', brow: 'calm', glasses: true },
  toombs: { face: 'round', hair: DARK, style: 'wavy', beard: 'goatee', brow: 'stern', lined: true },
  aphill: { face: 'gaunt', hair: AUBURN, style: 'short', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'stern' },
  stuart: { hair: AUBURN, beard: 'long', moustache: 'curled', hat: 'plumed', brow: 'calm' },
  // Hampton Roads, for when portraits-10 cannot be loaded
  vanbrunt: { face: 'round', hair: WHITE, style: 'receding', beard: 'sideburns', hat: 'kepi', brow: 'worried', lined: true },
  gumorris: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  jbsmith: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'sideburns', moustache: 'thick', brow: 'calm' },
  worden: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'long', moustache: 'thick', brow: 'calm' },
  sdgreene: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'thick', brow: 'calm' },
  cjones: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  jrtucker: { face: 'round', hair: GREY, style: 'short', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'calm', lined: true },
  // New Orleans
  tbailey: { face: 'round', hair: GREY, style: 'receding', beard: 'sideburns', brow: 'calm', lined: true },
  csboggs: { face: 'oval', hair: GREY, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'stern', lined: true },
  hhbell: { face: 'gaunt', hair: GREY, style: 'short', beard: 'sideburns', brow: 'worried', lined: true },
  warley: { face: 'oval', hair: DARK, style: 'short', beard: 'goatee', moustache: 'droop', hat: 'kepi', brow: 'stern' },
  huger: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'sideburns', moustache: 'thick', brow: 'calm' },
  kennon: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'curled', brow: 'stern' },
  // Resaca
  bharrison: { face: 'round', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'calm' },
  bierce: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'stern' },
  // Petersburg
  hinks: { face: 'oval', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern' },
  hawise: { face: 'gaunt', hair: GREY, style: 'wavy', brow: 'stern' },
  kautz: { face: 'oval', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'calm' },
  dearing: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'calm' },
  // Third Winchester
  darussell: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern' },
  averell: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'calm' },
  // Westport
  shelby: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'long', moustache: 'thick', brow: 'stern' },
  marmaduke: { face: 'gaunt', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  blunt: { face: 'round', hair: BROWN, style: 'short', moustache: 'thick', beard: 'goatee', brow: 'stern' },
  jennison: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'stern' },
  fagan: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'calm' },
  // Prairie Grove
  hindman: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  herron: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'sideburns', moustache: 'thick', brow: 'calm' },
  // Second Fort Fisher
  ahterry: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  nmcurtis: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern' },
  gpennypacker: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'curled', brow: 'calm' },
  wlamb: { face: 'gaunt', hair: BROWN, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  // Jonesborough
  dgovan: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  jhlewis: { face: 'round', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  gpeste: { face: 'oval', hair: DARK, style: 'short', moustache: 'thick', brow: 'calm' },
  // Appomattox Court House
  bgrimes: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  rmackenzie: { face: 'oval', hair: BROWN, style: 'short', beard: 'sideburns', brow: 'stern' },
  eparker: { face: 'round', hair: BLACK_HAIR, style: 'short', beard: 'goatee', moustache: 'droop', brow: 'calm' },
  wmclean: { face: 'round', hair: DARK, style: 'short', beard: 'whiskers', brow: 'worried' },
  // First Winchester
  rtaylor: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  cswinder: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  crwheat: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'droop', brow: 'stern' },
  jwlatimer: { face: 'oval', hair: BROWN, style: 'short', brow: 'calm' },
  ghgordon: { face: 'oval', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern' },
  // Monocacy
  etyler: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  sewardjr: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'droop', brow: 'calm' },
  gedavis: { face: 'oval', hair: DARK, style: 'short', moustache: 'thick', brow: 'stern' },
  mccausland: { face: 'gaunt', hair: DARK, style: 'short', moustache: 'droop', brow: 'stern' },
  clevans: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  // New Market
  stahel: { face: 'oval', hair: DARK, style: 'short', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  thoburn: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  hadupont: { face: 'oval', hair: BROWN, style: 'short', moustache: 'droop', brow: 'calm' },
  wharton: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  gspatton: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  imboden: { face: 'oval', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  shipp: { face: 'oval', hair: BROWN, style: 'short', moustache: 'droop', brow: 'worried' },
  // Fort Sanders
  snbenjamin: { face: 'oval', hair: DARK, style: 'short', moustache: 'thick', brow: 'stern' },
  fwjudge: { face: 'oval', hair: BROWN, style: 'short', moustache: 'droop', hat: 'kepi', brow: 'calm' },
  bghumphreys: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  gbryan: { face: 'gaunt', hair: GREY, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  // Fort Wagner
  gillmore: { face: 'round', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  gcstrong: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'sideburns', moustache: 'thick', brow: 'stern' },
  hsputnam: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  rgshaw: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'droop', beard: 'goatee', brow: 'calm' },
  whcarney: { face: 'oval', hair: BLACK_HAIR, style: 'short', moustache: 'thick', brow: 'calm', skin: 'brown' },
  lhdouglass: { face: 'oval', hair: BLACK_HAIR, style: 'wavy', moustache: 'droop', hat: 'kepi', brow: 'stern', skin: 'brown' },
  gaillard: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  jhagood: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'droop', brow: 'stern' },
  // Glorieta Pass
  slough: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  tappan: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  chivington: { face: 'round', hair: DARK, style: 'receding', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  mchaves: { face: 'gaunt', hair: BLACK_HAIR, style: 'short', beard: 'goatee', moustache: 'droop', hat: 'slouch', brow: 'calm' },
  scurry: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  pyron: { face: 'gaunt', hair: BROWN, style: 'receding', beard: 'long', moustache: 'thick', brow: 'stern' },
  raguet: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'droop', brow: 'calm' },
  shropshire: { face: 'gaunt', hair: BROWN, style: 'wavy', beard: 'short', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  valle: { face: 'round', hair: GREY, style: 'receding', moustache: 'curled', brow: 'worried' },
  // Kennesaw Mountain
  harker: { face: 'oval', hair: DARK, style: 'wavy', beard: 'short', moustache: 'thick', brow: 'calm' },
  danmccook: { face: 'oval', hair: DARK, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern' },
  sgfrench: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern', lined: true },
  cockrell: { face: 'gaunt', hair: BROWN, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'calm' },
  maney: { face: 'oval', hair: DARK, style: 'receding', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  whmartin: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'thick', hat: 'kepi', brow: 'worried' },
  watkins: { face: 'round', hair: BROWN, style: 'wavy', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  // Vicksburg
  steele: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  jegriffith: { face: 'round', hair: BROWN, style: 'short', brow: 'calm' },
  jhforney: { face: 'oval', hair: DARK, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern' },
  martinsmith: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  waul: { face: 'round', hair: GREY, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern', lined: true },
  // Plum Point Bend
  stembel: { face: 'oval', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  kilty: { face: 'round', hair: GREY, style: 'receding', beard: 'sideburns', brow: 'stern', lined: true },
  // Fort Henry
  wdporter: { face: 'round', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  slphelps: { face: 'oval', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', brow: 'calm' },
  heiman: { face: 'oval', hair: DARK, style: 'receding', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  // Fort Sumter
  jgfoster: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  njhall: { face: 'gaunt', hair: BROWN, style: 'wavy', moustache: 'droop', brow: 'calm' },
  gvfox: { face: 'round', hair: DARK, style: 'bald', beard: 'full', moustache: 'thick', brow: 'calm' },
  rsripley: { face: 'round', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  pryor: { face: 'gaunt', hair: BLACK_HAIR, style: 'wavy', brow: 'stern' },
  wigfall: { face: 'round', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  // Bentonville
  carlin: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'goatee', moustache: 'droop', brow: 'stern' },
  jdmorgan: { face: 'gaunt', hair: DARK, style: 'short', beard: 'whiskers', brow: 'calm', lined: true },
  taliaferro: { face: 'oval', hair: DARK, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'calm' },
  // Sailor's Creek
  tomcuster: { face: 'gaunt', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'calm' },
  custislee: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  humphreys: { face: 'gaunt', hair: GREY, style: 'short', moustache: 'droop', brow: 'stern', lined: true },
  keifer: { face: 'round', hair: DARK, style: 'short', beard: 'full', moustache: 'thick', brow: 'calm' },
  // Malvern Hill
  hunt: { face: 'round', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  chilton: { face: 'oval', hair: GREY, style: 'receding', beard: 'whiskers', moustache: 'thick', brow: 'calm' },
  trimble: { face: 'gaunt', hair: DARK, style: 'wavy', moustache: 'droop', brow: 'stern' },
  // Chantilly
  hstevens: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'droop', brow: 'worried' },
  poe: { face: 'round', hair: DARK, style: 'short', beard: 'full', moustache: 'thick', brow: 'calm' },
  lawton: { face: 'oval', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  lobranch: { face: 'oval', hair: DARK, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'stern' },
  // Olustee
  jrhawley: { face: 'oval', hair: DARK, style: 'short', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  fribley: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'droop', brow: 'calm' },
  wbarton: { face: 'gaunt', hair: DARK, style: 'wavy', moustache: 'curled', brow: 'stern' },
  jmontgomery: { face: 'gaunt', hair: BLACK_HAIR, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  hallowell: { face: 'oval', hair: BROWN, style: 'short', beard: 'sideburns', moustache: 'thick', brow: 'calm' },
  swails: { face: 'oval', hair: BLACK_HAIR, style: 'short', moustache: 'thick', brow: 'stern', skin: 'brown' },
  finegan: { face: 'round', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'worried' },
  colquitt: { face: 'oval', hair: DARK, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'calm' },
  gpharrison: { face: 'oval', hair: BROWN, style: 'short', moustache: 'droop', brow: 'stern' },
  // Iuka
  sanborn: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  sears: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'stern' },
  whitfield: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'stern' },
  // Pea Ridge
  curtis: { face: 'oval', hair: GREY, style: 'receding', beard: 'sideburns', brow: 'calm' },
  osterhaus: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  asboth: { face: 'gaunt', hair: GREY, style: 'wavy', moustache: 'droop', brow: 'worried' },
  eacarr: { face: 'oval', hair: BLACK_HAIR, beard: 'full', moustache: 'thick', brow: 'stern' },
  hlittle: { face: 'oval', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  mcintosh: { face: 'gaunt', hair: DARK, style: 'wavy', moustache: 'droop', brow: 'stern' },
  apike: { face: 'round', hair: GREY, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'stern' },
  watie: { face: 'round', hair: GREY, style: 'wavy', brow: 'stern' },
  // Seven Pines
  lowe: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'curled', brow: 'calm' },
  naglee: { face: 'oval', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  pettigrew: { face: 'oval', hair: BLACK_HAIR, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  hatton: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', brow: 'calm' },
  mjenkins: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'droop', brow: 'stern' },
  // Corinth
  cshamilton: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  tadavies: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'sideburns', brow: 'worried', lined: true },
  mckean: { face: 'round', hair: GREY, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm', lined: true },
  hackleman: { face: 'oval', hair: DARK, style: 'short', beard: 'short', moustache: 'thick', brow: 'stern', lined: true },
  jwfuller: { face: 'oval', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  mower: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'goatee', moustache: 'droop', brow: 'stern' },
  hebert: { face: 'round', hair: DARK, style: 'receding', beard: 'full', moustache: 'thick', brow: 'worried' },
  megreen: { face: 'gaunt', hair: GREY, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'calm', lined: true },
  cabell: { face: 'round', hair: DARK, style: 'short', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  wprogers: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'droop', brow: 'stern' },
  mlovell: { face: 'oval', hair: DARK, style: 'receding', moustache: 'droop', brow: 'worried' },
  // Island No. 10
  jwbissell: { face: 'round', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'stern' },
  eapaine: { face: 'gaunt', hair: GREY, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern', lined: true },
  schamilton: { face: 'oval', hair: DARK, style: 'wavy', beard: 'sideburns', moustache: 'thick', brow: 'calm' },
  mackall: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'short', moustache: 'thick', brow: 'worried', lined: true },
  hollins: { face: 'round', hair: WHITE, style: 'receding', beard: 'sideburns', brow: 'stern', lined: true },
  lmwalker: { face: 'oval', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'stern' },
  gantt: { face: 'oval', hair: BLACK_HAIR, style: 'wavy', moustache: 'thick', brow: 'calm' },
  // Port Hudson
  dwight: { face: 'round', hair: DARK, style: 'wavy', moustache: 'thick', brow: 'stern' },
  cailloux: { face: 'oval', hair: BLACK_HAIR, style: 'short', beard: 'goatee', moustache: 'thick', hat: 'kepi', brow: 'calm', skin: 'brown' },
  grover: { face: 'oval', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'calm' },
  augur: { face: 'oval', hair: GREY, style: 'receding', beard: 'whiskers', moustache: 'thick', brow: 'calm', lined: true },
  twsherman: { face: 'gaunt', hair: GREY, style: 'short', beard: 'full', moustache: 'thick', brow: 'stern', lined: true },
  dow: { face: 'gaunt', hair: WHITE, style: 'wavy', beard: 'sideburns', brow: 'stern', lined: true },
  grierson: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'long', moustache: 'thick', hat: 'slouch', brow: 'worried' },
  igwsteedman: { face: 'oval', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  beall: { face: 'round', hair: BROWN, style: 'receding', beard: 'full', moustache: 'thick', brow: 'worried' },
  wrmiles: { face: 'round', hair: GREY, style: 'short', beard: 'short', moustache: 'droop', hat: 'slouch', brow: 'stern', lined: true },
  // The Crater
  pleasants: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern' },
  reese: { face: 'round', hair: BROWN, style: 'short', moustache: 'thick', hat: 'kepi', brow: 'calm' },
  ledlie: { face: 'round', hair: DARK, style: 'receding', moustache: 'droop', brow: 'worried', lined: true },
  ferrero: { face: 'gaunt', hair: BLACK_HAIR, style: 'short', beard: 'goatee', moustache: 'curled', brow: 'calm' },
  hgthomas: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'sideburns', moustache: 'thick', brow: 'calm' },
  dorsey: { face: 'oval', hair: BLACK_HAIR, style: 'short', beard: 'short', moustache: 'thick', hat: 'kepi', brow: 'stern', skin: 'brown' },
  selliott: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'worried' },
  weisiger: { face: 'round', hair: GREY, style: 'short', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'stern', lined: true },
  // Memphis
  chdavis: { face: 'round', hair: GREY, style: 'receding', beard: 'sideburns', moustache: 'thick', brow: 'calm', lined: true },
  awellet: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'long', moustache: 'thick', brow: 'stern' },
  jemontgomery: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'worried' },
  mjthompson: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'goatee', moustache: 'droop', hat: 'plumed', brow: 'stern' },
  // Brandy Station
  dmgregg: { face: 'gaunt', hair: DARK, style: 'receding', beard: 'long', moustache: 'thick', brow: 'calm' },
  duffie: { face: 'oval', hair: DARK, style: 'short', beard: 'goatee', moustache: 'curled', hat: 'kepi', brow: 'stern' },
  ames: { face: 'oval', hair: BROWN, style: 'wavy', moustache: 'thick', brow: 'calm' },
  kilpatrick: { face: 'gaunt', hair: BROWN, style: 'short', beard: 'sideburns', brow: 'stern' },
  wejones: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'long', moustache: 'thick', hat: 'slouch', brow: 'stern', lined: true },
  whflee: { face: 'round', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  hbmcclellan: { face: 'oval', hair: DARK, style: 'short', beard: 'short', moustache: 'thick', brow: 'worried' },
  // the surgeons, until they are on a sheet (art/pixellab/ambulance-prompts.md)
  letterman: { face: 'gaunt', hair: DARK, style: 'wavy', beard: 'goatee', moustache: 'droop', brow: 'calm' },
  hmcguire: { face: 'gaunt', hair: DARK, style: 'receding', moustache: 'droop', brow: 'calm' },
  // Galveston and Mobile Bay, and Myer in the tutorial, until portraits-9 is made (art/pixellab/portraits-9-prompts.md)
  myer: { face: 'gaunt', hair: DARK, style: 'short', beard: 'goatee', moustache: 'thick', brow: 'calm' },
  burrell: { face: 'round', hair: BROWN, style: 'short', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'worried' },
  renshaw: { face: 'gaunt', hair: GREY, style: 'wavy', beard: 'sideburns', hat: 'kepi', brow: 'stern' },
  wainwright: { face: 'oval', hair: DARK, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'calm' },
  edwardlea: { face: 'oval', hair: AUBURN, style: 'wavy', brow: 'calm' },
  craven: { face: 'oval', hair: GREY, style: 'wavy', beard: 'short', moustache: 'thick', brow: 'calm', lined: true },
  drayton: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'short', moustache: 'thick', brow: 'calm', lined: true },
  jouett: { face: 'round', hair: BROWN, style: 'wavy', beard: 'sideburns', moustache: 'thick', brow: 'stern' },
  alden: { face: 'oval', hair: GREY, style: 'short', beard: 'sideburns', hat: 'kepi', brow: 'worried', lined: true },
  collins: { face: 'round', hair: GREY, style: 'short', beard: 'whiskers', hat: 'kepi', brow: 'worried', lined: true },
  page: { face: 'gaunt', hair: WHITE, style: 'wavy', beard: 'full', moustache: 'thick', brow: 'stern', lined: true },
  leonsmith: { face: 'oval', hair: DARK, style: 'wavy', moustache: 'thick', hat: 'slouch', brow: 'calm' },
  albertlea: { face: 'gaunt', hair: GREY, style: 'receding', beard: 'short', moustache: 'thick', brow: 'worried', lined: true },
  buchanan: { face: 'gaunt', hair: WHITE, style: 'receding', brow: 'stern', lined: true },
  jdjohnston: { face: 'oval', hair: BROWN, style: 'wavy', beard: 'full', moustache: 'thick', hat: 'kepi', brow: 'calm' },
};
// Everyone's pixel art portraits, in the order of each sheet, four to a row. A commander who is new, or whose
// sheet does not load, is drawn from LOOKS.
/** `cell`: the size of the cells in a sheet of larger portraits, each already cut to the shape of the card. */
const SHEETS: { key: string; url: string; who: string[]; cell?: { w: number; h: number } }[] = [
  {
    key: 'portraits-1',
    url: new URL('../assets/portraits/portraits-1.png', import.meta.url).href,
    who: [
      'grant', 'sheridan', 'thomas', 'meade',
      'mcdowell', 'hooker', 'hancock', 'sherman',
      'relee', 'hood', 'bragg', 'longstreet',
      'cheatham', 'beauregard', 'jackson', 'hardee',
    ],
  },
  {
    key: 'portraits-2',
    url: new URL('../assets/portraits/portraits-2.png', import.meta.url).href,
    who: [
      'burnside', 'porter', 'rosecrans', 'anderson',
      'couch', 'mcclellan', 'pope', 'buell',
      'aphill', 'breckinridge', 'cleburne', 'gordon',
      'pickett', 'ewell', 'buckner', 'forrest',
    ],
  },
  {
    key: 'portraits-3',
    url: new URL('../assets/portraits/portraits-3.png', import.meta.url).href,
    who: [
      'howard', 'wright', 'warren', 'mcpherson',
      'logan', 'custer', 'mcclernand', 'garfield',
      'polk', 'early', 'pemberton', 'mcculloch',
      'johnston', 'pillow', 'price', 'stuart',
    ],
  },
  {
    key: 'portraits-4',
    url: new URL('../assets/portraits/portraits-4.png', import.meta.url).href,
    who: [
      'mccook', 'sickles', 'lewwallace', 'sigel',
      'lyon', 'sumner', 'meagher', 'chamberlain',
      'asjohnston', 'rhanderson', 'apstewart', 'fitzlee',
      'loring', 'sdlee', 'floyd', 'bowen',
    ],
  },
  {
    key: 'portraits-5',
    url: new URL('../assets/portraits/portraits-5.png', import.meta.url).href,
    who: [
      'buford', 'reynolds', 'sedgwick', 'kearny',
      'schofield', 'upton', 'heintzelman', 'doubleday',
      'dhhill', 'armistead', 'hampton', 'wheeler',
      'rodes', 'ramseur', 'alexander', 'evans',
    ],
  },
  {
    key: 'portraits-6',
    url: new URL('../assets/portraits/portraits-6.png', import.meta.url).href,
    who: [
      'ricketts', 'crittenden', 'birney', 'blair',
      'sykes', 'merritt', 'slocum', 'gilbert',
      'crook', 'barlow', 'torbert', 'willcox',
      'rousseau', 'richardson', 'reno', 'geary',
    ],
  },
  {
    key: 'portraits-7',
    url: new URL('../assets/portraits/portraits-7.png', import.meta.url).href,
    who: [
      'ayres', 'potter', 'berdan', 'vancleve',
      'mitchell', 'rotyler', 'tgstevenson', 'pleasonton',
      'kershaw', 'ejohnson', 'bjohnson', 'bate',
      'cwilcox', 'field', 'heth', 'whiting',
    ],
  },
  {
    key: 'portraits-8',
    url: new URL('../assets/portraits/portraits-8.png', import.meta.url).href,
    who: [
      'dmgregg', 'kilpatrick', 'duffie', 'ames',
      'banks', 'keyes', 'ord', 'farragut',
      'wejones', 'whflee', 'hbmcclellan', 'magruder',
      'vandorn', 'mahone', 'gardner', 'gwsmith',
    ],
  },
  // some are for battles that may come later: they wait on the People screen (WAITING in scenario/people.ts)
  {
    key: 'portraits-10',
    url: new URL('../assets/portraits/portraits-10.png', import.meta.url).href,
    who: [
      'vanbrunt', 'gumorris', 'jbsmith', 'worden',
      'sdgreene', 'cjones', 'jrtucker', 'foote',
      'ddporter', 'walke', 'ellet', 'weitzel',
      'csnavy', 'riverboat', 'jkduncan', 'ericsson',
    ],
  },
  {
    key: 'portraits-9',
    url: new URL('../assets/portraits/portraits-9.png', import.meta.url).href,
    who: [
      'myer', 'burrell', 'renshaw', 'wainwright',
      'edwardlea', 'craven', 'drayton', 'jouett',
      'alden', 'granger', 'collins', 'page',
      'leonsmith', 'albertlea', 'buchanan', 'jdjohnston',
    ],
  },
  {
    key: 'portraits-11',
    url: new URL('../assets/portraits/portraits-11.png', import.meta.url).href,
    who: [
      'griffin', 'getty', 'wilson', 'cfsmith',
      'gibbon', 'hayes', 'emory', 'schurz',
      'opdycke', 'steedman', 'franklin', 'hovey',
      'kirbysmith', 'bee', 'mclaws', 'toombs',
    ],
  },
  {
    key: 'portraits-12',
    url: new URL('../assets/portraits/portraits-12.png', import.meta.url).href,
    who: [
      'barry', 'sturgis', 'totten', 'butterfield',
      'cox', 'dodge', 'leggett', 'starkweather',
      'ajsmith', 'hazen', 'wfsmith', 'stanley',
      'hoke', 'stevenson', 'tilghman', 'gregg',
    ],
  },
  {
    key: 'portraits-13',
    url: new URL('../assets/portraits/portraits-13.png', import.meta.url).href,
    who: [
      'hunter', 'hurlbut', 'mansfield', 'mcarthur',
      'peabody', 'tyler', 'webster', 'whlwallace',
      'wilder', 'woodt', 'prentiss', 'wadsworth',
      'pearce', 'ruggles', 'weightman', 'pegram',
    ],
  },
  {
    key: 'portraits-14',
    url: new URL('../assets/portraits/portraits-14.png', import.meta.url).href,
    who: [
      'jcdavis', 'seymour',
    ],
  },
  {
    key: 'portraits-15',
    url: new URL('../assets/portraits/portraits-15.png', import.meta.url).href,
    cell: { w: 98, h: 126 },
    who: ['chdavis', 'awellet', 'jemontgomery', 'mjthompson'],
  },
  {
    key: 'portraits-16',
    url: new URL('../assets/portraits/portraits-16.png', import.meta.url).href,
    cell: { w: 62, h: 80 },
    who: [
      'pleasants', 'reese', 'ledlie', 'ferrero',
      'hgthomas', 'dorsey', 'selliott', 'weisiger',
    ],
  },
  {
    key: 'portraits-17',
    url: new URL('../assets/portraits/portraits-17.png', import.meta.url).href,
    who: [
      'tbailey', 'csboggs', 'hhbell', 'warley',
      'huger', 'kennon', 'dwight', 'cailloux',
      'grover', 'augur', 'twsherman', 'dow',
      'grierson', 'igwsteedman', 'beall', 'wrmiles',
    ],
  },
  // the last seven are for battles that may come later
  {
    key: 'portraits-18',
    url: new URL('../assets/portraits/portraits-18.png', import.meta.url).href,
    who: [
      'jwbissell', 'eapaine', 'schamilton', 'letterman',
      'mackall', 'hollins', 'lmwalker', 'gantt',
      'hmcguire', 'mccown', 'bhuger', 'dhmaury',
      'isstevens', 'casey', 'jmpalmer', 'oglesby',
    ],
  },
  // Corinth, with a real eagle
  {
    key: 'portraits-19',
    url: new URL('../assets/portraits/portraits-19.png', import.meta.url).href,
    who: [
      'oldabe', 'cshamilton', 'tadavies', 'mckean',
      'hackleman', 'jwfuller', 'mower', 'mmcrocker',
      'hebert', 'megreen', 'cabell', 'wprogers',
      'mlovell', 'villepigue', 'arust', 'nbbuford',
    ],
  },
  // Seven Pines and Pea Ridge
  {
    key: 'portraits-20',
    url: new URL('../assets/portraits/portraits-20.png', import.meta.url).href,
    who: [
      'lowe', 'naglee', 'curtis', 'osterhaus',
      'asboth', 'eacarr', 'vandever', 'pettigrew',
      'hatton', 'mjenkins', 'hlittle', 'mcintosh',
      'apike', 'watie', 'wyslack', 'greer',
    ],
  },
  // Iuka, Olustee and Chantilly
  {
    key: 'portraits-21',
    url: new URL('../assets/portraits/portraits-21.png', import.meta.url).href,
    who: [
      'sanborn', 'sears', 'jrhawley', 'fribley',
      'wbarton', 'jmontgomery', 'hallowell', 'swails',
      'hstevens', 'poe', 'whitfield', 'finegan',
      'colquitt', 'gpharrison', 'lawton', 'lobranch',
    ],
  },
  // Malvern Hill, Sailor's Creek and division commanders
  {
    key: 'portraits-22',
    url: new URL('../assets/portraits/portraits-22.png', import.meta.url).href,
    who: [
      'hunt', 'tomcuster', 'humphreys', 'keifer',
      'steinwehr', 'whfrench', 'rwjohnson', 'jcrobinson',
      'baird', 'swcrawford', 'devens', 'devin',
      'ehatch', 'chilton', 'trimble', 'custislee',
    ],
  },
  // more division commanders
  {
    key: 'portraits-23',
    url: new URL('../assets/portraits/portraits-23.png', import.meta.url).href,
    who: [
      'kimball', 'morell', 'negley', 'ruger',
      'mlsmith', 'wheaton', 'aswilliams', 'drjones',
      'pattonanderson', 'jcbrown', 'gist', 'johnpegram',
      'rosser', 'whtwalker', 'walthall', 'withers',
    ],
  },
  {
    key: 'portraits-24',
    url: new URL('../assets/portraits/portraits-24.png', import.meta.url).href,
    who: [
      'jgfoster', 'njhall', 'gvfox', 'carlin',
      'jdmorgan', 'rsripley', 'pryor', 'wigfall',
      'taliaferro', 'wdporter', 'slphelps', 'heiman',
    ],
  },
  {
    key: 'portraits-25',
    url: new URL('../assets/portraits/portraits-25.png', import.meta.url).href,
    who: [
      'stembel', 'kilty', 'steele', 'jegriffith',
      'jhforney', 'martinsmith', 'waul', 'harker',
      'danmccook', 'sgfrench', 'cockrell', 'maney',
      'whmartin', 'watkins', 'featherston', 'slough',
    ],
  },
  {
    key: 'portraits-26',
    url: new URL('../assets/portraits/portraits-26.png', import.meta.url).href,
    who: [
      'tappan', 'chivington', 'mchaves', 'scurry',
      'pyron', 'raguet', 'shropshire', 'valle',
      'gillmore', 'gcstrong', 'hsputnam', 'rgshaw',
      'whcarney', 'lhdouglass', 'gaillard', 'jhagood',
    ],
  },
  {
    key: 'portraits-27',
    url: new URL('../assets/portraits/portraits-27.png', import.meta.url).href,
    who: [
      'snbenjamin', 'fwjudge', 'bghumphreys', 'gbryan',
      'stahel', 'thoburn', 'hadupont', 'wharton',
      'gspatton', 'imboden', 'shipp', 'etyler',
      'sewardjr', 'gedavis', 'mccausland', 'clevans',
    ],
  },
  {
    key: 'portraits-28',
    url: new URL('../assets/portraits/portraits-28.png', import.meta.url).href,
    who: [
      'rtaylor', 'cswinder', 'crwheat', 'jwlatimer',
      'ghgordon', 'bgrimes', 'rmackenzie', 'eparker',
      'wmclean', 'dgovan', 'jhlewis', 'gpeste',
      'hinks', 'shelby', 'marmaduke', 'blunt',
    ],
  },
  {
    key: 'portraits-29',
    url: new URL('../assets/portraits/portraits-29.png', import.meta.url).href,
    who: [
      'hindman', 'herron', 'ahterry', 'wlamb',
      'nmcurtis', 'bharrison', 'darussell', 'jennison',
      'bierce', 'hawise', 'kautz', 'dearing',
      'averell', 'fagan', 'gpennypacker', 'jaharman',
    ],
  },
  {
    key: 'portraits-30',
    url: new URL('../assets/portraits/portraits-30.png', import.meta.url).href,
    who: [
      'jnewton', 'ahays', 'gsgreene', 'jccaldwell',
      'wdpender', 'emlaw', 'westarke', 'trobriand',
      'namiles', 'hgberry', 'gamccall', 'jlkemper',
      'ttmunford', 'bullnelson', 'bfbutler', 'thneill',
    ],
  },
  // these two are only on the People screen so far
  {
    key: 'portraits-politicians',
    url: new URL('../assets/portraits/portraits-politicians.png', import.meta.url).href,
    who: [
      'lincoln', 'seward', 'stanton', 'chase',
      'welles', 'ajohnson', 'stevens', 'douglass',
      'jeffdavis', 'stephens', 'benjamin', 'seddon',
      'mallory', 'memminger', 'reagan', 'vance',
    ],
  },
  {
    key: 'portraits-people',
    url: new URL('../assets/portraits/portraits-people.png', import.meta.url).href,
    who: [
      'u_private', 'u_sergeant', 'drummer', 'gunner',
      'c_private', 'veteran', 'boy', 'c_sergeant',
      'nurse', 'surgeon', 'chaplain', 'telegrapher',
      'reporter', 'farmer', 'freedwoman', 'freedman',
    ],
  },
  {
    // faces for the made-up people of random battles
    key: 'portraits-random',
    url: new URL('../assets/portraits/portraits-random.png', import.meta.url).href,
    who: [
      'rand_u1', 'rand_u2', 'rand_u3', 'rand_u4',
      'rand_c1', 'rand_c2', 'rand_c3', 'rand_c4',
      'rand_shopkeeper', 'rand_blacksmith', 'rand_oldfarmer', 'rand_freedman',
      'rand_mother', 'rand_widow', 'rand_young', 'rand_freedwoman',
    ],
  },
];
/** Portraits made ahead of their battles. The People screen leaves them out until scenario/people.ts has them; then they can go from here, in any order. */
const WAITING = new Set<string>([]);
/** Everyone with a generated portrait or a drawing of their own, except the spare faces for random battles and those in WAITING. The People screen shows them all. */
export const portraitIds = (): string[] => [...new Set([...SHEETS.filter((s) => s.key !== 'portraits-random').flatMap((s) => s.who), ...Object.keys(LOOKS)])].filter((id) => !WAITING.has(id));

/** Whether this person still has only a portrait drawn in code, and no generated one. */
export const isDrawn = (ch: Character): boolean => ch.face !== CRAB_FACE && !SHEETS.some((s) => s.who.includes(ch.face ?? ch.id));

/** Size of one portrait in a sheet, and the part of it that fills a card at twice its size. */
const CELL = 64;
export const CROP = { x: 9, y: 1, w: 49, h: 63 };

// The narrator speaks through the newspapers: small front pages, four to a row.
const PAPERS_KEY = 'newspapers';
const PAPERS_URL = new URL('../assets/portraits/newspapers.png', import.meta.url).href;
const PAPER_W = 66;
const PAPER_H = 48;
const PAPER = { officer: 0, skirmish: 2, horsemen: 4, flag: 5, infantry: 6, train: 7, ironclad: 8, gun: 9, camp: 10, general: 11, charge: 13, fort: 14, cavalry: 15 };
/** Front pages that suit each battle. They take turns. */
const FRONT_PAGES: Record<string, (keyof typeof PAPER)[]> = {
  'camp-1861': ['camp', 'infantry', 'general'],
  'fort-sumter-1861': ['general', 'infantry', 'charge'],
  'bull-run-1861': ['infantry', 'train', 'skirmish'],
  'wilsons-creek-1861': ['skirmish', 'horsemen', 'gun'],
  'fort-henry-1862': ['ironclad', 'fort', 'gun'],
  'fort-donelson-1862': ['ironclad', 'fort', 'camp'],
  'pea-ridge-1862': ['skirmish', 'camp', 'infantry'],
  'hampton-roads-1862': ['ironclad', 'gun', 'flag'],
  'glorieta-1862': ['skirmish', 'charge', 'horsemen'],
  'island-10-1862': ['ironclad', 'fort', 'gun'],
  'shiloh-1862': ['camp', 'charge', 'infantry'],
  'new-orleans-1862': ['fort', 'gun', 'ironclad'],
  'plum-point-1862': ['ironclad', 'gun', 'flag'],
  'winchester-1862': ['charge', 'camp', 'skirmish'],
  'seven-pines-1862': ['skirmish', 'train', 'infantry'],
  'memphis-1862': ['ironclad', 'fort', 'flag'],
  'gaines-mill-1862': ['charge', 'gun', 'infantry'],
  'malvern-hill-1862': ['gun', 'charge', 'infantry'],
  'second-bull-run-1862': ['train', 'infantry', 'charge'],
  'chantilly-1862': ['skirmish', 'horsemen', 'charge'],
  'antietam-1862': ['infantry', 'general', 'charge'],
  'iuka-1862': ['gun', 'skirmish', 'camp'],
  'corinth-1862': ['train', 'fort', 'charge'],
  'perryville-1862': ['skirmish', 'gun', 'officer'],
  'prairie-grove-1862': ['charge', 'gun', 'horsemen'],
  'fredericksburg-1862': ['charge', 'gun', 'infantry'],
  'stones-river-1862': ['gun', 'camp', 'charge'],
  'galveston-1863': ['ironclad', 'gun', 'charge'],
  'chancellorsville-1863': ['officer', 'infantry', 'cavalry'],
  'champion-hill-1863': ['charge', 'ironclad', 'general'],
  'vicksburg-1863': ['fort', 'charge', 'flag'],
  'port-hudson-1863': ['fort', 'charge', 'gun'],
  'brandy-station-1863': ['cavalry', 'horsemen', 'charge'],
  'gettysburg-1863': ['cavalry', 'gun', 'charge'],
  'williamsport-1863': ['camp', 'general', 'horsemen'],
  'fort-wagner-1863': ['fort', 'charge', 'flag'],
  'chickamauga-1863': ['train', 'skirmish', 'infantry'],
  'chattanooga-1863': ['general', 'train', 'charge'],
  'fort-sanders-1863': ['fort', 'charge', 'flag'],
  'olustee-1864': ['skirmish', 'train', 'infantry'],
  'wilderness-1864': ['general', 'skirmish', 'infantry'],
  'spotsylvania-1864': ['infantry', 'general', 'charge'],
  'new-market-1864': ['charge', 'gun', 'infantry'],
  'resaca-1864': ['gun', 'charge', 'train'],
  'cold-harbor-1864': ['cavalry', 'charge', 'gun'],
  'petersburg-1864': ['cavalry', 'charge', 'gun'],
  'kennesaw-1864': ['gun', 'charge', 'officer'],
  'monocacy-1864': ['train', 'charge', 'officer'],
  'atlanta-1864': ['train', 'infantry', 'gun'],
  'crater-1864': ['fort', 'charge', 'flag'],
  'mobile-bay-1864': ['ironclad', 'fort', 'gun'],
  'jonesborough-1864': ['train', 'charge', 'officer'],
  'third-winchester-1864': ['horsemen', 'charge', 'cavalry'],
  'cedar-creek-1864': ['camp', 'cavalry', 'horsemen'],
  'westport-1864': ['horsemen', 'cavalry', 'charge'],
  'franklin-1864': ['charge', 'infantry', 'gun'],
  'nashville-1864': ['fort', 'horsemen', 'charge'],
  'fort-fisher-1865': ['ironclad', 'charge', 'gun'],
  'bentonville-1865': ['general', 'charge', 'infantry'],
  'five-forks-1865': ['cavalry', 'infantry', 'general'],
  'sailors-creek-1865': ['cavalry', 'general', 'infantry'],
  'appomattox-1865': ['general', 'infantry', 'camp'],
};

/** The narrator's newspaper, centred on (x, y): a different one from turn to turn. Null if the pictures did not load. */
export function makeNewspaper(scene: Phaser.Scene, battleId: string, turn: number, x: number, y: number): Phaser.GameObjects.Container | null {
  if (!scene.textures.exists(PAPERS_KEY)) return null;
  const pages = FRONT_PAGES[battleId] ?? ['infantry'];
  const page = PAPER[pages[(turn - 1) % pages.length]];
  const key = `newspaper-${page}`;
  if (!scene.textures.exists(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = PAPER_W * 2;
    canvas.height = PAPER_H * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    const image = scene.textures.get(PAPERS_KEY).getSourceImage() as HTMLImageElement;
    ctx.drawImage(image, (page % 4) * PAPER_W, Math.floor(page / 4) * PAPER_H, PAPER_W, PAPER_H, 0, 0, canvas.width, canvas.height);
    scene.textures.addCanvas(key, canvas);
  }
  const shadow = scene.add.image(4, 5, key).setTint(0x000000).setAlpha(0.25);
  return scene.add.container(x, y, [shadow, scene.add.image(0, 0, key)]);
}

export function loadPortraits(scene: Phaser.Scene) {
  if (!scene.textures.exists(PAPERS_KEY)) scene.load.image(PAPERS_KEY, PAPERS_URL);
  for (const s of SHEETS) if (!scene.textures.exists(s.key)) scene.load.image(s.key, s.url);
}

/** The pixel art portrait of a commander, or null without one. */
function pixelPortrait(scene: Phaser.Scene, id: string): Phaser.GameObjects.Image | null {
  // the giant crab of Get crabby has a picture of its own, a whole 256x256 image
  if (id === CRAB_FACE) return scene.textures.exists(CRAB_FACE) ? scene.add.image(0, -2, CRAB_FACE).setScale(96 / 256) : null;
  const sheet = SHEETS.find((s) => s.who.includes(id));
  if (!sheet || !scene.textures.exists(sheet.key)) return null;
  const key = `portrait-${id}`;
  const cell = sheet.cell ?? { w: CELL, h: CELL };
  const crop = sheet.cell ? { x: 0, y: 0, ...sheet.cell } : CROP;
  // enlarged by whole pixels, to at least the size it is shown at, so that it stays sharp
  const zoom = Math.ceil((CROP.w * 2) / crop.w) * (sheet.cell ? 2 : 1);
  if (!scene.textures.exists(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = crop.w * zoom;
    canvas.height = crop.h * zoom;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    const i = sheet.who.indexOf(id);
    const image = scene.textures.get(sheet.key).getSourceImage() as HTMLImageElement;
    ctx.drawImage(image, (i % 4) * cell.w + crop.x, Math.floor(i / 4) * cell.h + crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
    scene.textures.addCanvas(key, canvas);
  }
  return scene.add.image(-CROP.w, -CROP.h, key).setOrigin(0).setDisplaySize(CROP.w * 2, CROP.h * 2);
}

const DEFAULT_LOOK: Look = { hair: BROWN, style: 'short', moustache: 'thick' };

const INK = 0x2b2419;
const SKIN = 0xeabf98;
const SKIN_SHADE = 0xcf9670;
/** A face's color, and its shaded side. */
const skinOf = (look: Look): [number, number] => (look.skin === 'brown' ? [0x8a5a3c, 0x6b432b] : [SKIN, SKIN_SHADE]);
const GOLD = 0xd9a520;
/** The frame round a portrait, as round every paper panel, and the thin line inside it. */
const [FRAME, FRAME_LINE] = [0x101c44, 0xfffdf0];
const BLACK = 0x1c1a18;

const COATS = {
  union: { coat: 0x2c4780, shade: 0x1d3160, collar: 0x1d3160 },
  confederate: { coat: 0x9c978b, shade: 0x77726a, collar: 0xd8c48a },
  neutral: { coat: 0x6e5238, shade: 0x523b27, collar: 0x523b27 },
};

type G = Phaser.GameObjects.Graphics;
type Pt = [number, number];

const vec = (p: Pt[]) => p.map(([x, y]) => new Phaser.Math.Vector2(x, y));
const mirror = (p: Pt[]): Pt[] => p.map(([x, y]): Pt => [-x, y]);
/** Right-hand half of an outline, listed from its top centre round to its bottom centre, made whole. */
const both = (p: Pt[]): Pt[] => [...p, ...mirror(p).reverse()];

/** Round off a closed outline: a curve through the midpoint of every edge. */
function smooth(p: Pt[]): Pt[] {
  const out: Pt[] = [];
  const steps = 6;
  p.forEach((c, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const b = p[(i + 1) % p.length];
    const s: Pt = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    const e: Pt = [(c[0] + b[0]) / 2, (c[1] + b[1]) / 2];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const at = (j: 0 | 1) => (1 - t) ** 2 * s[j] + 2 * t * (1 - t) * c[j] + t * t * e[j];
      out.push([at(0), at(1)]);
    }
  });
  return out;
}

/** A filled shape with an ink outline. */
function shape(g: G, p: Pt[], fill: number, opts: { sharp?: boolean; line?: number } = {}) {
  const v = vec(opts.sharp ? p : smooth(p));
  g.fillStyle(fill, 1).fillPoints(v, true);
  g.lineStyle(opts.line ?? 1.6, INK, 1).strokePoints(v, true, true);
}

function stroke(g: G, p: Pt[], color: number, width: number, alpha = 1) {
  g.lineStyle(width, color, alpha).strokePoints(vec(p), false);
}

const tint = (color: number, by: number) => {
  const c = Phaser.Display.Color.IntegerToColor(color);
  return (by > 0 ? c.lighten(by) : c.darken(-by)).color;
};

function drawUniform(g: G, ch: Character, look: Look) {
  const side = ch.side;
  const pal = COATS[side];
  shape(g, [[-49, 63], [-48, 48], [-42, 40], [-28, 34], [-11, 28], [11, 28], [28, 34], [42, 40], [48, 48], [49, 63]], pal.coat, { sharp: true });
  // sleeve folds and the line of the buttoned front
  for (const s of [-1, 1]) stroke(g, [[s * 33, 63], [s * 35, 52]], pal.shade, 2);
  const captain = /^(Capt|Maj|Lt)/.test(ch.title);
  const xs = captain ? [0] : [-10, 10];
  stroke(g, captain ? [[4, 32], [4, 63]] : [[14, 33], [15, 63]], pal.shade, 1.5);
  for (const x of xs) for (const y of [39, 48, 57]) g.fillStyle(INK, 1).fillCircle(x, y, 2.9).fillStyle(GOLD, 1).fillCircle(x, y, 2.1);
  // neck, shirt and standing collar
  shape(g, [[-9, 8], [9, 8], [10, 26], [-10, 26]], skinOf(look)[1], { sharp: true, line: 0.8 });
  shape(g, [[-11, 18], [0, 24], [11, 18], [12, 24], [-12, 24]], 0xf4eedc, { sharp: true, line: 0.8 });
  shape(g, [[-13, 21], [0, 28], [13, 21], [14, 32], [0, 37], [-14, 32]], pal.collar, { sharp: true });
  if (side === 'union') {
    // gold-edged shoulder straps
    for (const s of [-1, 1]) {
      const strap: Pt[] = [[s * 22, 33], [s * 39, 40], [s * 37, 45], [s * 20, 38]];
      g.fillStyle(BLACK, 1).fillPoints(vec(strap), true);
      g.lineStyle(1.8, GOLD, 1).strokePoints(vec(strap), true, true);
    }
  } else if (side === 'confederate') {
    // collar stars
    for (const s of [-1, 1]) g.fillStyle(0xa8740c, 1).fillCircle(s * 6, 30, 1.7).fillCircle(s * 10.5, 28, 1.7);
  }
}

function drawHair(g: G, w: number, look: Look) {
  const c = look.hair;
  if (look.hat || look.style === 'bald') {
    for (const s of [-1, 1]) {
      const p: Pt[] = [[w - 4, -27], [w + 4, -25], [w + 5, -14], [w + 3, -4], [w - 3, -8]];
      shape(g, s === 1 ? p : mirror(p), c);
    }
    if (!look.hat) stroke(g, [[-7, -33], [-1, -35], [5, -34]], 0xffffff, 1.8, 0.45); // shine
    return;
  }
  if (look.style === 'receding') {
    shape(g, both([[0, -42], [w * 0.8, -41], [w + 5, -28], [w + 4, -4], [w - 3, -8], [w - 4, -27], [w * 0.55, -34], [0, -32]]), c);
  } else if (look.style === 'wavy') {
    // swept over from a side parting, full over the ears
    shape(g, [[-9, -44], [6, -47], [w + 3, -40], [w + 8, -22], [w + 8, -2], [w + 1, 2], [w - 3, -14], [w - 5, -25], [4, -26], [-8, -34], [-w + 4, -25], [-w + 3, -14], [-w - 1, 2], [-w - 8, -2], [-w - 8, -22], [-w - 2, -40]], c);
  } else {
    shape(g, [[-6, -42], [8, -45], [w + 2, -37], [w + 4, -22], [w + 3, -5], [w - 3, -10], [w - 4, -24], [5, -28], [-7, -33], [-w + 3, -25], [-w + 3, -10], [-w - 3, -5], [-w - 4, -22], [-w - 2, -37]], c);
  }
  const hi = tint(c, 18);
  if (look.style !== 'receding') stroke(g, [[-5, -38], [3, -40], [w - 3, -36], [w, -29]], hi, 1.6);
}

function drawBeard(g: G, w: number, look: Look) {
  const c = look.hair;
  const lo = tint(c, -18);
  switch (look.beard) {
    case 'full':
    case 'long':
    case 'short': {
      const end = { short: 23, full: 33, long: 50 }[look.beard];
      const wide = look.beard === 'short' ? 0 : 3;
      shape(g, both([[0, 3], [w * 0.5, 3], [w * 0.72, -2], [w - 2, -12], [w + 2 + wide / 2, -10], [w + 2 + wide, 6], [w * 0.8 + wide, end - 10], [w * 0.35, end], [0, end + 2]]), c);
      for (const x of [-9, -4, 1, 6, 11]) stroke(g, [[x * 0.9, end - 11], [x * 0.7, end - 4]], lo, 1.4);
      break;
    }
    case 'goatee':
      shape(g, both([[0, 11], [5, 11], [7, 15], [5, 23], [0, 29]]), c);
      stroke(g, [[0, 16], [0, 23]], lo, 1.2);
      break;
    case 'sideburns':
    case 'whiskers':
      for (const s of [-1, 1]) {
        const p: Pt[] =
          look.beard === 'sideburns'
            ? [[w - 3, -14], [w + 4, -14], [w + 8, 2], [w + 3, 17], [w * 0.6, 17], [w * 0.5, 9], [4, 7], [5, 2], [w * 0.6, 3]]
            : [[w - 3, -14], [w + 4, -14], [w + 7, 0], [w + 1, 14], [w * 0.7, 9], [w * 0.8, -2]];
        shape(g, s === 1 ? p : mirror(p), c);
        stroke(g, [[s * (w + 1), -4], [s * (w + 2), 4], [s * (w - 1), 11]], lo, 1.3);
      }
      break;
  }
}

function drawMoustache(g: G, look: Look) {
  const half: Record<NonNullable<Look['moustache']>, Pt[]> = {
    thick: [[0, 0], [7, 0], [13, 6], [12, 9], [5, 8], [0, 6]],
    droop: [[0, 0], [8, 0], [14, 7], [14, 18], [10, 17], [8, 8], [0, 6]],
    curled: [[0, 1], [7, 0], [13, 5], [20, 0], [19, 6], [12, 9], [5, 8], [0, 6]],
  };
  if (look.moustache) shape(g, both(half[look.moustache]), look.hair, { line: 1.3 });
}

function drawFace(g: G, w: number, look: Look) {
  // ears and head
  for (const s of [-1, 1]) g.fillStyle(skinOf(look)[1], 1).fillEllipse(s * w, -9, 8, 12).lineStyle(1.4, INK, 1).strokeEllipse(s * w, -9, 8, 12);
  const jaw = look.face === 'gaunt' ? 0.62 : look.face === 'round' ? 0.95 : 0.8;
  shape(g, both([[0, -40], [w * 0.9, -39], [w * 1.06, -20], [w * 1.02, -2], [w * jaw, 14], [w * 0.35, 21], [0, 21]]), skinOf(look)[0]);
  // cheeks
  g.fillStyle(0xd9806a, 0.28).fillCircle(-w * 0.6, -2, 4.5).fillCircle(w * 0.6, -2, 4.5);
  if (look.lined) {
    if (!look.hat) stroke(g, [[-8, -26], [0, -27], [8, -26]], skinOf(look)[1], 1.3);
    for (const s of [-1, 1]) stroke(g, [[s * 5, -6.5], [s * 10, -6]], skinOf(look)[1], 1.3);
  }
  if (look.face === 'gaunt') for (const s of [-1, 1]) stroke(g, [[s * (w - 3), -4], [s * (w - 7), 5]], skinOf(look)[1], 1.6);
}

function drawFeatures(g: G, look: Look) {
  // mouth: clear of the moustache, over any beard
  if (!look.moustache) stroke(g, [[-6, 9], [0, 10], [6, 8.5]], INK, 1.6);
  else if (look.beard && look.beard !== 'whiskers' && look.beard !== 'sideburns') g.fillStyle(0xb5654f, 1).fillEllipse(0, 9.5, 8, 2.8);
  else stroke(g, [[-5, 11], [0, 11.6], [5, 11]], INK, 1.4);
  // eyes
  for (const s of [-1, 1]) {
    g.fillStyle(0xfdfaf0, 1).fillEllipse(s * 7.5, -12, 8, 6);
    g.lineStyle(1.1, INK, 1).strokeEllipse(s * 7.5, -12, 8, 6);
    g.fillStyle(BLACK, 1).fillCircle(s * 7.5 + 1, -11.8, 2);
    g.fillStyle(0xffffff, 1).fillCircle(s * 7.5 + 1.7, -12.6, 0.7);
    // brow: [inner, outer] height
    const [inner, outer] = { stern: [-15.5, -20], calm: [-18.5, -18.5], worried: [-20.5, -17] }[look.brow ?? 'calm'];
    stroke(g, [[s * 3, inner], [s * 8, Math.min(inner, outer) - 0.6], [s * 12.5, outer]], tint(look.hair, -12), 2.6);
  }
  // nose
  shape(g, [[-1.5, -13], [1.5, -13], [5.5, -1], [2, 2], [-3, 2], [-5, -1]], skinOf(look)[0], { line: 0 });
  stroke(g, [[2, -11], [4.6, -1.8], [2.5, 1], [-2.5, 1]], 0x8f5a3c, 1.5);
  if (look.glasses) {
    g.lineStyle(1.5, 0x55504a, 1).strokeEllipse(-7.5, -11.5, 12.5, 9.5).strokeEllipse(7.5, -11.5, 12.5, 9.5);
    stroke(g, [[-1.5, -12], [1.5, -12]], 0x55504a, 1.5);
  }
}

function drawHat(g: G, w: number, look: Look, coat: { coat: number; shade: number }) {
  if (look.hat === 'kepi') {
    // soft crown sagging forward over a stiff band and visor
    shape(g, [[-w - 2, -25], [-w, -44], [-w + 4, -53], [w - 5, -55], [w + 2, -48], [w + 2, -25]], coat.coat);
    shape(g, [[-w, -33], [w, -33], [w + 2, -25], [-w - 2, -25]], coat.shade, { sharp: true });
    stroke(g, [[-w, -33.5], [w, -33.5]], GOLD, 1.6);
    g.lineStyle(1.4, GOLD, 1).strokeEllipse(1, -47, w * 1.35, 7);
    g.fillStyle(GOLD, 1).fillCircle(0, -38.5, 2.6);
    shape(g, both([[0, -28], [w * 0.9, -28], [w + 3, -23], [w * 0.7, -19.5], [0, -21.5]]), BLACK);
    return;
  }
  const felt = look.hat === 'plumed' ? 0x6f675c : 0x4a4038;
  // feather behind the crown
  if (look.hat === 'plumed') {
    shape(g, [[w - 6, -30], [w + 6, -50], [w + 18, -60], [w + 28, -54], [w + 25, -40], [w + 12, -32]], 0x26221e);
    stroke(g, [[w - 2, -32], [w + 9, -46], [w + 20, -54]], 0x6b635a, 1.4);
  }
  shape(g, [[-w - 1, -25], [-w + 3, -50], [-8, -60], [0, -54], [8, -60], [w - 3, -50], [w + 1, -25]], felt);
  shape(g, [[-w + 1, -35], [w - 1, -35], [w + 1, -27], [-w - 1, -27]], look.hat === 'plumed' ? GOLD : BLACK, { sharp: true, line: 1 });
  // wide brim, turned up at one side
  shape(g, [[-w - 20, -24], [-w - 8, -31], [0, -28], [w + 8, -31], [w + 20, -30], [w + 14, -22], [0, -17], [-w - 12, -19]], felt);
}

/** The narrator's newspaper when the pixel art ones did not load. */
function drawNewspaper(scene: Phaser.Scene, c: Phaser.GameObjects.Container, g: G) {
  shape(g, [[-36, -50], [40, -54], [42, 48], [-34, 52]], 0xd9cba4, { sharp: true });
  shape(g, [[-40, -54], [36, -54], [36, 50], [-40, 50]], 0xf6efda, { sharp: true });
  const text = (y: number, s: string, size: number) =>
    c.add(scene.add.text(-2, y, s, { fontFamily: 'Georgia, "Times New Roman", serif', fontSize: `${size}px`, color: '#2b2419', fontStyle: 'bold' }).setOrigin(0.5).setResolution(2));
  text(-45, 'THE DAILY NEWS', 7);
  g.lineStyle(1, INK, 1).lineBetween(-36, -38, 32, -38).lineBetween(-36, -36, 32, -36);
  text(-28, 'WAR NEWS', 11.5);
  // woodcut: the Stone Bridge
  g.fillStyle(0xe4d9b8, 1).fillRect(-34, -18, 64, 32);
  g.fillStyle(0xb9ab84, 1).fillEllipse(-16, 0, 32, 12).fillEllipse(14, 0, 34, 9);
  g.fillStyle(0x8f8467, 1).fillRect(-34, 0, 64, 14);
  g.fillStyle(0x5f563f, 1).fillRect(-30, -4, 56, 12);
  g.fillStyle(0xcfc39d, 1);
  for (const x of [-16, 12]) g.fillCircle(x, 8, 7);
  g.fillStyle(0xcfc39d, 1).fillRect(-34, 8, 64, 6);
  g.lineStyle(1.2, INK, 1).strokeRect(-34, -18, 64, 32);
  g.lineStyle(1, 0x8b7d5a, 1);
  for (let i = 0; i < 7; i++) {
    const y = 20 + i * 4;
    g.lineBetween(-34, y, -4, y).lineBetween(0, y, i === 6 ? 16 : 30, y);
  }
}

/** Old Abe, the eagle of the 8th Wisconsin. */
function drawEagle(g: G) {
  const brown = 0x5a3d26;
  const white = 0xf4eedc;
  // folded wings and breast
  shape(g, [[-49, 63], [-48, 40], [-38, 20], [-20, 10], [18, 10], [34, 22], [42, 42], [43, 63]], brown);
  for (const [x, y] of [[-34, 34], [-20, 28], [-6, 34], [8, 28], [22, 34], [-40, 48], [-27, 46], [-13, 48], [1, 46], [15, 48], [30, 48], [-34, 60], [-20, 58], [-6, 60], [8, 58], [22, 60]])
    stroke(g, [[x - 5, y - 3], [x, y + 3], [x + 5, y - 3]], tint(brown, -18), 2);
  // white head, ragged where it meets the breast
  shape(g, [[-22, 18], [-27, -8], [-20, -32], [-2, -42], [16, -36], [23, -20], [20, -2], [19, 14], [12, 24], [7, 15], [0, 27], [-7, 16], [-14, 25], [-18, 14]], white);
  for (const [x, y] of [[-16, -6], [-11, 4], [-17, 9], [-3, 8], [6, 6]]) stroke(g, [[x, y], [x + 3, y + 7]], 0xcfc6ad, 1.6);
  // hooked beak
  shape(g, [[17, -24], [31, -24], [41, -15], [42, -1], [36, -8], [27, -9], [17, -8]], 0xe5ad2f);
  stroke(g, [[17, -12], [27, -13], [35, -10]], 0x8a5a10, 1.6);
  g.fillStyle(INK, 1).fillCircle(28, -19, 1.3);
  // a pale eye under a heavy brow
  g.fillStyle(INK, 1).fillCircle(7, -18, 5.4).fillStyle(0xf0cf5a, 1).fillCircle(7, -18, 4.1).fillStyle(BLACK, 1).fillCircle(8, -18, 2.1);
  stroke(g, [[-5, -26], [6, -25], [17, -20]], INK, 3.4);
}

/** Someone drawn from their entry in LOOKS. */
function drawCartoon(g: G, ch: Character, side: Character['side']) {
  if (ch.id === 'oldabe') return drawEagle(g);
  // nobody knows what they look like here: an officer in shadow, in the coat of their side
  if (!ch.id) {
    drawUniform(g, ch, DEFAULT_LOOK);
    g.fillStyle(0x4d4438, 1).fillRect(-8, 6, 16, 16).fillEllipse(0, -10, 40, 50);
    if (side !== 'neutral') drawHat(g, 19, { ...DEFAULT_LOOK, hat: 'kepi' }, COATS[side]);
    return;
  }
  const look = LOOKS[ch.id] ?? DEFAULT_LOOK;
  const w = { oval: 19, round: 21.5, gaunt: 17.5 }[look.face ?? 'oval'];
  drawUniform(g, ch, look);
  drawFace(g, w, look);
  drawHair(g, w, look);
  drawBeard(g, w, look);
  drawMoustache(g, look);
  drawFeatures(g, look);
  if (look.hat) drawHat(g, w, look, COATS[side]);
}

/** A speaker's portrait card, `height` pixels tall and centred on (x, y). */
export function makePortrait(scene: Phaser.Scene, ch: Character, x: number, y: number, height: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  c.add(g);
  const side = ch.side === 'neutral' ? null : SIDE_COLORS[ch.side];
  g.fillStyle(0x000000, 0.25).fillRect(-49, -62, 104, 132);
  g.fillStyle(side ? side.light : 0xb7a67a, 1).fillRect(-50, -64, 100, 128);
  const photo = pixelPortrait(scene, ch.face ?? ch.id);
  if (ch.id === 'narrator' && !photo) {
    drawNewspaper(scene, c, g);
  } else {
    // a studio backdrop, lighter behind the head
    g.fillStyle(0xfff6dc, 0.22).fillEllipse(0, -10, 94, 104);
    g.fillStyle(0xfff6dc, 0.25).fillEllipse(0, -12, 72, 84);
    if (!photo) drawCartoon(g, ch, ch.side);
  }
  if (photo) c.add(photo);
  const frame = scene.add.graphics();
  c.add(frame);
  // square, with a step at each corner
  frame.fillStyle(FRAME, 1).fillRect(-50, -66, 100, 3).fillRect(-50, 63, 100, 3).fillRect(-52, -64, 3, 128).fillRect(49, -64, 3, 128);
  frame.fillStyle(FRAME_LINE, 1).fillRect(-49, -63, 98, 2).fillRect(-49, 61, 98, 2).fillRect(-49, -63, 2, 126).fillRect(47, -63, 2, 126);
  frame.fillStyle(FRAME, 1);
  for (const [cx, cy] of [[-49, -63], [45, -63], [-49, 59], [45, 59]]) frame.fillRect(cx, cy, 4, 4);
  return c.setScale(height / 132);
}
