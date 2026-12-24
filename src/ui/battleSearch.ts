// The search for battles, in Select battle and among the medals: by name or, if no battle is called that, by state, date, commander or kind of unit.

import { UNIT_STATS } from '../engine/data';
import type { Scenario } from '../engine/types';
import { BATTLES } from '../scenario/index';
import { whereFought } from '../scenario/states';
import { search } from './search';

const about = new Map<string, string>();

/** What can be looked for besides the name. */
export function aboutBattle(b: Scenario): string {
  let said = about.get(b.id);
  if (said === undefined) {
    const where = whereFought(b.id);
    const kinds = new Set([...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => UNIT_STATS[u.type].label));
    said = [b.date, where?.place, where?.short, ...b.characters.filter((c) => c.side !== 'neutral').map((c) => c.name), ...kinds].filter(Boolean).join(' ');
    about.set(b.id, said);
  }
  return said;
}

/** The battles that fit what was typed, by their place in the list; all of them for nothing typed. */
export const findBattles = (typed: string): number[] => search(BATTLES.map((_, i) => i), typed, (i) => BATTLES[i].title, (i) => aboutBattle(BATTLES[i]));
