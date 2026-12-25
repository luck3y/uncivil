// Handicaps for the advanced rules that change the fighting: Zones of control, Flanking and One reprisal a turn, and each mix of them.
//
// The battles are balanced with Contested ground alone, and these rules can turn an even battle into a sure thing, one way or
// the other. Each number is the Union's strength against the Confederates' while those rules are on: 0.95 starts the Union 5%
// weaker, and 1.05 starts the Confederates weaker by as much. Where no such number was steady there are two, what each side's
// strength is multiplied by, the Union's first. Measured with computer-vs-computer games. A mix that is not here stayed fair by
// itself. The mixes with One reprisal a turn come on top of its own handicaps (reprisal.ts). Annihilation has
// handicaps of its own, and does not use these.

import type { AdvancedRule } from '../engine/rules';
import type { Scenario, Side, UnitSpec } from '../engine/types';
import { reprisalVersion } from './reprisal';

/** The rules of a mix by their first letters: z for zones of control, f for flanking, r for one reprisal a turn. */
/** `c`: Contested ground with none of the others. */
type Mix = 'c' | 'z' | 'f' | 'zf' | 'r' | 'zr' | 'fr' | 'zfr';

const HANDICAP: Record<string, Partial<Record<Mix, number | [number, number]>>> = {
  'bull-run-1861': { r: 0.986, zr: 1.07, fr: 0.961, zfr: [0.96, 0.95] },
  'wilsons-creek-1861': { z: [0.94, 0.99], f: 0.965, zf: 0.947, zfr: [0.94, 0.931] },
  'fort-henry-1862': { z: 0.966, f: 0.9, zf: 0.9, fr: 0.904, zfr: 0.943 },
  'fort-donelson-1862': { z: 0.96, f: 1.019, zf: 0.943, r: 1.021, zr: [0.822, 0.96], fr: [0.913, 0.94], zfr: 0.93 },
  'pea-ridge-1862': { zf: 0.98, fr: 1.036, zfr: 1.07 },
  'hampton-roads-1862': { z: 0.965, zf: [1, 0.962], zr: 0.98, fr: 0.99, zfr: 0.992 },
  'glorieta-1862': { z: 0.841, f: 0.98, zf: 0.81, zr: 0.81, fr: 0.981, zfr: 0.81 },
  'island-10-1862': { z: 1.064, f: 0.985, zf: 1.053, r: 0.975, zr: 1.031, fr: 0.965 },
  'shiloh-1862': { z: 1.031, f: 0.939, zr: 1.026 },
  'new-orleans-1862': { z: 1.087, zf: 1.087, zr: 1.039, zfr: 1.014 },
  'plum-point-1862': { f: [1, 0.99], zr: [0.96, 0.95], fr: 1.07, zfr: 1.145 },
  'winchester-1862': { z: 1.048, f: 0.98, zf: 1.014, fr: [0.98, 0.98], zfr: 0.943 },
  'seven-pines-1862': { c: 0.97, z: 0.97, f: 0.99, zr: [1, 0.96], zfr: [1, 0.97] },
  'memphis-1862': { z: 0.991, zr: 0.98, fr: 0.99, zfr: 0.978 },
  'gaines-mill-1862': { z: 0.932, zf: 0.96, zr: 0.964, zfr: 0.97 },
  'malvern-hill-1862': { z: 0.985, f: 0.913, zf: 0.915, fr: 0.915, zfr: 0.906 },
  'second-bull-run-1862': { z: 1.039, f: 1.01, zf: 1.04, zr: 1.087, zfr: 1.07 },
  'chantilly-1862': { z: [0.96, 0.96], zr: 0.97, zfr: 0.949 },
  'antietam-1862': { z: 1.068, f: 1.051, zf: 1.049, r: 0.984, zr: 1.076, fr: 1.053, zfr: 1.098 },
  'iuka-1862': { f: 0.947, zf: 0.849, zr: 0.93, fr: [0.96, 0.923], zfr: 0.939 },
  'corinth-1862': { z: 0.961, f: [1, 0.99], zf: [0.921, 0.94], zr: [0.912, 0.96] },
  'perryville-1862': { z: 0.906, f: [0.89, 0.854], zr: 0.906, fr: 0.99, zfr: [0.874, 0.94] },
  'prairie-grove-1862': { zf: 0.99, zr: [0.96, 0.937], fr: 1.021 },
  'fredericksburg-1862': { z: 1.036, f: 1.021, zf: 1.064, fr: [0.94, 0.931], zfr: 1.019 },
  'stones-river-1862': { z: 0.985, zf: 0.99, r: 0.99, zr: 0.955, zfr: 0.975 },
  'galveston-1863': { z: 1.055, zf: 1.01, r: [0.902, 0.94], fr: 0.986 },
  'chancellorsville-1863': { f: 0.98, zf: 0.97, zr: 0.954, fr: 0.958, zfr: [0.941, 0.98] },
  'champion-hill-1863': { z: 0.96, f: 1.02, zf: [0.96, 0.98], r: 0.97, zr: 0.96, fr: 0.98, zfr: [0.96, 0.98] },
  'vicksburg-1863': { f: 1.02, r: 1.001, fr: 1.046 },
  'port-hudson-1863': { z: 1.108, f: 0.976, zf: 1.1, r: [0.98, 0.98], zr: 1.087, fr: 0.974, zfr: 1.114 },
  'brandy-station-1863': { f: 0.981, zr: 0.938, fr: 1.02, zfr: 0.945 },
  'gettysburg-1863': { f: 1.001 },
  'fort-wagner-1863': { z: 1.042, f: 0.96, zf: 0.99, r: 0.97, fr: 0.955, zfr: 0.98 },
  'chickamauga-1863': { f: 0.99, zf: 1.01, r: 0.97, zr: 0.95, fr: 0.97, zfr: 0.97 },
  'chattanooga-1863': { zf: 1.03 },
  'fort-sanders-1863': { z: 0.945, zf: 0.971, zr: 0.941, zfr: 0.97 },
  'olustee-1864': { z: 0.99, zr: 1.049, fr: 1.042, zfr: 0.915 },
  'wilderness-1864': { z: 0.945, f: 1.02, zf: 0.966, zr: 0.915, zfr: 0.921 },
  'spotsylvania-1864': { z: [0.985, 0.961], f: 0.958, zf: 1.04, zr: 0.909, fr: [0.98, 0.98], zfr: [0.904, 0.985] },
  'new-market-1864': { z: 0.979, fr: 0.958, zfr: 0.971 },
  'resaca-1864': { z: 1.02, f: 1.117, zf: 1.089, zr: 0.979, fr: 1.03, zfr: 1.035 },
  'cold-harbor-1864': { z: 1.094, f: [0.941, 0.98], zf: 1.1, zr: 1.02, fr: 0.969, zfr: 1.07 },
  'petersburg-1864': { zf: 1.011 },
  'kennesaw-1864': { z: [1, 0.99], zf: 1.024, r: 1.018, fr: [0.96, 0.96] },
  'monocacy-1864': { z: 0.844, f: 1.024, zf: 0.861, zr: [1, 0.99], fr: 1.007, zfr: 0.855 },
  'atlanta-1864': { z: 0.964, f: 0.98, zf: 0.974, zr: [0.934, 0.975], fr: 0.946, zfr: 0.965 },
  'crater-1864': { z: 1.068, zf: 0.955, zr: 1.068, zfr: 0.955 },
  'mobile-bay-1864': { z: 0.928, f: 0.913, zf: 0.915, fr: 0.96, zfr: 0.915 },
  'jonesborough-1864': { f: [0.855, 0.94], zf: [0.874, 0.96], fr: 0.939 },
  'third-winchester-1864': { z: 1.018, fr: 1.016, zfr: 1.015 },
  'cedar-creek-1864': { z: 0.96, zf: 0.994, zr: 0.947, zfr: 0.945 },
  'westport-1864': { z: 0.964, f: [0.98, 0.98], zf: 0.96, zr: 0.944, fr: 0.947, zfr: 0.943 },
  'franklin-1864': { z: 0.98, f: 1.036, fr: 1.051, zfr: 1.029 },
  'nashville-1864': { z: 0.976, zf: [0.941, 0.96], zr: 0.984, fr: [0.94, 0.94], zfr: [0.946, 0.96] },
  'fort-fisher-1865': { z: [0.94, 0.94], f: [0.98, 0.97], zf: 1.01, r: 0.992, zr: [0.936, 0.98], zfr: 0.976 },
  'bentonville-1865': { z: 0.93, f: 1.031, zf: [0.98, 0.98], zr: 0.961, fr: 1.072, zfr: 1.015 },
  'five-forks-1865': { z: 0.964, f: 1.04, zf: [1, 0.98], zr: 1.072, fr: 0.93 },
  'sailors-creek-1865': { z: 1.145, f: 1.072, zf: 1.039, fr: 0.93, zfr: 0.947 },
  'appomattox-1865': { z: 0.925, f: 1.034, zf: 0.909, zr: 0.897 },
};

/**
 * Single units that start weaker still in a mix, on top of all the others: for a battle whose opening always goes one of two
 * ways, so that no strength for a whole side is steady.
 */
const UNIT_HANDICAP: Record<string, Partial<Record<Mix, Record<string, number>>>> = {
  'perryville-1862': { fr: { c_wharton: 0.725 } },
};

const mixOf = (rules: readonly AdvancedRule[]): Mix | '' =>
  (((rules.includes('zoc') ? 'z' : '') + (rules.includes('flanking') ? 'f' : '') + (rules.includes('reprisal') ? 'r' : '')) || (rules.includes('contested') ? 'c' : '')) as Mix | '';

/**
 * The same for Ammunition, on top of the others: what a side's strength is multiplied by. Measured with
 * the standard rules alone. Battles that are not here stayed fair by themselves.
 */
const AMMO: Record<string, Partial<Record<Side, number>>> = {
  'antietam-1862': { confederate: 0.935 },
  'bentonville-1865': { confederate: 0.975 },
  'brandy-station-1863': { confederate: 0.97 },
  'chancellorsville-1863': { union: 0.98 },
  'chickamauga-1863': { union: 0.975 },
  'cold-harbor-1864': { confederate: 0.95 },
  'crater-1864': { union: 0.95 },
  'fort-donelson-1862': { union: 0.985 },
  'fort-henry-1862': { confederate: 0.93 },
  'fort-sanders-1863': { union: 0.99, confederate: 0.985 },
  'fort-sumter-1861': { confederate: 0.98 },
  'fort-wagner-1863': { union: 1.01 },
  'fredericksburg-1862': { confederate: 0.97 },
  'gaines-mill-1862': { union: 0.955 },
  'glorieta-1862': { union: 0.965 },
  'iuka-1862': { confederate: 0.96 },
  'jonesborough-1864': { union: 0.955 },
  'kennesaw-1864': { union: 0.95, confederate: 0.93 },
  'malvern-hill-1862': { union: 0.97 },
  'nashville-1864': { union: 0.965 },
  'olustee-1864': { confederate: 0.95 },
  'pea-ridge-1862': { union: 0.985 },
  'port-hudson-1863': { confederate: 0.97 },
  'prairie-grove-1862': { confederate: 0.88 },
  'resaca-1864': { union: 0.95 },
  'sailors-creek-1865': { confederate: 0.88 },
  'stones-river-1862': { union: 1.01 },
  'vicksburg-1863': { confederate: 0.98 },
  'westport-1864': { confederate: 0.905 },
  'winchester-1862': { union: 0.91 },
};

/** The same for Dismounted cavalry, which only matters where riders find an objective that nobody is guarding. */
const DISMOUNT: Record<string, Partial<Record<Side, number>>> = {
  'third-winchester-1864': { union: 0.985 },
};

/**
 * The same for what came in on December 24, 2026 and is always on: the line of fire, stunning, fire, and the counterattack at
 * an objective, for night in the longer battles, and for the ambulances' larger supplies (0.5.2). They come on top of all the others. Measured with the standard rules alone. Not for annihilation.
 */
const ALWAYS: Record<string, number | [number, number]> = {
  // night: guns that fire from afar do less, on ships and in forts above all
  'fort-sumter-1861': 0.95, // with the rain and the storm of turns 5 and 6
  'hampton-roads-1862': 0.97,
  'island-10-1862': 1.02,
  'wilsons-creek-1861': 1.105,
  'bull-run-1861': 0.949,
  'pea-ridge-1862': 1.02,
  'glorieta-1862': 0.948,
  'shiloh-1862': 0.928,
  'memphis-1862': 0.985,
  'gaines-mill-1862': 0.94,
  'malvern-hill-1862': 0.906,
  'second-bull-run-1862': 1.02,
  'antietam-1862': 1.085,
  'iuka-1862': 1.03,
  'fredericksburg-1862': 0.985,
  'stones-river-1862': 0.985,
  'chancellorsville-1863': 0.95,
  'champion-hill-1863': 0.88,
  'vicksburg-1863': 1.03,
  'port-hudson-1863': 0.94,
  'brandy-station-1863': 1.017,
  'gettysburg-1863': 0.97,
  'williamsport-1863': 1.06,
  'chattanooga-1863': [0.94, 0.855],
  'wilderness-1864': 0.98,
  'spotsylvania-1864': 1.03,
  'resaca-1864': 1.093,
  'kennesaw-1864': 1.021,
  'third-winchester-1864': 0.968,
  'cedar-creek-1864': 0.951,
  'franklin-1864': 1.03,
  // men are hit harder in the wire, and in the palisade, and the engineers set logs before the fort
  'fort-sanders-1863': 0.975,
  'fort-fisher-1865': 1.02,
  'five-forks-1865': 1.004,
  'appomattox-1865': [0.837, 0.97],
  'fort-donelson-1862': [0.815, 0.97],
};

type Strengths = Record<Side, number>;

const both = (h: number | [number, number]): Strengths => (typeof h === 'number' ? { union: Math.min(1, h), confederate: Math.min(1, 1 / h) } : { union: h[0], confederate: h[1] });

const weighed = (s: Scenario, factor: Strengths, single: Record<string, number> = {}): Scenario => {
  const weigh = (u: UnitSpec): UnitSpec => ({ ...u, hp: Math.min(100, Math.round((u.hp ?? 100) * factor[u.side] * (single[u.id] ?? 1))) });
  return { ...s, units: s.units.map(weigh), reinforcements: s.reinforcements.map((r) => ({ ...r, units: r.units.map(weigh) })) };
};

/** The battle made fair for the advanced rules it is fought by. */
export function ruledVersion(s: Scenario): Scenario {
  const ammo = s.advanced?.includes('ammo') ? AMMO[s.id] : undefined;
  const riders = s.advanced?.includes('dismount') ? DISMOUNT[s.id] : undefined;
  let fair = mixVersion(s);
  if (ammo) fair = weighed(fair, { union: 1, confederate: 1, ...ammo });
  if (riders) fair = weighed(fair, { union: 1, confederate: 1, ...riders });
  return ALWAYS[s.id] ? weighed(fair, both(ALWAYS[s.id])) : fair;
}

function mixVersion(s: Scenario): Scenario {
  const mix = mixOf(s.advanced ?? []);
  if (!mix) return s;
  const fair = mix.includes('r') ? reprisalVersion(s) : s;
  const handicap = HANDICAP[s.id]?.[mix];
  if (!handicap) return fair;
  return weighed(fair, both(handicap), UNIT_HANDICAP[s.id]?.[mix]);
}
