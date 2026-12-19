// Headless AI-vs-AI battles for balance testing.
//   npm run sim            -> 200 games
//   npm run sim -- 1000    -> 1000 games
//   npm run sim -- 1 -v    -> one game with a move log
//
// The AI is simple, so treat the numbers as a smoke test for big imbalances,
// not as proof the battle is fair between skilled humans.

import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { createGame, endTurn, fireEvents, strength } from '../src/engine/rules';
import type { GameState, Side, WinReason } from '../src/engine/types';
import { BULL_RUN } from '../src/scenario/bullrun';

const games = Number(process.argv[2] ?? 200);
const verbose = process.argv.includes('-v');

function playOne(seed: number): GameState {
  const state = createGame(BULL_RUN, seed);
  fireEvents(state, 'start');
  let safety = 0;
  while (!state.result && safety++ < 5000) {
    const action = nextAIAction(state);
    if (!action) {
      if (verbose) {
        console.log(`-- end of ${state.active} turn ${state.turn}: union ${strength(state, 'union')} / confederate ${strength(state, 'confederate')}`);
      }
      endTurn(state);
      continue;
    }
    performAction(state, action);
  }
  if (verbose) for (const l of state.log) console.log(l);
  return state;
}

const wins: Record<Side, number> = { union: 0, confederate: 0 };
const reasons: Record<string, number> = {};
const eventCounts: Record<string, number> = {};
let turnSum = 0;

for (let i = 0; i < games; i++) {
  const st = playOne(1000 + i);
  if (!st.result) {
    reasons['undecided'] = (reasons['undecided'] ?? 0) + 1;
    continue;
  }
  wins[st.result.winner]++;
  const k = `${st.result.winner}:${st.result.reason as WinReason}` + (st.result.reason === 'objective' ? ` (${st.result.detail.replace(' has fallen.', '')})` : '');
  reasons[k] = (reasons[k] ?? 0) + 1;
  turnSum += st.turn;
  for (const e of st.firedEvents) eventCounts[e] = (eventCounts[e] ?? 0) + 1;
  if (verbose) console.log('RESULT', st.result, 'turn', st.turn);
}

const pct = (n: number) => ((100 * n) / games).toFixed(1) + '%';
console.log(`\n${games} AI-vs-AI games of ${BULL_RUN.title}`);
console.log(`  Union wins:       ${wins.union} (${pct(wins.union)})`);
console.log(`  Confederate wins: ${wins.confederate} (${pct(wins.confederate)})`);
console.log(`  Average final turn: ${(turnSum / games).toFixed(1)}`);
console.log('  How games ended:');
for (const [k, v] of Object.entries(reasons).sort((a, b) => b[1] - a[1])) console.log(`    ${k.padEnd(44)} ${v}`);
console.log('  Dialog events seen (share of games):');
for (const ev of BULL_RUN.events) console.log(`    ${ev.id.padEnd(16)} ${pct(eventCounts[ev.id] ?? 0)}`);
