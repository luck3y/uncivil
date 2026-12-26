import { expect, test } from 'vitest';
import { barParts, partAt, WORDS } from '../src/ui/playBarParts';

test('the bar of a replay on a phone has Play, the two turns, the track and the speed, one after the other', () => {
  const long = 844 / 1.6; // the shortest there is
  const p = barParts(long, 48, true);
  expect(p.lead).toBeGreaterThanOrEqual(48);
  expect(p.from).toBeGreaterThanOrEqual(p.lead + 96);
  expect(p.track).toBeGreaterThan(100);
  expect(p.speedAt).toBeGreaterThan(p.from + p.track);
  expect(p.speedAt + p.speedW).toBeLessThanOrEqual(long - WORDS);
  expect([10, p.lead + 10, p.lead + 60, p.from + 50, p.speedAt + 20, long - 20].map((at) => partAt(p, 48, at))).toEqual(['play', 'back', 'on', 'track', 'speed', null]);
});

test('with a mouse the bar is as it was, and a click on its words goes nowhere', () => {
  const p = barParts(978, 40, false);
  expect(p).toMatchObject({ lead: 0, from: 94, track: 978 - 150 - 94, speedW: 0 });
  expect([10, 50, 300, 978 - 100].map((at) => partAt(p, 40, at))).toEqual(['back', 'on', 'track', null]);
});
