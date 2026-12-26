import { expect, test } from 'vitest';
import { barsOf, DIGIT } from '../src/ui/digits';

const drawn = (n: number) => {
  const { bars, w } = barsOf(n);
  const rows = Array.from({ length: DIGIT.h }, () => Array.from({ length: w }, () => '.'));
  for (const [x, y, bw, bh] of bars) for (let j = y; j < y + bh; j++) for (let i = x; i < x + bw; i++) rows[j][i] = '#';
  return rows.map((r) => r.join('')).join('\n');
};

test('every digit differs from every other by a whole gap at least', () => {
  const all = Array.from({ length: 10 }, (_, n) => drawn(n));
  for (let a = 0; a < 10; a++) for (let b = a + 1; b < 10; b++) expect([...all[a]].filter((c, i) => c !== all[b][i]).length, `${a} and ${b}`).toBeGreaterThanOrEqual(4);
});

test('an 8 is open in both halves', () => {
  const rows = drawn(8).split('\n');
  for (const y of [2, 3, 6, 7]) expect(rows[y]).toBe('##...##');
});

test('two digits stand side by side', () => {
  expect(barsOf(10).w).toBe(15);
  for (const [x, y, w, h] of barsOf(10).bars) expect(x >= 0 && y >= 0 && x + w <= 15 && y + h <= DIGIT.h).toBe(true);
});
