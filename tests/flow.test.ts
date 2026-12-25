// A text that runs around a picture in its corner.
import { describe, expect, it } from 'vitest';
import { flow } from '../src/ui/flow';

const wide = (s: string) => s.length; // letters that are all as wide as each other
const TEXT = 'The guns on the ridge fire all morning.\n\nThen the infantry goes forward, in three long lines, over the open field.';

describe('Text around a picture', () => {
  const lines = flow(TEXT, wide, 24, 8, 4);

  it('leaves room beside the picture, and none below it', () => {
    lines.forEach((l, i) => expect(l.startsWith('\u00a0'.repeat(8)), l).toBe(i < 4));
  });

  it('fits its room, and loses no word', () => {
    for (const l of lines) expect(l.length).toBeLessThanOrEqual(24);
    expect(lines.join(' ').split(/\s+/).filter(Boolean)).toEqual(TEXT.split(/\s+/));
  });

  it('keeps the empty line between paragraphs', () => {
    expect(lines.filter((l) => !l.trim())).toHaveLength(1);
  });
});
