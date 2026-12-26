// Annihilation: an optional way to win any battle. No objectives, no clock and
// no routs. The first side to destroy every enemy unit wins.

import type { DialogLine, Scenario, Side, UnitSpec } from '../engine/types';

const NAME: Record<Side, string> = { union: 'Union', confederate: 'Confederate' };

const orders = (enemy: Side) => [
  `VICTORY: Destroy every ${NAME[enemy]} unit. There is no turn limit and nothing to capture.`,
  'DEFEAT: Lose every unit of your own.',
];

const ending = (title: string, loser: Side): DialogLine[] => [
  { speaker: 'narrator', text: `The last ${NAME[loser]} flag is down. Of the whole ${NAME[loser]} army at ${title}, not one regiment is left.` },
];

/** The battle fought to the end. */
export function annihilationVersion(s: Scenario): Scenario {
  // men stranded across the water could never be destroyed, so they start where the fighting is
  const place = (u: UnitSpec): UnitSpec => ({ ...u, ...(s.cutOff?.[u.id] ? { ...s.cutOff[u.id], order: undefined } : {}) });
  const brief = (side: Side, enemy: Side) => [...s.briefing[side].filter((l) => !/^(VICTORY|DEFEAT):/.test(l) && !(s.barracks && /barracks|Powder for/.test(l))), ...(s.mortars ? ['In this kind of battle the mortar boats can move, and hit ships as well.'] : []), ...orders(enemy)];
  return {
    ...s,
    annihilation: { ordersEnd: s.turnLimit },
    units: s.units.map(place),
    reinforcements: s.reinforcements.map((r) => ({
      ...r,
      // men waiting for a boat that has been sunk would never come, and the battle never end: they cross at once
      ...(r.ferry ? { ferry: undefined, turn: 1 + r.ferry.wait } : {}),
      units: r.units.map(place),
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
