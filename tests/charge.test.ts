// Bayonet charges: farther, harder, and nobody fires back, but only for the units that make one, on their turns.
import { expect, it } from 'vitest';
import { moveOf } from '../src/engine/bonus';
import { performAction } from '../src/engine/actions';
import { endTurn, forecast } from '../src/engine/rules';
import { BATTLES } from '../src/scenario/index';
import { field, the, u } from './field';

const start = () => field(['......', '......'], [u('texans', 'union', 1, 0), u('others', 'union', 1, 1), u('foe', 'confederate', 2, 0), u('foe2', 'confederate', 2, 1)], { charges: [{ from: 1, until: 2, units: ['texans'], more: 0.25 }] });

it('a charge goes farther, hits harder and gets no fire back', () => {
  const s = start();
  const [charge, plain] = [['texans', 'foe'], ['others', 'foe2']].map(([a, b]) => forecast(s, the(s, a), the(s, b), the(s, a)));
  expect(moveOf(s, the(s, 'texans'))).toBe(moveOf(s, the(s, 'others')) + 1);
  expect(charge.maxDamage / plain.maxDamage).toBeCloseTo(1.25, 1);
  expect([charge.canCounter, plain.canCounter]).toEqual([false, true]);
  performAction(s, { unitId: 'texans', to: { x: 1, y: 0 }, then: 'attack', targetId: 'foe' });
  expect(the(s, 'texans').hp).toBe(100);
});

it('is over after its last turn, and does nothing on the turn of the enemy', () => {
  const s = start();
  endTurn(s);
  expect(moveOf(s, the(s, 'texans'))).toBe(moveOf(s, the(s, 'others')));
  s.active = 'union';
  s.turn = 3;
  expect(forecast(s, the(s, 'texans'), the(s, 'foe'), the(s, 'texans')).canCounter).toBe(true);
});

it('in the battles, is made by units that are there by then', () => {
  for (const b of BATTLES)
    for (const c of b.charges ?? [])
      for (const id of c.units) {
        const late = b.reinforcements.find((r) => r.units.some((v) => v.id === id));
        expect(b.units.some((v) => v.id === id) || (late && late.turn <= c.from), `${b.title}: ${id}`).toBe(true);
        expect(c.until).toBeLessThanOrEqual(b.turnLimit);
      }
});
