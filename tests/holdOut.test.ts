// The turns left, in the list of objectives.
import { describe, expect, it } from 'vitest';
import { createGame, endTurn, holdOut } from '../src/engine/rules';
import { annihilationVersion } from '../src/scenario/annihilation';
import { BATTLES, TUTORIAL } from '../src/scenario';

describe('holding out', () => {
  it.each(BATTLES.map((b) => [b.id, b] as const))('%s: counts down to the last turn, and names whoever wins then', (_, b) => {
    const s = createGame(b, 1);
    expect(holdOut(s)).toMatchObject({ left: b.turnLimit, of: b.turnLimit });
    let last = holdOut(s)!;
    // nobody moves: the battle ends with its last turn
    for (let i = 0; !s.result && i < 200; i++) {
      last = holdOut(s)!;
      expect(last.left).toBe(b.turnLimit - s.turn + 1);
      endTurn(s);
    }
    expect(s.result?.reason).toBe('turnLimit');
    expect(last).toMatchObject({ left: 1, winner: s.result!.winner });
  });

  it('is no goal in a lesson, nor until one army is destroyed', () => {
    expect(holdOut(createGame(TUTORIAL, 1))).toBeNull();
    expect(holdOut(createGame(annihilationVersion(BATTLES[1]), 1))).toBeNull();
  });
});
