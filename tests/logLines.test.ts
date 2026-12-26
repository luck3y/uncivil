import { describe, expect, it } from 'vitest';
import { shownLines, unbroken } from '../src/ui/logLines';

describe('the battle log in the side panel', () => {
  const log = [['a1', 'a2'], ['b1', 'b2'], ['c1', 'c2']];

  it('begins with a whole message at the end of the log', () => {
    expect(shownLines(log, 3, 3)).toEqual(['c1', 'c2']);
    expect(shownLines(log, 2, 4)).toEqual(['b1', 'b2', 'c1', 'c2']);
  });

  it('shows every line on the way there, and what fits of a message longer than the room', () => {
    expect(shownLines(log, 1, 3)).toEqual(['a2', 'b1', 'b2']);
    expect(shownLines([['a'], ['b1', 'b2', 'b3', 'b4']], 2, 3)).toEqual(['b2', 'b3', 'b4']);
    expect(shownLines([], 0, 3)).toEqual([]);
  });
});

it('keeps a loss on the line of the word before it', () => {
  expect(unbroken('Wright attacks Sykes: -6, counter -7')).toBe('Wright attacks Sykes:\u00a0-6, counter\u00a0-7');
});
