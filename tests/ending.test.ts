import { describe, expect, it } from 'vitest';
import type { GameResult } from '../src/engine/types';
import { howItEnded, lookBack } from '../src/ui/ending';
import { BATTLES } from '../src/scenario/index';
import { PAPERS } from '../src/scenario/papers';
import { field, u } from './field';
import { endTurn } from '../src/engine/rules';
import { performAction } from '../src/engine/actions';

const ended = (reason: GameResult['reason'], detail: string) => howItEnded({ winner: 'union', reason, detail }, 9, 'Union');

describe('how a battle was decided', () => {
  it('is told in a few words, and then in full', () => {
    expect(ended('objective', 'Stone Bridge has fallen.')).toBe('Union victory on turn 9: objective captured. Stone Bridge has fallen.');
    expect(ended('objective', 'Stone Bridge and Henry House have fallen.')).toContain(': objective captured.');
    expect(ended('objective', 'The wagons have been taken.')).toBe('Union victory on turn 9: objective achieved. The wagons have been taken.');
    expect(ended('rout', 'The Confederate army breaks and flees the field.')).toContain(': army broken.');
    expect(ended('annihilation', 'The Confederate army has been destroyed.')).toContain(': army destroyed.');
    expect(ended('turnLimit', 'The day ends with the field in Union hands.')).toContain(': time ran out.');
  });

  it('knows a captured place by what the rules say of it', () => {
    const s = field(['..*'], [u('a', 'union', 1, 0), u('foe', 'confederate', 0, 0)], { objectives: [{ id: 'hill', name: 'The hill', x: 2, y: 0, owner: 'confederate', capturedBy: 'union' }] });
    for (let i = 0; i < 12 && !s.result; i++) {
      if (s.active === 'union') performAction(s, { unitId: 'a', to: { x: 2, y: 0 }, then: 'capture' });
      if (!s.result) endTurn(s);
    }
    expect(howItEnded(s.result!, s.turn, 'Union')).toContain(': objective captured. The hill has fallen.');
  });
});

describe('a campaign looks back at the battle before', () => {
  it('says so when the real battle ended otherwise, for either side of every battle, and only then', () => {
    for (const b of BATTLES)
      for (const winner of ['union', 'confederate'] as const) {
        const real = PAPERS[b.id].realWinner;
        for (const side of ['union', 'confederate', null] as const) expect(lookBack(b, side, winner).includes('What really happened: '), b.id).toBe(winner !== real);
      }
  });

  it('tells who won, and what happened', () => {
    const sumter = BATTLES[0];
    const deck = PAPERS[sumter.id].history.deck;
    expect(lookBack(sumter, 'union', 'union')).toBe(`Fort Sumter was a victory. It went differently in the real war, where the Confederates won. What really happened: ${deck}`);
    expect(lookBack(sumter, 'union', 'confederate')).toBe('Fort Sumter was a defeat, but the war is not over.');
    const antietam = BATTLES.find((b) => b.id === 'antietam-1862')!;
    expect(lookBack(antietam, null, 'union')).toContain('The Union army won at Antietam. It went differently in the real war, where neither side clearly won.');
  });
});
