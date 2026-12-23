// Headless AI-vs-AI battles for balance testing.
//   npm run sim            -> 200 games
//   npm run sim -- 1000    -> 1000 games
//   npm run sim -- 1 -v    -> one game with a move log
//   npm run sim -- 200 shiloh -> another battle, by the start of its id
//   npm run sim -- 200 shiloh --advanced -> with every advanced rule
//   npm run sim -- 200 shiloh --advanced=zoc -> with only these of them (ids from ADVANCED_RULES in rules.ts)
//   npm run sim -- 200 shiloh --plain -> with none, not even the standard ones
//
// The AI is simple, so treat the numbers as a smoke test for big imbalances,
// not as proof the battle is fair between skilled humans.

import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { evaluate } from '../src/engine/eval';
import { reprisalVersion } from '../src/scenario/reprisal';
import { ADVANCED_RULES, createGame, endTurn, fireEvents, ruleList, STANDARD_RULES, strength } from '../src/engine/rules';
import type { GameState, Side, WinReason } from '../src/engine/types';
import { BATTLES } from '../src/scenario/index';

const games = Number(process.argv[2] ?? 200);
const verbose = process.argv.includes('-v');
const flag = process.argv.find((a) => a === '--advanced' || a.startsWith('--advanced='));
const advanced = flag === '--advanced' ? ADVANCED_RULES.map((r) => r.id) : flag ? ruleList(flag.slice('--advanced='.length).split(',')) : process.argv.includes('--plain') ? [] : [...STANDARD_RULES];
if (flag && !advanced.length) throw new Error(`No such rule. Try: ${ADVANCED_RULES.map((r) => r.id).join(', ')}`);
const name = process.argv.slice(3).find((a) => !a.startsWith('-'));
const found = name ? BATTLES.find((b) => b.id.startsWith(name)) : BATTLES[0];
if (!found) throw new Error(`No battle called ${name}. Try: ${BATTLES.map((b) => b.id).join(', ')}`);
const ruled = advanced.length ? { ...found, advanced } : found;
const battle = advanced.includes('reprisal') ? reprisalVersion(ruled) : ruled;

function playOne(seed: number): GameState {
  const state = createGame(battle, seed);
  fireEvents(state, 'start');
  let safety = 0;
  while (!state.result && safety++ < 5000) {
    const action = nextAIAction(state);
    if (!action) {
      if (verbose) {
        const bar = Math.round(((evaluate(state) + 1) / 2) * 100);
        console.log(`-- end of ${state.active} turn ${state.turn}: union ${strength(state, 'union')} / confederate ${strength(state, 'confederate')}, eval bar Union ${bar}%`);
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
console.log(`\n${games} AI-vs-AI games of ${battle.title}`);
console.log(`  Union wins:       ${wins.union} (${pct(wins.union)})`);
console.log(`  Confederate wins: ${wins.confederate} (${pct(wins.confederate)})`);
console.log(`  Average final turn: ${(turnSum / games).toFixed(1)}`);
console.log('  How games ended:');
for (const [k, v] of Object.entries(reasons).sort((a, b) => b[1] - a[1])) console.log(`    ${k.padEnd(44)} ${v}`);
console.log('  Dialog events seen (share of games):');
for (const ev of battle.events) console.log(`    ${ev.id.padEnd(16)} ${pct(eventCounts[ev.id] ?? 0)}`);
