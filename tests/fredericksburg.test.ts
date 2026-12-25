// The bridges at Fredericksburg: built under fire from the town, by the computer and as it was, before the main attack.
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { nextHistoricalAction } from '../src/engine/history';
import { createGame, endTurn, STANDARD_RULES, toBridge } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { findBattle } from '../src/scenario/index';

const ID = 'fredericksburg-1862';
const start = (asItWas?: boolean) => createGame({ ...findBattle(ID)!, advanced: [...STANDARD_RULES], asItWas }, 1);
const until = (s: GameState, turn: number, next: (s: GameState) => ReturnType<typeof nextAIAction>) => {
  while (!s.result && s.turn < turn) {
    for (let n = 0, a = next(s); a && !s.result && n < 200; n++, a = next(s)) performAction(s, a);
    endTurn(s);
  }
};

it('starts with two bridges to build, and nobody in the town but the men from Mississippi', () => {
  const s = start();
  expect(toBridge(s)).toHaveLength(4);
  expect(s.units.filter((u) => u.side === 'union' && u.x < 18)).toEqual([]);
  expect(s.units.filter((u) => u.side === 'confederate' && u.x > 12).map((u) => u.leader).sort()).toEqual(['Brig. Gen. William Barksdale', 'Col. Benjamin Humphreys', 'Lt. Col. John Fiser']);
});

it('the computer builds both, each crew its own, and its men cross', () => {
  const s = start();
  until(s, 8, nextAIAction);
  expect(toBridge(s)).toEqual([]);
  expect(s.units.filter((u) => u.side === 'union' && u.x < 16 && u.y < 7).length).toBeGreaterThan(2);
});

it('as it was, they are shot at and done on the evening of December 11', () => {
  const s = start(true);
  until(s, 4, nextHistoricalAction);
  expect(toBridge(s)).toEqual([]);
  for (const id of ['u_engineers', 'u_engineers2']) {
    const u = s.units.find((v) => v.id === id)!;
    expect(u.hp, id).toBeLessThan(u.start!);
  }
});
