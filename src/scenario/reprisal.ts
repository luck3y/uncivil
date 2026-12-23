// Handicaps for the rule "One reprisal a turn".
//
// The rule helps whoever attacks, and the battles were balanced without it. Each number is what one side's strength is multiplied by
// when the rule is on, measured with computer-vs-computer games. Battles that are not here stayed between 30% and 70% by themselves.
// Annihilation has handicaps of its own, and does not use these.

import type { Scenario, Side, UnitSpec } from '../engine/types';

const HANDICAP: Record<string, Partial<Record<Side, number>>> = {
  'wilsons-creek-1861': { union: 0.96 },
  'fort-donelson-1862': { confederate: 0.92 },
  'pea-ridge-1862': { confederate: 0.97 },
  'glorieta-1862': { confederate: 0.97 },
  'island-10-1862': { union: 0.97 },
  'plum-point-1862': { confederate: 0.985 },
  'memphis-1862': { confederate: 0.96 },
  'seven-pines-1862': { union: 0.895 },
  'gaines-mill-1862': { confederate: 0.985 },
  'second-bull-run-1862': { confederate: 0.97 },
  'chantilly-1862': { union: 0.955 },
  'antietam-1862': { union: 0.975 },
  'iuka-1862': { union: 0.93 },
  'perryville-1862': { confederate: 0.96 },
  'prairie-grove-1862': { union: 0.98 },
  'fredericksburg-1862': { confederate: 0.945 },
  'galveston-1863': { confederate: 0.98 },
  'chancellorsville-1863': { confederate: 0.965 },
  'champion-hill-1863': { union: 0.97 },
  'vicksburg-1863': { union: 0.995 },
  'brandy-station-1863': { confederate: 0.965 },
  'gettysburg-1863': { union: 0.99 },
  'chickamauga-1863': { union: 0.97 },
  'chattanooga-1863': { union: 0.98 },
  'olustee-1864': { confederate: 0.985 },
  'wilderness-1864': { confederate: 0.98 },
  'resaca-1864': { confederate: 0.98 },
  'kennesaw-1864': { union: 0.97, confederate: 0.97 },
  'mobile-bay-1864': { union: 0.96 },
  'atlanta-1864': { union: 0.98, confederate: 0.99 },
  'jonesborough-1864': { union: 0.94, confederate: 1.03 },
  'third-winchester-1864': { union: 0.98 },
  'westport-1864': { union: 1.01 },
  'franklin-1864': { confederate: 0.95 },
  'fort-fisher-1865': { union: 1.0 },
  'bentonville-1865': { union: 0.94 },
  'five-forks-1865': { union: 0.994, confederate: 0.98 },
  'sailors-creek-1865': { union: 0.98 },
  'appomattox-1865': { confederate: 0.96 },
};

export function reprisalVersion(s: Scenario): Scenario {
  const handicap = HANDICAP[s.id];
  if (!handicap) return s;
  const weigh = (u: UnitSpec): UnitSpec => ({ ...u, hp: Math.round((u.hp ?? 100) * (handicap[u.side] ?? 1)) });
  return { ...s, units: s.units.map(weigh), reinforcements: s.reinforcements.map((r) => ({ ...r, units: r.units.map(weigh) })) };
}
