// Annihilation: an optional way to win any battle. No objectives, no clock and
// no routs. The first side to destroy every enemy unit wins.

import type { DialogLine, Scenario, Side, UnitSpec } from '../engine/types';

const NAME: Record<Side, string> = { union: 'Union', confederate: 'Confederate' };

/**
 * Unit strength of the army that would otherwise nearly always win, as a share
 * of normal. Without objectives and routs, the larger army simply outlasts the other.
 */
const HANDICAP: Record<string, Partial<Record<Side, number>>> = {
  'fort-sumter-1861': { confederate: 0.89 },
  'wilsons-creek-1861': { confederate: 0.98 },
  'bull-run-1861': { union: 1.031 },
  'fort-henry-1862': { union: 0.98 },
  'fort-donelson-1862': { union: 0.9 },
  'island-10-1862': { confederate: 1.067 },
  'shiloh-1862': { union: 0.82, confederate: 1.087 },
  'plum-point-1862': { union: 0.79 },
  'antietam-1862': { union: 0.969 },
  'gettysburg-1863': { union: 0.97, confederate: 1.053 },
  'williamsport-1863': { confederate: 0.837 },
  'brandy-station-1863': { union: 0.96 },
  'chickamauga-1863': { confederate: 0.98 },
  'chattanooga-1863': { union: 1.1, confederate: 0.96 },
  'olustee-1864': { union: 0.98 },
  'wilderness-1864': { confederate: 0.81 },
  'stones-river-1862': { union: 1.048 },
  'champion-hill-1863': { union: 0.96, confederate: 1.151 },
  'new-orleans-1862': { union: 0.83 },
  'pea-ridge-1862': { union: 0.98 },
  'glorieta-1862': { union: 0.89 },
  'hampton-roads-1862': { union: 0.97 },
  'winchester-1862': { confederate: 0.78 },
  'seven-pines-1862': { union: 0.98 },
  'memphis-1862': { union: 0.89 },
  'galveston-1863': { confederate: 0.8 },
  'cold-harbor-1864': { union: 0.99 },
  'mobile-bay-1864': { union: 0.84 },
  'vicksburg-1863': { union: 0.955 },
  'port-hudson-1863': { union: 1.11 },
  'gaines-mill-1862': { union: 0.98, confederate: 1.053 },
  'malvern-hill-1862': { union: 0.95 },
  'second-bull-run-1862': { union: 0.93 },
  'iuka-1862': { union: 0.845 },
  'corinth-1862': { confederate: 0.97 },
  'perryville-1862': { union: 0.9, confederate: 1.021 },
  'fredericksburg-1862': { confederate: 0.95 },
  'spotsylvania-1864': { confederate: 0.91 },
  'kennesaw-1864': { union: 0.91 },
  'monocacy-1864': { confederate: 0.96 },
  'atlanta-1864': { union: 0.91, confederate: 1.087 },
  'fort-wagner-1863': { union: 0.9, confederate: 1.111 },
  'fort-sanders-1863': { confederate: 0.98 },
  'new-market-1864': { confederate: 0.84 },
  'crater-1864': { union: 0.99 },
  'cedar-creek-1864': { union: 0.89 },
  'franklin-1864': { confederate: 0.98 },
  'resaca-1864': { union: 1.06, confederate: 0.834 },
  'petersburg-1864': { union: 0.9, confederate: 1.05 },
  'third-winchester-1864': { union: 0.98 },
  'westport-1864': { union: 1.01 },
  'prairie-grove-1862': { union: 0.92 },
  'fort-fisher-1865': { union: 0.97 },
  'nashville-1864': { union: 1.02, confederate: 0.98 },
  'bentonville-1865': { confederate: 0.94 },
  'five-forks-1865': { union: 0.969 },
  'appomattox-1865': { union: 0.69 },
  'sailors-creek-1865': { union: 0.79 },
};

const orders = (enemy: Side) => [
  `VICTORY: Destroy every ${NAME[enemy]} unit. There is no turn limit and nothing to capture.`,
  'DEFEAT: Lose every unit of your own.',
];

const ending = (title: string, loser: Side): DialogLine[] => [
  { speaker: 'narrator', text: `The last ${NAME[loser]} flag is down. Of the whole ${NAME[loser]} army at ${title}, not one regiment is left.` },
];

/**
 * With One reprisal a turn as well: the Union's strength against the Confederates', on top of the above. 0.95 starts the
 * Union 5% weaker, and 1.05 the Confederates by as much. Battles that are not here stayed fair by themselves.
 */
const WITH_REPRISAL: Record<string, number> = {
  'fort-sumter-1861': 0.988,
  'fort-donelson-1862': 1.025,
  'pea-ridge-1862': 1.063,
  'glorieta-1862': 1.057,
  'island-10-1862': 0.977,
  'shiloh-1862': 1.038,
  'new-orleans-1862': 0.956,
  'plum-point-1862': 0.991,
  'seven-pines-1862': 1.019,
  'memphis-1862': 0.982,
  'gaines-mill-1862': 0.96,
  'second-bull-run-1862': 1.014,
  'chantilly-1862': 0.964,
  'iuka-1862': 0.978,
  'perryville-1862': 1.038,
  'fredericksburg-1862': 1.044,
  'stones-river-1862': 1.025,
  'chancellorsville-1863': 1.038,
  'champion-hill-1863': 0.974,
  'brandy-station-1863': 1.008,
  'gettysburg-1863': 1.038,
  'chattanooga-1863': 0.965,
  'fort-sanders-1863': 1.025,
  'olustee-1864': 1.05,
  'wilderness-1864': 1.008,
  'new-market-1864': 1.025,
  'resaca-1864': 1.013,
  'kennesaw-1864': 1.008,
  'monocacy-1864': 0.978,
  'atlanta-1864': 1.028,
  'crater-1864': 0.987,
  'jonesborough-1864': 1.019,
  'third-winchester-1864': 0.982,
  'franklin-1864': 1.05,
  'nashville-1864': 0.961,
  'fort-fisher-1865': 0.988,
  'five-forks-1865': 0.988,
  'sailors-creek-1865': 1.038,
};

/** The battle fought to the end. `reprisal`: with One reprisal a turn. */
export function annihilationVersion(s: Scenario, reprisal = false): Scenario {
  const ratio = (reprisal && WITH_REPRISAL[s.id]) || 1;
  const handicap: Record<Side, number> = {
    union: (HANDICAP[s.id]?.union ?? 1) * Math.min(1, ratio),
    confederate: (HANDICAP[s.id]?.confederate ?? 1) * Math.min(1, 1 / ratio),
  };
  // men stranded across the water could never be destroyed, so they start where the fighting is
  const weigh = (u: UnitSpec): UnitSpec => ({ ...u, ...(s.cutOff?.[u.id] ? { ...s.cutOff[u.id], order: undefined } : {}), hp: Math.min(100, Math.round((u.hp ?? 100) * handicap[u.side])) });
  const brief = (side: Side, enemy: Side) => [...s.briefing[side].filter((l) => !/^(VICTORY|DEFEAT):/.test(l) && !(s.barracks && /barracks|Powder for/.test(l))), ...(s.mortars ? ['In this kind of battle the mortar boats can move, and hit ships as well.'] : []), ...orders(enemy)];
  return {
    ...s,
    annihilation: { ordersEnd: s.turnLimit },
    units: s.units.map(weigh),
    reinforcements: s.reinforcements.map((r) => ({
      ...r,
      // men waiting for a boat that has been sunk would never come, and the battle never end: they cross at once
      ...(r.ferry ? { ferry: undefined, turn: 1 + r.ferry.wait } : {}),
      units: r.units.map(weigh),
    })),
    objectives: [],
    exit: undefined,
    protect: undefined,
    // to the last battery, there is always more powder, and the barracks are past caring
    powder: undefined,
    barracks: s.barracks && { ...s.barracks, hotShot: {} },
    // moored, they could be left facing forts out of their reach for good
    aground: s.aground?.filter((id) => !s.mortars?.includes(id)),
    turnLimit: Infinity,
    routThreshold: { union: 0, confederate: 0 },
    briefing: { union: brief('union', 'confederate'), confederate: brief('confederate', 'union') },
    outro: { union: ending(s.title, 'confederate'), confederate: ending(s.title, 'union') },
  };
}
