import { describe, expect, it } from 'vitest';
import { flagshipGoal, heldBy, shortGoal } from '../src/ui/goalLine';

describe('the objectives on a phone', () => {
  it('say who holds a place, and leave the others as they are', () => {
    expect(heldBy("★ Marye's Heights (held)", 'confederate', true)).toBe("★ Marye's Heights (C)");
    expect(heldBy('★ Cemetery Hill (held)', 'union', true)).toBe('★ Cemetery Hill (U)');
    expect(heldBy('★ Henry House (capture 9/20)', 'union', true)).toBe('★ Henry House (capture 9/20)');
  });

  it('name the sides without the letters while those are off', () => {
    expect(heldBy("★ Marye's Heights (held)", 'confederate', false)).toBe("★ Marye's Heights (Conf.)");
    expect(heldBy('★ Cemetery Hill (held)', 'union', false)).toBe('★ Cemetery Hill (Union)');
    expect(shortGoal('★ Prospect Hill (Conf.)   ★ Confederates win in 18/18 turns', false)).toBe('★ Prospect Hill (Conf.) ★ Conf. win in 18 turns');
    expect(shortGoal('★ Union wins in 4/9 turns', false)).toBe('★ Union wins in 4 turns');
  });

  it('tell the player what to do about a ship that must not be lost', () => {
    expect(flagshipGoal('confederate', 'union', true)).toBe('Sink her to win');
    expect(flagshipGoal('confederate', 'confederate', true)).toBe('You lose if she sinks');
    expect(flagshipGoal('confederate', 'union', false)).toBe('Destroy them to win');
    expect(flagshipGoal('confederate', null, true)).toBe('Confederates lose if she sinks');
    expect(flagshipGoal('union', null, true)).toBe('Union loses if she sinks');
  });

  it('name that ship and what to do with her in one', () => {
    const goal = (what: string) => `★ CSS Tennessee: health 10/10   ★ ${what}   ★ Confederates win in 11/12 turns`;
    expect(shortGoal(goal('Sink her to win'), false)).toBe('★ Sink CSS Tennessee (10/10) ★ Conf. win in 11 turns');
    expect(shortGoal(goal('You lose if she sinks'), false)).toBe('★ Save CSS Tennessee (10/10) ★ Conf. win in 11 turns');
    expect(shortGoal(goal('Confederates lose if she sinks'), false)).toBe('★ CSS Tennessee: health 10/10 ★ Conf. lose if she sinks ★ Conf. win in 11 turns');
    expect(shortGoal("★ Fort Henry's guns: health 7/10   ★ Destroy them to win", false)).toBe("★ Destroy Fort Henry's guns (7/10)");
  });

  it('get shorter without losing who wins or when', () => {
    expect(shortGoal('★ Prospect Hill (C)   ★ Confederates win in 18/18 turns', true)).toBe('★ Prospect Hill (C) ★ C wins in 18 turns');
    expect(shortGoal('★ Hold out: you win in 1/13 turns', true)).toBe('★ You win in 1 turn');
    expect(shortGoal('★ Union wins in 4/9 turns', true)).toBe('★ U wins in 4 turns');
    expect(shortGoal("★ Wagons burned: 0 of 4 (Union wins)   ★ Kozlowski's Ranch (U)   ★ Union wins in 13/13 turns", true)).toBe("★ Wagons burned 0/4 ★ Kozlowski's Ranch (U) ★ U wins in 13 turns");
    expect(shortGoal('★ Win it back this turn, or lose', true)).toBe('★ Win it back this turn, or lose');
  });
});
