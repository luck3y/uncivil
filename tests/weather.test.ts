import { describe, expect, it } from 'vitest';
import { DRY_CHANCE, RAIN_CHANCE, randomBattle } from '../src/scenario/random';

const battles = Array.from({ length: 600 }, (_, i) => randomBattle(i + 1));

describe('the weather in random battles', () => {
  it('is dry in some, wet in fewer, and neither in the snow', () => {
    const open = battles.filter((b) => !b.snow);
    expect(Math.abs(open.filter((b) => b.dryWoods).length / open.length - DRY_CHANCE)).toBeLessThan(0.06);
    expect(Math.abs(open.filter((b) => b.storm).length / open.length - RAIN_CHANCE)).toBeLessThan(0.06);
    expect(battles.filter((b) => b.dryWoods && b.storm)).toEqual([]);
    expect(battles.filter((b) => b.snow && (b.dryWoods || b.storm))).toEqual([]);
  });

  it('is told to both sides before the battle, and is the same every time', () => {
    for (const b of battles) {
      const word = b.dryWoods ? /woods are dry/ : b.storm ? /is raining/ : null;
      if (word) for (const text of [b.blurb, b.briefing.union.join(), b.briefing.confederate.join()]) expect(text).toMatch(word);
    }
    expect(randomBattle(7).storm).toEqual(battles[6].storm);
    expect(randomBattle(7).dryWoods).toBe(battles[6].dryWoods);
  });
});
