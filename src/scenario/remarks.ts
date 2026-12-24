// What a commander now and then says in any battle, apart from its own events. All of it is made up.

import { commanderOf } from '../engine/bonus';
import { fights, strength } from '../engine/rules';
import type { DialogLine, GameState } from '../engine/types';

/** Battles where somebody says it, or its like, anyway: Cheatham at Perryville, Sigel at Second Bull Run. */
const SAID_THERE = ['perryville-1862', 'second-bull-run-1862'];

/**
 * At the start of a Confederate turn, once in four when there are half as many Yankees again as there are of them: a commander on the field notices. It goes by the
 * battle's dice without using one up, so a replay has it at the same moment.
 */
export function remark(state: GameState): DialogLine | null {
  const { scenario, active, turn, rngState } = state;
  if (active !== 'confederate' || turn < 2 || scenario.tutorial || SAID_THERE.includes(scenario.id)) return null;
  if (strength(state, 'union') < 1.5 * strength(state, 'confederate') || rngState % 4) return null;
  const there = [...new Set(state.units.filter((u) => u.side === active && fights(u)).map((u) => commanderOf(state, u)?.id))].filter((id) => id !== undefined);
  if (!there.length) return null;
  return { speaker: there[(rngState >>> 2) % there.length], text: 'For a few Yankees, that is a lot of Yankees.', to: '' };
}
