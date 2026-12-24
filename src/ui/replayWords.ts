// What a replay is called and what is said about it in the list, and the search through them.

import { difficultyName } from '../engine/difficulty';
import type { Replay } from '../replay';
import { findBattle } from '../scenario/index';
import { aboutBattle } from './battleSearch';
import { search } from './search';
import { getTimeFormat } from './settings';
import { SIDE_COLORS } from './theme';

export const titleOf = (r: Replay) => findBattle(r.battle)?.title ?? r.battle;

export const whenOf = (r: Replay) => new Date(r.when).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: getTimeFormat() === '24' ? 'h23' : 'h12' });

/** How it came out, in two or three words: for the player if there was one. */
export function outcome(r: Replay): string {
  if (!r.result) return r.crab ? 'The crab won' : 'Not finished';
  if (r.mode === 'union' || r.mode === 'confederate') return r.result.winner === r.mode ? 'Victory' : 'Defeat';
  return `${SIDE_COLORS[r.result.winner].name} won`;
}

export const played = (r: Replay): string =>
  r.mode === 'hotseat' ? 'Two players' : r.mode === 'watch' ? 'The computer played both sides' : `You led the ${SIDE_COLORS[r.mode].name}, against the computer on ${difficultyName(r.changed?.at(-1)?.[1] ?? r.difficulty)}`;

/** By the battle's name or, if none is called that, by how and when it was played, or what can be said about the battle. */
export function findReplays(list: Replay[], typed: string): Replay[] {
  return search(list, typed, titleOf, (r) => {
    const battle = findBattle(r.battle);
    const month = new Date(r.when).toLocaleString('en-US', { month: 'long' });
    return [outcome(r), whenOf(r), month, played(r), r.campaign, battle && aboutBattle(battle)].filter(Boolean).join(' ');
  });
}
