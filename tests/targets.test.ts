// Whom the computer attacks: the danger, attacks planned together, bait, and what Easy leaves out.
import { expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { attackWorth, decides, exposure, isSharp, outlook, strain, strikes, together, whim } from '../src/engine/targets';
import type { Difficulty } from '../src/engine/difficulty';
import type { GameState } from '../src/engine/types';
import { field, the, u } from './field';

const open = (w: number, h: number) => Array.from({ length: h }, () => '.'.repeat(w));
const against = (s: GameState, difficulty: Difficulty) => Object.assign(s, { computer: s.active, difficulty });

it('is at its best on Normal and Hard, and when no player faces it, but not on Easy', () => {
  const s = field(open(4, 1), [u('a', 'union', 0, 0), u('b', 'confederate', 3, 0)]);
  expect(isSharp(s)).toBe(true);
  expect((['easy', 'normal', 'hard'] as const).map((d) => isSharp(against(s, d)))).toEqual([false, true, true]);
});

it('knows how far a unit can strike, over the ground that it has to cross', () => {
  const s = field(['.......', '~~~~~~~', '.......'], [u('a', 'union', 0, 0), u('guns', 'confederate', 6, 2, 'artillery')]);
  const [foot, guns] = [strikes(s, the(s, 'a')), strikes(s, the(s, 'guns'))];
  expect([foot.has('4,0'), foot.has('5,0'), foot.has('0,2')]).toEqual([true, false, false]);
  expect([guns.has('4,2'), guns.has('0,2')]).toEqual([true, false]);
});

it('counts an attack that others can finish for more, and one that they cannot for no more', () => {
  const worth = (helpers: number) => {
    const s = field(open(7, 5), [u('foe', 'confederate', 3, 2, 'infantry', 60), u('a', 'union', 2, 2), ...Array.from({ length: helpers }, (_, i) => u(`h${i}`, 'union', i, 4))]);
    return together(outlook(s, the(s, 'a')), the(s, 'foe'), 20);
  };
  expect(worth(0)).toBe(0);
  expect(worth(3)).toBeGreaterThan(0);
  expect(worth(4)).toBeGreaterThanOrEqual(worth(3));
});

it('counts who is dangerous for more than who can reach nobody', () => {
  const worth = (away: boolean) => {
    const s = field(open(12, 3), [u('rifles', 'union', 4, 1, 'sharpshooter'), u('guns', 'confederate', 6, 1, 'artillery'), u('b', 'union', away ? 11 : 5, 0)]);
    const o = outlook(s, the(s, 'rifles'));
    if (away) o.danger.set('guns', 0); // as if it had nobody in reach
    return attackWorth(o, the(s, 'guns'), the(s, 'rifles')).worth;
  };
  expect(worth(false)).toBeGreaterThan(worth(true));
});

it('finds a place more dangerous the more enemies can reach it, and less with friends beside it', () => {
  const at = (foes: number, friends: number) => {
    const s = field(open(8, 6), [u('a', 'union', 0, 2), ...Array.from({ length: foes }, (_, i) => u(`f${i}`, 'confederate', 6, i)), ...Array.from({ length: friends }, (_, i) => u(`h${i}`, 'union', 3, 3 + i))]);
    return exposure(outlook(s, the(s, 'a')), { x: 3, y: 2 });
  };
  expect(at(0, 0)).toBe(0);
  expect(at(3, 0)).toBeGreaterThan(at(1, 0));
  expect(at(3, 2)).toBeLessThan(at(3, 0));
});

it('has a whim that changes with the turn and takes nothing from the dice', () => {
  const s = field(open(4, 1), [u('a', 'union', 0, 0), u('b', 'confederate', 3, 0)]);
  const dice = s.rngState;
  const now = () => whim(s, the(s, 'a'), the(s, 'b'));
  const first = now();
  expect(now()).toBe(first);
  s.turn++;
  expect(now()).not.toBe(first);
  expect(s.rngState).toBe(dice);
});

it('does the same in a battle that was put away and taken out again', () => {
  const s = field(open(8, 5), [u('a', 'union', 1, 1), u('b', 'union', 1, 3), u('x', 'confederate', 4, 1, 'infantry', 50), u('y', 'confederate', 4, 3)]);
  nextAIAction(s);
  expect(nextAIAction(structuredClone(s))).toEqual(nextAIAction(s));
});

it('leaves the bait alone on Normal, and takes it on Easy', () => {
  const takes = (d: Difficulty) => {
    // a worn-out unit in front of a whole line, and one brigade that holds its ground, with nobody to help it
    const s = field(open(11, 7), [
      { ...u('a', 'union', 1, 3), order: { kind: 'hold', radius: 4 } },
      u('bait', 'confederate', 5, 3, 'infantry', 70),
      ...[0, 1, 2, 4, 5, 6].map((y) => u(`line${y}`, 'confederate', 6, y)),
    ]);
    return nextAIAction(against(s, d))!.then === 'attack';
  };
  expect([takes('easy'), takes('normal')]).toEqual([true, false]);
});

/** The Union is taking a hill from the Confederates; `points` are left of it. */
const hill = (points: number, more: Parameters<typeof field>[1], active: 'union' | 'confederate' = 'union') => {
  const s = field(open(9, 5), more, { objectives: [{ id: 'hill', name: 'The Hill', x: 4, y: 2, owner: 'confederate', capturedBy: 'union' }] } as never);
  s.objectives[0].capturePoints = points;
  s.active = active;
  return s;
};

it('knows when the battle hangs on a place', () => {
  const s = hill(20, [u('a', 'union', 0, 0), u('b', 'confederate', 8, 4)]);
  expect(decides(s, s.objectives[0])).toBe(false);
  s.objectives[0].capturePoints = 10;
  expect(decides(s, s.objectives[0])).toBe(true);
  // but not while there is another that it needs as well
  s.objectives.push({ ...s.objectives[0], id: 'other', x: 0, y: 4, capturePoints: 20 });
  expect(decides(s, s.objectives[0])).toBe(true);
  s.scenario = { ...s.scenario, needsAll: ['union'] };
  expect(decides(s, s.objectives[0])).toBe(false);
});

it('throws a worn-out unit at whoever is about to take the last place, at every level', () => {
  const line = [u('taker', 'union', 4, 2), u('friend', 'union', 4, 1), u('easier', 'union', 7, 4, 'infantry', 20), u('last', 'confederate', 6, 2, 'infantry', 30)];
  for (const d of ['easy', 'normal', 'hard'] as const) {
    const s = against(hill(10, line, 'confederate'), d);
    expect(nextAIAction(s)).toMatchObject({ unitId: 'last', then: 'attack', targetId: 'taker' });
  }
});

it('goes on taking a place in the face of a whole line, when that wins the battle', () => {
  const s = against(hill(10, [u('taker', 'union', 4, 2, 'infantry', 40), ...[0, 1, 2, 3, 4].map((y) => u(`f${y}`, 'confederate', 6, y))]), 'normal');
  expect(nextAIAction(s)).toMatchObject({ unitId: 'taker', then: 'capture' });
});

it('minds its losses more as its army comes close to breaking', () => {
  const s = field(open(4, 1), [u('a', 'union', 0, 0), u('b', 'confederate', 1, 0)]);
  s.scenario = { ...s.scenario, routThreshold: { union: 0.5, confederate: 0.5 } };
  const worth = () => attackWorth(outlook(s, the(s, 'a')), the(s, 'b'), the(s, 'a')).worth;
  const whole = worth();
  expect(strain(s, 'union')).toBe(0);
  s.fielded.union *= 1.8;
  expect(strain(s, 'union')).toBeGreaterThan(0.8);
  expect(worth()).toBeLessThan(whole);
});

it('does not sit and wait while the enemy gets away, though time is on its side', () => {
  const s = field(open(6, 1), [u('a', 'union', 0, 0), u('b', 'confederate', 5, 0)], { turnLimitWinner: 'union' });
  s.fielded.union *= 1.5;
  s.scenario = { ...s.scenario, routThreshold: { union: 0.5, confederate: 0.5 } };
  expect(outlook(s, the(s, 'a')).care).toBeGreaterThan(1.5);
  s.scenario = { ...s.scenario, exit: { side: 'confederate', x: 5, need: 1, what: 'The army' } as never };
  expect(outlook(s, the(s, 'a')).care).toBe(1);
});
