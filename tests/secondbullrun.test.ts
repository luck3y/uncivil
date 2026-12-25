// The rocks at Second Bull Run: Jackson's men at the Deep Cut run out of cartridges, and the attack is easier while it lasts.
import { expect, it } from 'vitest';
import { throwsRocks } from '../src/engine/ammo';
import { attackRange, forecast } from '../src/engine/rules';
import { findBattle } from '../src/scenario/index';
import { field, the, u } from './field';

it('men who throw rocks hit half as hard and only up close, on their turns and no others', () => {
  const s = field(['......'], [u('rocky', 'confederate', 1, 0), u('foe', 'union', 2, 0)], { firstSide: 'confederate', rocks: { from: 3, until: 4, units: ['rocky'] } });
  const hits = [2, 3, 4, 5].map((turn) => {
    s.turn = turn;
    return [throwsRocks(s, the(s, 'rocky')), forecast(s, the(s, 'rocky'), the(s, 'foe'), { x: 1, y: 0 }).maxDamage, attackRange(s, the(s, 'rocky'), { x: 1, y: 0 }).max] as const;
  });
  expect(hits.map((h) => h[0])).toEqual([false, true, true, false]);
  expect(hits[1][1]).toBeLessThan(hits[0][1] * 0.6);
  expect(hits[1][1]).toBeGreaterThan(0);
  expect(hits[1][2]).toBe(1);
  expect(hits[3]).toEqual(hits[0]);
  s.turn = 3;
  expect(throwsRocks(s, the(s, 'foe'))).toBe(false);
});

it("it is Jackson's own division that does", () => {
  const b = findBattle('second-bull-run-1862')!;
  expect(b.rocks!.units.every((id) => b.units.some((v) => v.id === id && v.side === 'confederate'))).toBe(true);
  expect(b.rocks!.until).toBeLessThan(b.turnLimit);
});
