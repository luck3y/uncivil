// What is said of the fort's first shot depends on what it was fired at, and is said once.
import { expect, it } from 'vitest';
import { createGame, fireEvents } from '../src/engine/rules';
import { FORT_SUMTER } from '../src/scenario/fortsumter';

const said = (...targets: string[]) => {
  const s = createGame(FORT_SUMTER);
  const unit = (id: string) => s.units.find((u) => u.id === id)!;
  return targets.map((id) => JSON.stringify(fireEvents(s, 'afterAction', { kind: 'attack', unit: unit('u_doubleday'), target: unit(id) })));
};

it('the first shot only bounces off the Iron Battery', () => {
  const [iron, after] = said('c_iron', 'c_moultrie');
  expect(iron).toContain('It bounced off their Iron Battery');
  expect(after).not.toContain('first shot');
  const [other, then] = said('c_moultrie', 'c_iron');
  expect(other).toContain('first shot for the Union');
  expect(other).not.toContain('bounced');
  expect(then).not.toContain('first shot');
});
