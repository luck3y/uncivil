// The real battle's figures in the battle summary.
import { describe, expect, it } from 'vitest';
import { REAL, realShare, sourcesOf } from '../src/engine/casualties';
import { PAPERS } from '../src/scenario/papers';

const SIDES = ['union', 'confederate'] as const;

describe('the strength lost in the real battle', () => {
  it.each([
    ['fort-donelson-1862', 'confederate', 13846 / 16171],
    ['fort-sumter-1861', 'union', 0],
    ['fort-henry-1862', 'union', 40 / 15000], // "about 40"
    ['fort-fisher-1865', 'confederate', 1], // all who were not hit were captured
  ] as const)('%s, %s', (id, side, share) => expect(realShare(id, side)).toBeCloseTo(share, 5));

  it('takes the middle of a range', () => {
    const [id, side] = Object.keys(REAL).flatMap((b) => SIDES.map((s) => [b, s] as const)).find(([b, s]) => /4,500 to 6,252/.test(String(REAL[b].losses[s].total)))!;
    expect(realShare(id, side)).toBeCloseTo(5376 / REAL[id].strength[side].men, 5);
  });

  it('is known for every battle, and never more than the army', () => {
    for (const id of Object.keys(REAL)) for (const s of SIDES) {
      const share = realShare(id, s);
      expect(share, `${id} ${s}`).not.toBeNull();
      expect(share! >= 0 && share! <= 1, `${id} ${s}: ${share}`).toBe(true);
    }
  });
});

it('every source that a note names is a link', () => {
  for (const [id, { note }] of Object.entries(REAL)) {
    const links = sourcesOf(id, PAPERS[id]?.wikipedia);
    const named = ['Wikipedia', 'American Battlefield Trust', 'National Park Service'].filter((n) => note.includes(n));
    expect(named.length, id).toBeGreaterThan(0);
    expect(links.map((l) => note.slice(l.at, l.at + l.length).replace(' article', '')).sort(), id).toEqual(named.sort());
    for (const l of links) expect(l.url).toMatch(/^https:/);
  }
});
