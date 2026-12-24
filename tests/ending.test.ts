import { describe, expect, it } from 'vitest';
import type { GameResult } from '../src/engine/types';
import { howItEnded } from '../src/ui/ending';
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
