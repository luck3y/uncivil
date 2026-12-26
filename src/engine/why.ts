// Why the eval bar stands where it does, in words: how the battles that the computer played on from here ended, and
// what there is to see on the field.

import { UNIT_STATS } from './data';
import type { End } from './lookahead';
import { armyLeft, hasFallen, canRout, comingArrivals, contestHolder, fights, inLine, manhattan, shareLeft, strength, wholePercent } from './rules';
import type { GameState, Side } from './types';

const SIDES: Side[] = ['union', 'confederate'];
const ARMY: Record<Side, string> = { union: 'Union', confederate: 'Confederate' };
const THEY: Record<Side, string> = { union: 'the Union', confederate: 'the Confederates' };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** How the battles played on went, for the side that won most of them. */
function played(ends: End[]): string {
  const wins = (s: Side) => ends.filter((e) => e.winner === s);
  const lead: Side = wins('union').length >= wins('confederate').length ? 'union' : 'confederate';
  const won = wins(lead);
  const share = won.length === ends.length ? 'every time' : `${won.length} times`;
  const ways = new Map<string, number[]>();
  for (const e of won) ways.set(e.how, [...(ways.get(e.how) ?? []), e.turn]);
  const usual = [...ways].sort((a, b) => b[1].length - a[1].length)[0];
  const how = usual ? ` Usually this decided it, about turn ${usual[1].sort((a, b) => a - b)[Math.floor(usual[1].length / 2)]}: ${usual[0]}` : '';
  return `The computer has played this battle on from here ${ends.length} times, for both sides. ${cap(THEY[lead])} won ${share}.${how}`;
}

/** The objectives that are being taken, or whose defenders are outnumbered, as eval.ts sees them. */
function pressed(state: GameState): string[] {
  const near = (side: Side, o: { x: number; y: number }, takers: boolean) =>
    state.units.filter((u) => u.side === side && fights(u) && (!takers || UNIT_STATS[u.type].canCapture) && manhattan(u, o) <= 3).reduce((n, u) => n + u.hp, 0);
  return state.objectives
    .filter((o) => o.owner !== o.capturedBy || hasFallen(state, o))
    .flatMap((o) => {
      if (o.owner === o.capturedBy) return [`${o.name} has fallen.`];
      if (o.capturePoints < 20) return [`${o.name}: ${THEY[o.capturedBy]} ${o.capturedBy === 'union' ? 'has' : 'have'} taken ${Math.round((1 - o.capturePoints / 20) * 100)}% of it.`];
      return near(o.capturedBy, o, true) > near(o.owner, o, false) ? [`${o.name}: more ${ARMY[o.capturedBy]} than ${ARMY[o.owner]} troops are near it.`] : [];
    })
    .slice(0, 2);
}

/** When an army breaks, and how much more it can lose before that: in health, and in units as strong as its average one now. */
export function breakingPoint(state: GameState, side: Side): string {
  const below = state.scenario.routThreshold[side];
  if (!below) return 'Will not break or rout';
  const left = strength(state, side);
  const army = armyLeft(state, side);
  const lose = Math.max(0, army.left - below * army.of);
  const units = state.units.filter((u) => u.side === side && inLine(u, state.scenario)).length;
  const health = Math.max(1, Math.ceil(lose / 10));
  const average = Math.max(1, Math.round((lose * units) / Math.max(1, left)));
  const waits = canRout(state, side) ? '' : '\nNot before all of its men are up';
  return `Will break or rout below ${Math.round(below * 100)}%\nAbout ${health} more health, or ${average} average unit${average === 1 ? '' : 's'}${waits}`;
}

/** `ends`: of the battles played on, or null while there are none. */
export function why(state: GameState, ends: readonly End[] | null): string[] {
  const sc = state.scenario;
  const out = [`${ends?.length ? played([...ends]) : 'So far this goes only by what is on the field.'}\n`];
  out.push(
    SIDES.map((s) => {
      const left = wholePercent(shareLeft(state, s));
      return `${ARMY[s]} army: ${left}% left${sc.annihilation ? '' : `, breaks below ${Math.round(sc.routThreshold[s] * 100)}%`}.`;
    }).join('\n'),
  );
  if (!sc.annihilation) out.push(...pressed(state));
  // only what the arrows on the map tell too
  for (const s of SIDES) {
    const coming = comingArrivals(state).filter((a) => a.side === s);
    const n = coming.reduce((k, a) => k + a.units.length, 0);
    const turns = Math.min(...coming.map((a) => a.turns));
    if (n) out.push(`${n} more ${ARMY[s]} unit${n === 1 ? '' : 's'} on the way, ${turns < 1 ? 'due this turn' : `the first in ${turns} turn${turns === 1 ? '' : 's'}`}.`);
  }
  if (!sc.annihilation) {
    const holder = sc.contest ? contestHolder(state) : null;
    const does = (s: Side) => `${THEY[s]} ${s === 'union' ? 'does' : 'do'}`;
    out.push(sc.contest ? `Whoever holds ${sc.contest.name} after turn ${sc.turnLimit} wins. ${holder ? `Now ${does(holder)}.` : 'Now nobody does.'}` : `If nobody has won by the end of turn ${sc.turnLimit}, ${does(sc.turnLimitWinner)}.`);
  }
  return out;
}
