import { describe, expect, it } from 'vitest';
import { atStart, flagshipGoal, heldBy, shortGoal, sideDoes } from '../src/ui/goalLine';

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

  it('leave out what the turns left say already', () => {
    expect(shortGoal('★ Fleetwood Hill: Confederates hold it   ★ Whoever holds it at night wins   ★ Confederates win in 14/14 turns', false)).toBe('★ Fleetwood Hill (Conf.) ★ Conf. win in 14 turns');
    expect(shortGoal('★ The crest: Union holds it   ★ Whoever holds it then wins   ★ Hold out: you win in 12/12 turns', false)).toBe('★ The crest (Union) ★ You win in 12 turns');
    // nobody has it, or there are no turns to go by
    expect(shortGoal('★ The crest: nobody holds it   ★ Whoever holds it at night wins', false)).toBe('★ The crest: nobody holds it ★ Whoever holds it at night wins');
    expect(shortGoal('★ The crest: Union holds it   ★ Whoever holds it at night wins', false)).toBe('★ The crest: Union holds it ★ Whoever holds it at night wins');
  });

  it('count units away and fires in fewer words', () => {
    expect(shortGoal('★ The guns and the main body: 0 of 4 away   ★ First bridge the way to the ferry   ★ Hold out: you win in 15/15 turns', false)).toBe('★ Guns and main body 0/4 away ★ First bridge the way ★ You win in 15 turns');
    expect(shortGoal("★ Lee's rear guard: 2 of 8 away   ★ Any with a star, by the west edge", false)).toBe("★ Lee's rear guard 2/8 away ★ By the west edge");
    expect(shortGoal('★ Barracks on fire: 0 (Union loses at 5)   ★ Powder in the fort: 24 shots   ★ Hold out: you win in 10/10 turns', false)).toBe('★ Barracks on fire: 0 (lose at 5) ★ Powder: 24 shots ★ You win in 10 turns');
  });

  it('have the right verb and a capital', () => {
    expect([sideDoes('union', 'hold'), sideDoes('confederate', 'hold')]).toEqual(['Union holds', 'Confederates hold']);
    expect([atStart('the courthouse'), atStart('Henry House')]).toEqual(['The courthouse', 'Henry House']);
  });

  it('get shorter without losing who wins or when', () => {
    expect(shortGoal('★ Prospect Hill (C)   ★ Confederates win in 18/18 turns', true)).toBe('★ Prospect Hill (C) ★ C wins in 18 turns');
    expect(shortGoal('★ Hold out: you win in 1/13 turns', true)).toBe('★ You win in 1 turn');
    expect(shortGoal('★ Union wins in 4/9 turns', true)).toBe('★ U wins in 4 turns');
    expect(shortGoal("★ Wagons burned: 0 of 4 (Union wins)   ★ Kozlowski's Ranch (U)   ★ Union wins in 13/13 turns", true)).toBe("★ Wagons burned 0/4 ★ Kozlowski's Ranch (U) ★ U wins in 13 turns");
    expect(shortGoal('★ Win it back this turn, or lose', true)).toBe('★ Win it back this turn, or lose');
  });
});
