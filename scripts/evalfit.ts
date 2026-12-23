// Fits the eval bar's weights (EVAL_WEIGHTS in src/engine/eval.ts) to computer-vs-computer battles.
//   npx tsx scripts/evalfit.ts          -> 12 games of every battle
//   npx tsx scripts/evalfit.ts 30       -> 30 of each
// It ends with how well the bar reads each battle, worst first.
// After every turn it notes the measures from evalFeatures, and at the end who won. A logistic fit then finds
// the weights that best predict the winner, and it prints how often the bar points the right way, by how far
// into the battle it is. Paste the weights into EVAL_WEIGHTS.

import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { EVAL_WEIGHTS, evalFeatures } from '../src/engine/eval';
import { createGame, endTurn, fireEvents, STANDARD_RULES } from '../src/engine/rules';
import { BATTLES } from '../src/scenario/index';

const games = Number(process.argv[2] ?? 12);
type Sample = { f: number[]; y: number; at: number; battle: string };
const samples: Sample[] = [];

for (const battle of BATTLES) {
  if (battle.tutorial) continue;
  for (let g = 0; g < games; g++) {
    const state = createGame({ ...battle, advanced: [...STANDARD_RULES] }, 5000 + g);
    fireEvents(state, 'start');
    const seen: { f: number[]; at: number }[] = [];
    let safety = 0;
    while (!state.result && safety++ < 5000) {
      const action = nextAIAction(state);
      if (action) {
        performAction(state, action);
        continue;
      }
      endTurn(state);
      if (!state.result) seen.push({ f: evalFeatures(state), at: state.turn / battle.turnLimit });
    }
    if (!state.result) continue;
    const y = state.result.winner === 'union' ? 1 : 0;
    for (const s of seen) samples.push({ ...s, y, battle: battle.id });
  }
  process.stdout.write('.');
}
console.log(`\n${samples.length} positions from ${games} games of each battle`);

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
const zOf = (w: number[], f: number[]) => f.reduce((n, v, i) => n + v * w[i], 0);

function score(w: number[]) {
  let loss = 0;
  let right = 0;
  for (const s of samples) {
    const p = Math.min(1 - 1e-9, Math.max(1e-9, sigmoid(zOf(w, s.f))));
    loss -= s.y ? Math.log(p) : Math.log(1 - p);
    if ((p > 0.5 ? 1 : 0) === s.y) right++;
  }
  return { loss: loss / samples.length, right: right / samples.length };
}

// gradient descent on the log loss, no intercept: the measures already say which side they favour
const n = EVAL_WEIGHTS.length;
const w = Array<number>(n).fill(0);
const used = w.map((_, i) => samples.some((s) => Math.abs(s.f[i]) > 1e-6));
for (let it = 0; it < 4000; it++) {
  const grad = Array<number>(n).fill(0);
  for (const s of samples) {
    const e = sigmoid(zOf(w, s.f)) - s.y;
    for (let i = 0; i < n; i++) grad[i] += e * s.f[i];
  }
  for (let i = 0; i < n; i++) w[i] -= (0.5 * grad[i]) / samples.length;
}
// a measure that never came up keeps the weight it has
for (let i = 0; i < n; i++) if (!used[i]) w[i] = EVAL_WEIGHTS[i];

const now = score(EVAL_WEIGHTS);
const fit = score(w);
console.log(`current weights [${EVAL_WEIGHTS.join(', ')}]: log loss ${now.loss.toFixed(3)}, right ${(100 * now.right).toFixed(1)}%`);
console.log(`fitted  weights [${w.map((v) => v.toFixed(2)).join(', ')}]: log loss ${fit.loss.toFixed(3)}, right ${(100 * fit.right).toFixed(1)}%`);
console.log('How often the fitted bar points to the winner, by how far into the battle:');
for (const [lo, hi] of [[0, 0.25], [0.25, 0.5], [0.5, 0.75], [0.75, 2]]) {
  const part = samples.filter((s) => s.at >= lo && s.at < hi);
  const right = part.filter((s) => (sigmoid(zOf(w, s.f)) > 0.5 ? 1 : 0) === s.y).length;
  console.log(`  ${String(Math.round(lo * 100)).padStart(3)}-${hi > 1 ? 'end' : Math.round(hi * 100) + '%'}: ${(100 * right / Math.max(1, part.length)).toFixed(1)}% of ${part.length}`);
}
console.log('Each measure alone: how often its sign points to the winner, when it is not zero');
for (let i = 0; i < n; i++) {
  const part = samples.filter((s) => Math.abs(s.f[i]) > 1e-6);
  const right = part.filter((s) => (s.f[i] > 0 ? 1 : 0) === s.y).length;
  console.log(`  measure ${i + 1}: ${(100 * right / Math.max(1, part.length)).toFixed(1)}% of ${part.length}`);
}
// A battle the bar reads near 50% is one whose computer-vs-computer games look alike on the board whoever wins
// (Shiloh, Gaines' Mill, Antietam): close races for an objective that the measures here cannot call.
console.log('By battle, worst read first. Union: share of positions from Union wins. Current weights: log loss,');
console.log('how often the bar points to the winner (all / second half). Then the same for the fitted weights.');
const battleIds = [...new Set(samples.map((s) => s.battle))];
const rows = battleIds.map((id) => {
  const part = samples.filter((s) => s.battle === id);
  const late = part.filter((s) => s.at >= 0.5);
  const stat = (ws: number[], ss: Sample[]) => {
    let loss = 0;
    let right = 0;
    for (const s of ss) {
      const p = Math.min(1 - 1e-9, Math.max(1e-9, sigmoid(zOf(ws, s.f))));
      loss -= s.y ? Math.log(p) : Math.log(1 - p);
      if ((p > 0.5 ? 1 : 0) === s.y) right++;
    }
    return { loss: loss / Math.max(1, ss.length), right: (100 * right) / Math.max(1, ss.length) };
  };
  const union = part.filter((s) => s.y === 1).length / Math.max(1, part.length);
  return { id, now: stat(EVAL_WEIGHTS, part), nowLate: stat(EVAL_WEIGHTS, late), fit: stat(w, part), union };
});
rows.sort((a, b) => b.now.loss - a.now.loss);
for (const r of rows) {
  console.log(
    `  ${r.id.padEnd(26)} union ${(100 * r.union).toFixed(0).padStart(3)}%  now ${r.now.loss.toFixed(2)} ${r.now.right.toFixed(0).padStart(3)}% / ${r.nowLate.right.toFixed(0).padStart(3)}%   fitted ${r.fit.loss.toFixed(2)} ${r.fit.right.toFixed(0).padStart(3)}%`,
  );
}
