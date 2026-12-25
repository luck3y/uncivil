// Standing corn is cover until somebody is hit in it.
import { expect, it } from 'vitest';
import { forecast, attack } from '../src/engine/rules';
import { restoreWorks } from '../src/engine/works';
import { createGame } from '../src/engine/rules';
import { findBattle } from '../src/scenario/index';
import { field, the, u } from './field';

it('hides whoever is in it from the first hit, and is gone for the second', () => {
  const s = field(['.r..', 'ffff'], [u('foe', 'confederate', 1, 0), u('a', 'union', 0, 0), u('b', 'union', 2, 0)]);
  const before = forecast(s, the(s, 'b'), the(s, 'foe'), the(s, 'b')).maxDamage;
  const hit = attack(s, the(s, 'a'), the(s, 'foe'));
  expect(hit.cut).toEqual([{ x: 1, y: 0 }]);
  expect(s.terrain[0][1]).toBe('stubble');
  the(s, 'foe').hp = 100;
  expect(forecast(s, the(s, 'b'), the(s, 'foe'), the(s, 'b')).maxDamage).toBeGreaterThan(before);
  expect(attack(s, the(s, 'b'), the(s, 'foe')).cut).toBeUndefined();
});

it('is cut down by the fire that comes back, too', () => {
  const s = field(['.r..'], [u('foe', 'confederate', 2, 0), u('a', 'union', 1, 0)]);
  expect(attack(s, the(s, 'a'), the(s, 'foe')).cut).toEqual([{ x: 1, y: 0 }]);
});

it('stays down in a saved battle', () => {
  const antietam = findBattle('antietam-1862')!;
  const s = createGame(antietam);
  expect(s.terrain.flat().filter((t) => t === 'corn')).toHaveLength(6);
  restoreWorks(s, [{ x: 9, y: 3, terrain: 'stubble', was: 'corn' }]);
  expect(s.terrain[3][9]).toBe('stubble');
});
