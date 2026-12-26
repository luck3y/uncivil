// Medals for battles won, remembered in the browser when storage is available.

import { own } from './profiles';
import type { BattleRecord } from './campaign';
import { campaignOf, campaigns, finishedAs, nextBattle, standing, type Campaign } from './campaign';
import { battlesFor, PLANS } from './scenario/campaigns';
import { wholePercent } from './engine/rules';
import type { Side } from './engine/types';
import { BATTLES, TUTORIAL } from './scenario/index';

/** The best win from one side of a battle. */
export interface Win {
  stars: number;
  /** Percent of the army still standing. Missing for wins saved before this was kept. */
  left?: number;
}

export type Medal = Partial<Record<Side, Win>>;

/** Every battle there is a medal for, in date order. */
export const MEDAL_BATTLES = [TUTORIAL, ...BATTLES];
export const MAX_STARS = 3;

/**
 * Percent of the army that has to be left for two and for three stars. Some
 * battles cost far more men than others, so each side of each has its own:
 * about what the computer keeps in a typical win against itself, and what it
 * keeps in one of its best.
 */
const GOALS: Record<string, Record<Side, [number, number]>> = {
  'fort-sumter-1861': { union: [38, 43], confederate: [60, 66] },
  'bull-run-1861': { union: [40, 50], confederate: [25, 35] },
  'wilsons-creek-1861': { union: [25, 35], confederate: [25, 35] },
  'fort-henry-1862': { union: [55, 60], confederate: [20, 31] },
  'fort-donelson-1862': { union: [25, 35], confederate: [20, 35] },
  'pea-ridge-1862': { union: [17, 19], confederate: [20, 22] },
  'hampton-roads-1862': { union: [40, 45], confederate: [30, 35] },
  'glorieta-1862': { union: [42, 47], confederate: [33, 37] },
  'island-10-1862': { union: [37, 41], confederate: [6, 10] },
  'shiloh-1862': { union: [40, 50], confederate: [35, 45] },
  'new-orleans-1862': { union: [35, 45], confederate: [40, 50] },
  'plum-point-1862': { union: [60, 70], confederate: [60, 70] },
  'winchester-1862': { union: [22, 25], confederate: [53, 56] },
  'seven-pines-1862': { union: [30, 34], confederate: [70, 78] },
  'memphis-1862': { union: [40, 45], confederate: [35, 40] },
  'gaines-mill-1862': { union: [25, 35], confederate: [25, 35] },
  'malvern-hill-1862': { union: [32, 34], confederate: [25, 28] },
  'second-bull-run-1862': { union: [40, 55], confederate: [25, 35] },
  'chantilly-1862': { union: [27, 30], confederate: [33, 36] },
  'antietam-1862': { union: [25, 35], confederate: [15, 25] },
  'iuka-1862': { union: [46, 49], confederate: [15, 17] },
  'corinth-1862': { union: [21, 25], confederate: [22, 24] },
  'perryville-1862': { union: [30, 40], confederate: [35, 45] },
  'prairie-grove-1862': { union: [30, 34], confederate: [24, 30] },
  'fredericksburg-1862': { union: [25, 35], confederate: [25, 35] },
  'stones-river-1862': { union: [13, 16], confederate: [18, 25] },
  'galveston-1863': { union: [40, 60], confederate: [40, 55] },
  'chancellorsville-1863': { union: [15, 25], confederate: [20, 30] },
  'champion-hill-1863': { union: [43, 46], confederate: [10, 15] },
  'vicksburg-1863': { union: [35, 45], confederate: [35, 45] },
  'port-hudson-1863': { union: [25, 35], confederate: [25, 30] },
  'brandy-station-1863': { union: [30, 35], confederate: [20, 25] },
  'gettysburg-1863': { union: [25, 35], confederate: [20, 35] },
  'williamsport-1863': { union: [5, 11], confederate: [24, 30] },
  'fort-wagner-1863': { union: [34, 37], confederate: [4, 7] },
  'chickamauga-1863': { union: [13, 15], confederate: [14, 20] },
  'chattanooga-1863': { union: [40, 50], confederate: [30, 40] },
  'fort-sanders-1863': { union: [28, 31], confederate: [33, 36] },
  'olustee-1864': { union: [20, 23], confederate: [23, 26] },
  'wilderness-1864': { union: [20, 30], confederate: [50, 60] },
  'spotsylvania-1864': { union: [20, 30], confederate: [40, 50] },
  'new-market-1864': { union: [26, 30], confederate: [44, 48] },
  'resaca-1864': { union: [64, 68], confederate: [42, 47] },
  'cold-harbor-1864': { union: [25, 35], confederate: [30, 40] },
  'petersburg-1864': { union: [46, 51], confederate: [22, 27] },
  'kennesaw-1864': { union: [35, 45], confederate: [25, 30] },
  'monocacy-1864': { union: [21, 24], confederate: [38, 43] },
  'atlanta-1864': { union: [30, 40], confederate: [20, 30] },
  'crater-1864': { union: [35, 45], confederate: [35, 45] },
  'mobile-bay-1864': { union: [40, 45], confederate: [10, 25] },
  'jonesborough-1864': { union: [70, 78], confederate: [38, 41] },
  'third-winchester-1864': { union: [28, 32], confederate: [22, 28] },
  'cedar-creek-1864': { union: [25, 35], confederate: [35, 45] },
  'westport-1864': { union: [27, 31], confederate: [22, 27] },
  'franklin-1864': { union: [35, 45], confederate: [25, 35] },
  'nashville-1864': { union: [25, 35], confederate: [25, 35] },
  'fort-fisher-1865': { union: [28, 32], confederate: [17, 20] },
  'bentonville-1865': { union: [14, 17], confederate: [24, 27] },
  'five-forks-1865': { union: [25, 35], confederate: [20, 30] },
  'sailors-creek-1865': { union: [68, 70], confederate: [11, 14] },
  'appomattox-1865': { union: [63, 65], confederate: [38, 43] },
};

/** The same for any battle fought until one army is destroyed, which leaves few men even on the winning side. */
export const ANNIHILATION_GOALS: [number, number] = [10, 20];

/** Percent of the army to keep for two and three stars. Null for the tutorial, where finishing is enough. */
export const goalsFor = (battle: string, side: Side, annihilation = false): [number, number] | null =>
  battle === TUTORIAL.id ? null : annihilation ? ANNIHILATION_GOALS : GOALS[battle]?.[side] ?? [25, 35];

/** Percent of the army still standing at the end. */
const percentLeft = (r: BattleRecord, side: Side) => (r.left ? wholePercent(r.left[side]) : undefined);

function score(battle: string, side: Side, r: BattleRecord, annihilation: boolean): Win {
  const goals = goalsFor(battle, side, annihilation);
  const left = percentLeft(r, side);
  const stars = !goals ? MAX_STARS : 1 + goals.filter((g) => (left ?? 0) >= g).length;
  return { stars, left };
}

/** The stars a battle of a campaign was won with: none for one lost. Null when the computer leads both sides. */
export const starsIn = (c: Campaign, battle: string): number | null => {
  const r = c.results[battle];
  if (!c.side || !r) return null;
  return r.winner === c.side ? score(battle, c.side, r, c.annihilation).stars : 0;
};

/** How a battle that the player led a side in came out, for its label on the map: "★★☆ Won, 2 of 3 stars". */
export function wonOrLost(c: Campaign, battle: string): string {
  const stars = starsIn(c, battle);
  return stars ? `${'★'.repeat(stars)}${'☆'.repeat(MAX_STARS - stars)} Won, ${stars} of ${MAX_STARS} stars` : '✕ Lost';
}

const KEY = 'uncivil.medals';
const SIDES: Side[] = ['union', 'confederate'];
const medals: Record<string, Medal> = {};

/** Take in saved medals, skipping anything damaged. */
function readMedals(saved: Record<string, Medal> | null) {
  // the tutorial was once at Fort Sumter: a medal won there is the tutorial's
  if (saved && !saved[TUTORIAL.id] && saved['sumter-1861']) saved = { ...saved, [TUTORIAL.id]: saved['sumter-1861'] };
  for (const { id } of MEDAL_BATTLES)
    for (const side of SIDES) {
      const win = saved?.[id]?.[side];
      if (win && typeof win.stars === 'number' && win.stars >= 1 && win.stars <= MAX_STARS) keep(id, side, { stars: Math.floor(win.stars), left: typeof win.left === 'number' ? win.left : undefined });
    }
}

try {
  readMedals(JSON.parse(localStorage.getItem(own(KEY)) ?? '{}') as Record<string, Medal> | null);
} catch {
  /* storage unavailable or damaged: no medals yet */
}
// battles already won in the saved campaigns count too
for (const played of campaigns()) {
  if (played.side) for (const [id, r] of Object.entries(played.results)) if (r.winner === played.side && GOALS[id]) keep(id, played.side, score(id, played.side, r, played.annihilation));
}
if (campaigns().length) save();

/** Campaign points of the best campaign won as each side. */
export type Honor = Record<Side, number>;
const HONOR_KEY = 'uncivil.honors';
const honors: Partial<Record<Side, Honor>> = {};
function readHonors(saved: Partial<Record<Side, Honor>> | null) {
  for (const side of SIDES) {
    const h = saved?.[side];
    if (h && typeof h.union === 'number' && typeof h.confederate === 'number') honors[side] = { union: h.union, confederate: h.confederate };
  }
}
try {
  readHonors(JSON.parse(localStorage.getItem(own(HONOR_KEY)) ?? '{}') as Partial<Record<Side, Honor>> | null);
} catch {
  /* storage unavailable or damaged */
}
// a campaign already won counts too
for (const c of campaigns()) awardCampaign(c);

export const honorFor = (side: Side): Honor | null => honors[side] ?? null;

/** Points for the war medal, from all the campaigns of a side's armies. Null until all are won. */
function medalPoints(side: Side): Honor | null {
  const needed = PLANS.filter((p) => p.side === side).map((p) => campaignOf(p.id));
  const sum: Honor = { union: 0, confederate: 0 };
  for (const one of needed) {
    if (!one || one.side !== side || nextBattle(one)) return null;
    const { points, winner } = standing(one);
    if (winner !== side) return null;
    sum.union += points.union;
    sum.confederate += points.confederate;
  }
  return sum;
}

/**
 * The war medal, for the campaigns of all the side's armies won. Kept if it is the first from that side or
 * won by more points. Returns the side when the medal is new, otherwise null.
 */
export function awardCampaign(c: Campaign): Side | null {
  const side = c.side;
  const points = side && medalPoints(side);
  if (!side || !points) return null;
  const best = honors[side];
  const margin = (h: Honor) => h[side] - h[side === 'union' ? 'confederate' : 'union'];
  if (best && margin(best) >= margin(points)) return null;
  honors[side] = { ...points };
  try {
    localStorage.setItem(own(HONOR_KEY), JSON.stringify(honors));
  } catch {
    /* ignore */
  }
  return best ? null : side;
}

function save() {
  try {
    localStorage.setItem(own(KEY), JSON.stringify(medals));
  } catch {
    /* ignore */
  }
}

/** The medals and campaign honors as they are saved, for a save file. */
export const savedMedals = (): { medals: unknown; honors: unknown } => JSON.parse(JSON.stringify({ medals, honors }));

/** Put in place the medals and honors from a save file, or none at all. Anything damaged is dropped. */
export function replaceMedals(saved: { medals?: unknown; honors?: unknown } | null) {
  for (const k of Object.keys(medals)) delete medals[k];
  for (const s of SIDES) delete honors[s];
  const object = (v: unknown) => (v && typeof v === 'object' ? v : null);
  readMedals(object(saved?.medals) as Record<string, Medal> | null);
  readHonors(object(saved?.honors));
  save();
  try {
    localStorage.setItem(own(HONOR_KEY), JSON.stringify(honors));
  } catch {
    /* ignore */
  }
}

/** Take up the medals and honors of whoever is playing now. */
export function reloadMedals() {
  const read = (key: string): unknown => {
    try {
      return JSON.parse(localStorage.getItem(own(key)) ?? 'null');
    } catch {
      return null;
    }
  };
  replaceMedals({ medals: read(KEY), honors: read(HONOR_KEY) });
}

/** Another tab has saved medals or honors: take them up here, or this tab's next save would undo what was won there. */
export function medalsSavedElsewhere(key: string | null, saved: string | null) {
  try {
    if (key === own(KEY)) {
      const next = JSON.parse(saved ?? '{}') as Record<string, Medal> | null;
      for (const k of Object.keys(medals)) delete medals[k];
      readMedals(next);
    } else if (key === own(HONOR_KEY)) {
      const next = JSON.parse(saved ?? '{}') as Partial<Record<Side, Honor>> | null;
      for (const s of SIDES) delete honors[s];
      readHonors(next);
    }
  } catch {
    /* damaged: go on with what is here */
  }
}

/** How many medals have been won, from either side. */
export const medalCount = (): number => Object.values(medals).reduce((n, m) => n + SIDES.filter((s) => m[s]).length, 0);

/** Keep a win if it is the best so far from that side. Returns whether it is. */
function keep(battle: string, side: Side, win: Win): boolean {
  const medal = (medals[battle] ??= {});
  const best = medal[side];
  if (best && (best.stars > win.stars || (best.stars === win.stars && (best.left ?? 0) >= (win.left ?? 0)))) return false;
  medal[side] = win;
  return true;
}

export const medalFor = (battle: string): Medal | null => medals[battle] ?? null;

/** The most stars earned in a battle, from one side or from either. */
export const starsFor = (battle: string, side?: Side): number => Math.max(0, ...(side ? [side] : SIDES).map((s) => medals[battle]?.[s]?.stars ?? 0));

/**
 * The medal for a campaign fought to its end: the average of the stars of its battles' medals, won leading `side`,
 * always rounded down, so three stars need three in every battle. A battle not won has none, but one win is enough for
 * a star. It gets better as the battles' medals do. No stars until the campaign is finished.
 */
export function campaignMedal(plan: string, side: Side): { stars: number; average: number; finished: boolean } {
  const battles = battlesFor(plan, side);
  const sum = battles.reduce((n, b) => n + starsFor(b.id, side), 0);
  const finished = finishedAs(plan, side);
  return { stars: finished && sum ? Math.max(1, Math.floor(sum / battles.length)) : 0, average: sum / battles.length, finished };
}

export interface Award {
  win: Win;
  /** The battle had no medal until now. */
  first: boolean;
  /** The most stars from this side before now, 0 for none. */
  before: number;
}

/** Score a battle that the player has won as `side`, and save it if it is their best. */
export function awardMedal(battle: string, side: Side, r: BattleRecord, annihilation: boolean): Award {
  const first = !medals[battle];
  const before = medals[battle]?.[side]?.stars ?? 0;
  const win = score(battle, side, r, annihilation);
  if (keep(battle, side, win)) save();
  return { win, first, before };
}
