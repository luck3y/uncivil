import { describe, expect, it } from 'vitest';
import { shareRow } from '../src/ui/shareRow';

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

describe('buttons side by side', () => {
  const words = [80, 190, 60, 140, 130, 80, 140, 95];

  it('fill the row and no more, with room for the words of each at one size', () => {
    for (const room of [900, 1100, 1300]) {
      const { widths, k } = shareRow(words, room);
      expect(sum(widths)).toBeLessThanOrEqual(room);
      expect(sum(widths)).toBeGreaterThan(room - 30);
      widths.forEach((w, i) => expect(w).toBeGreaterThanOrEqual(words[i] * k + 38));
      expect(Math.min(...widths)).toBeGreaterThanOrEqual(100);
    }
  });

  it('keep their full lettering where there is room, and do not grow without end', () => {
    const { widths, k } = shareRow([80, 60, 95], 1300);
    expect(k).toBe(1);
    expect(widths).toEqual([180, 180, 180]);
  });
});
