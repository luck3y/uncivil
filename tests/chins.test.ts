// The chins that flap while a giant crab is about.
import { describe, expect, it } from 'vitest';
import { BATTLES } from '../src/scenario';
import { CHINS, hasChin, talkingAt } from '../src/ui/chins';

describe('the chins', () => {
  it('are inside the portrait, and big enough to drop', () => {
    for (const [id, [left, top, right, bottom]] of Object.entries(CHINS)) {
      expect(left, id).toBeGreaterThanOrEqual(0);
      expect(right, id).toBeLessThan(49);
      expect(bottom, id).toBeLessThan(63);
      expect(right - left, id).toBeGreaterThanOrEqual(7);
      expect(bottom - top, id).toBeGreaterThanOrEqual(4);
    }
  });

  it('belong to somebody on both sides of every battle', () => {
    const without = BATTLES.flatMap((b) => (['union', 'confederate'] as const).filter((side) => !b.characters.some((c) => c.side === side && c.units?.length && hasChin(c.face ?? c.id))).map((side) => `${b.id} ${side}`));
    // the Confederate rams there have only Montgomery and Thompson, whose portraits are of another size
    expect(without).toEqual(['plum-point-1862 confederate', 'memphis-1862 confederate']);
  });
});

describe('talking', () => {
  const at = (text: string, reading?: boolean) => Array.from({ length: 500 }, (_, i) => talkingAt(text, i * 10, reading));
  const opened = (k: number[]) => k.filter((v, i) => v > 0 && !k[i - 1]).length;

  it('opens the mouth once a syllable, and shuts it when the line is over', () => {
    expect(opened(at('What is that?'))).toBe(3);
    expect(opened(at('That is by far the largest crab that I have ever seen in Virginia, sir!'))).toBe(11);
    expect(at('What is that?').at(-1)).toBe(0);
    expect(opened(at('...'))).toBe(0);
  });

  it('goes on for as long as a line is read aloud', () => {
    expect(opened(at('What is that?', true))).toBeGreaterThan(30);
  });
});
