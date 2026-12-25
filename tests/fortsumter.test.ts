// What is said at Fort Sumter has to be true of the battle that is being played.
import { expect, it } from 'vitest';
import { createGame, endTurn, fireEvents } from '../src/engine/rules';
import { withClimate } from '../src/scenario/climate';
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

it.each([false, true])('it rains when the ships are seen in a shower, and the fires go out (historical mode: %s)', (asItWas) => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = createGame({ ...withClimate(FORT_SUMTER), asItWas }, seed);
    let said: string[] = [];
    while (s.turn < 5 || s.active !== 'union') {
      s.blaze = [{ x: 10, y: 6 }];
      said = endTurn(s).events.map((e) => e.id);
    }
    expect(said).toContain('ships');
    expect(s.sky!.weather).toBe('rain');
    expect(s.blaze).toEqual([]);
    // then the stormy night, and a clear morning
    const sky: string[] = [];
    while (s.turn < 7) {
      const turn = s.turn;
      endTurn(s);
      if (s.turn > turn) sky.push(s.sky!.weather);
    }
    expect(sky).toEqual(['storm', 'clear']);
  }
});
