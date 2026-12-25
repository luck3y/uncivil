// Five Forks: while Pickett is at the shad bake, nobody is in command.
import { expect, it } from 'vitest';
import { bonusFor, moveOf } from '../src/engine/bonus';
import { createGame } from '../src/engine/rules';
import { findBattle } from '../src/scenario/index';
import { the } from './field';

it('the Confederates are slower without their generals, and as before when they are back', () => {
  const s = createGame(findBattle('five-forks-1865')!);
  const at = (turn: number) => {
    s.turn = turn;
    return [moveOf(s, the(s, 'c_corse')), bonusFor(s, the(s, 'c_corse'))?.active, moveOf(s, the(s, 'u_gregg'))];
  };
  const before = at(9);
  expect(before[1]).toBe(true);
  for (const turn of [10, 12]) expect(at(turn)).toEqual([(before[0] as number) - 1, false, before[2]]);
  expect(at(13)).toEqual(before);
});
