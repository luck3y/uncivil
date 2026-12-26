import { describe, expect, it } from 'vitest';
import { heldBy, shortGoal } from '../src/ui/goalLine';

describe('the objectives on a phone', () => {
  it('say by a letter who holds a place, and leave the others as they are', () => {
    expect(heldBy("★ Marye's Heights (held)", 'confederate')).toBe("★ Marye's Heights (C)");
    expect(heldBy('★ Cemetery Hill (held)', 'union')).toBe('★ Cemetery Hill (U)');
    expect(heldBy('★ Henry House (capture 9/20)', 'union')).toBe('★ Henry House (capture 9/20)');
  });

  it('get shorter without losing who wins or when', () => {
    expect(shortGoal('★ Prospect Hill (C)   ★ Confederates win in 18/18 turns')).toBe('★ Prospect Hill (C) ★ C wins in 18 turns');
    expect(shortGoal('★ Hold out: you win in 1/13 turns')).toBe('★ You win in 1 turn');
    expect(shortGoal('★ Union wins in 4/9 turns')).toBe('★ U wins in 4 turns');
    expect(shortGoal("★ Wagons burned: 0 of 4 (Union wins)   ★ Kozlowski's Ranch (U)   ★ Union wins in 13/13 turns")).toBe("★ Wagons burned 0/4 ★ Kozlowski's Ranch (U) ★ U wins in 13 turns");
    expect(shortGoal('★ Win it back this turn, or lose')).toBe('★ Win it back this turn, or lose');
  });
});
