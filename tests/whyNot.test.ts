import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/rules';
import type { UnitType } from '../src/engine/types';
import { BATTLES } from '../src/scenario/index';
import { whyNot } from '../src/ui/whyNot';

const state = createGame(BATTLES.find((b) => b.id === 'antietam-1862')!, 1);
const one = (type: UnitType) => {
  const u = state.units.find((x) => x.type === type)!;
  return { ...u, x: 10, y: 6, moved: false };
};

describe('why a unit cannot attack an enemy', () => {
  it('says that guns are too close', () => {
    expect(whyNot(state, one('artillery'), { x: 10, y: 7 })).toBe('Too close to fire at');
  });

  it('says that guns cannot fire once they have moved, or if they are about to', () => {
    expect(whyNot(state, { ...one('artillery'), moved: true }, { x: 10, y: 8 })).toBe('Cannot fire after moving');
    expect(whyNot(state, one('artillery'), { x: 10, y: 8 }, { x: 10, y: 5 })).toBe('Cannot fire after moving');
  });

  it('says that the enemy is too far away', () => {
    expect(whyNot(state, one('artillery'), { x: 20, y: 6 })).toBe('Out of reach this turn');
    expect(whyNot(state, one('infantry'), { x: 18, y: 6 })).toBe('Out of reach this turn');
  });

  it('says that some units never attack', () => {
    expect(whyNot(state, one('ambulance'), { x: 10, y: 7 })).toBe('This unit cannot attack');
    expect(whyNot(state, one('signal'), { x: 10, y: 7 })).toBe('This unit cannot attack');
  });
});
