// How well the eval bar foretells computer-vs-computer battles: the board's score alone (src/engine/eval.ts), and playing
// the battle on (src/engine/lookahead.ts), at an early, a middle and a late moment of each.
//   npx tsx scripts/lookahead.ts            -> 2 games of every battle, 16 played on from each moment: many minutes
//   npx tsx scripts/lookahead.ts 5 16 0 7   -> 5 games, 16 played on, only the first of 7 parts, to run the parts side by side
//   ... 70000 out.jsonl                     -> with another seed, each moment also written to a file

import { appendFileSync } from 'node:fs';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { evaluate } from '../src/engine/eval';
import { playOn, toPlayOn, unionShare } from '../src/engine/lookahead';
import { createGame, endTurn, fireEvents, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { BATTLES } from '../src/scenario/index';

const [games = 2, ahead = 16, part = 0, parts = 1, seed = 70000] = process.argv.slice(2, 7).map(Number);
const file = process.argv[7];
const rows: { third: number; union: number; board: number; played: number }[] = [];
let job = 0;
for (const battle of BATTLES) {
  for (let g = 0; g < games; g++) {
    if (job++ % parts !== part) continue;
    const state = createGame({ ...battle, advanced: [...STANDARD_RULES] }, seed + g * 7919);
    fireEvents(state, 'start');
    const seen: { state: GameState; board: number }[] = [];
    for (let i = 0; i < 5000 && !state.result; i++) {
      const a = nextAIAction(state);
      if (a) {
        performAction(state, a);
        continue;
      }
      endTurn(state);
      if (!state.result) seen.push({ state: structuredClone(toPlayOn(state)), board: (evaluate(state) + 1) / 2 });
    }
    if (!state.result) continue;
    const union = state.result.winner === 'union' ? 1 : 0;
    for (let third = 0; third < 3; third++) {
      const from = Math.floor((seen.length * third) / 3);
      const count = Math.floor((seen.length * (third + 1)) / 3) - from;
      if (!count) continue;
      const at = from + ((g * 31 + third * 17 + BATTLES.indexOf(battle)) % count);
      let wins = 0;
      for (let k = 1; k <= ahead; k++) {
        const game = playOn(seen[at].state, k);
        let step = game.next();
        while (!step.done) step = game.next();
        wins += unionShare(step.value);
      }
      const row = { third, union, board: seen[at].board, played: (wins + 0.5) / (ahead + 1) };
      rows.push(row);
      if (file) appendFileSync(file, `${JSON.stringify({ battle: battle.id, g, at, ...row })}\n`);
    }
  }
}
const read = (of: typeof rows, key: 'board' | 'played') => {
  const right = of.filter((r) => r[key] > 0.5 === (r.union === 1)).length / of.length;
  const loss = of.reduce((n, r) => n - Math.log(Math.max(0.005, r.union ? r[key] : 1 - r[key])), 0) / of.length;
  return `${(100 * right).toFixed(1).padStart(5)}% right, log loss ${loss.toFixed(3)}`;
};
for (const [name, of] of [['all', rows], ...['early', 'middle', 'late'].map((n, i) => [n, rows.filter((r) => r.third === i)] as const)] as [string, typeof rows][]) {
  if (of.length) console.log(`${name.padEnd(7)} ${String(of.length).padStart(4)}   the board: ${read(of, 'board')}   played on: ${read(of, 'played')}`);
}
