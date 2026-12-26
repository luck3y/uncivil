// What a replay is called and what is said about it in the list, and the search through them.

import { difficultyName } from '../engine/difficulty';
import { ADVANCED_RULES, LOOSE_RULES, STANDARD_RULES, VIEW_RULES } from '../engine/rules';
import type { Replay } from '../replay';
import { findBattle } from '../scenario/index';
import { aboutBattle } from './battleSearch';
import { search } from './search';
import { getTimeFormat } from './settings';
import { SIDE_COLORS } from './theme';

export const titleOf = (r: Replay) => findBattle(r.battle)?.title ?? r.battle;

export const whenOf = (r: Replay) => new Date(r.when).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: getTimeFormat() === '24' ? 'h23' : 'h12' });

/** How it came out, in a few words: for the player if there was one. */
export function outcome(r: Replay): string {
  if (!r.result) return r.crab ? 'The crab won' : 'Not finished';
  if (r.mode === 'union' || r.mode === 'confederate') return r.result.winner === r.mode ? 'Victory' : 'Defeat';
  return r.result.winner === 'union' ? 'The Union won' : 'The Confederates won';
}

export const played = (r: Replay): string =>
  r.mode === 'hotseat' ? 'Two players' : r.mode === 'watch' ? 'The computer played both sides' : `You led the ${SIDE_COLORS[r.mode].name}, against the computer on ${difficultyName(r.changed?.at(-1)?.[1] ?? r.difficulty)}`;

/** What it was fought under, a line each: its campaign, a unit won in the battle before, and the rules that were not the usual ones. */
export function foughtUnder(r: Replay): string[] {
  const names = (ids: readonly string[]) => ADVANCED_RULES.filter((a) => ids.includes(a.id)).map((a) => a.name).join(', ');
  const usual: readonly string[] = [...STANDARD_RULES, ...VIEW_RULES, ...LOOSE_RULES];
  const advanced = names(r.advanced.filter((id) => !usual.includes(id)));
  const off = names(STANDARD_RULES.filter((id) => !r.advanced.includes(id)));
  const bonus = (r.extra ?? []).map((u) => `${u.name} (${SIDE_COLORS[u.side].name})`);
  return [
    r.campaign ? `Campaign: ${r.campaign}` : 'A single battle, not in a campaign',
    bonus.length ? `Bonus unit${bonus.length > 1 ? 's' : ''}: ${bonus.join(', ')}` : r.campaign ? 'No bonus unit' : '',
    `Advanced rules: ${advanced || 'none'}`,
    off && `Standard rules not in use: ${off}`,
    r.historical ? 'Historical mode' : '',
    r.annihilation ? 'Annihilation' : '',
    r.crab ? 'With a giant crab' : '',
  ].filter(Boolean);
}

/** By the battle's name or, if none is called that, by how and when it was played, or what can be said about the battle. */
export function findReplays(list: Replay[], typed: string): Replay[] {
  return search(list, typed, titleOf, (r) => {
    const battle = findBattle(r.battle);
    const month = new Date(r.when).toLocaleString('en-US', { month: 'long' });
    return [outcome(r), whenOf(r), month, played(r), ...foughtUnder(r).filter((s) => !/none$|^No |^A single/.test(s)), battle && aboutBattle(battle)].filter(Boolean).join(' ');
  });
}
