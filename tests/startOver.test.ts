// A random name for a new player, and what goes with a profile that is deleted.

import { beforeEach, describe, expect, it } from 'vitest';
import { addProfile, badName, currentProfile, NAME_MAX, setProfile } from '../src/profiles';
import { randomName, randomNames } from '../src/randomName';
import { deleteProfile, newProfile } from '../src/saves';

beforeEach(() => {
  localStorage.clear();
  setProfile(null);
  localStorage.clear();
});

const stored = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).sort((a, b) => a.localeCompare(b));

describe('a random name', () => {
  it('always fits, and there are plenty', () => {
    const all = randomNames();
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBeGreaterThan(80);
    for (const n of all) expect(n.length, n).toBeLessThanOrEqual(NAME_MAX);
  });

  it('is another each time, and never one that somebody here has', () => {
    const [first, second, ...rest] = randomNames();
    for (const n of rest.slice(0, 5)) addProfile(n);
    let now = first;
    for (let i = 0; i < 300; i++) {
      const next = randomName(now);
      expect(next).not.toBe(now);
      expect(badName(next)).toBeNull();
      now = next;
    }
    expect(randomNames()).toContain(second);
  });
});

describe('deleting a profile', () => {
  const menu = { scene: { isSleeping: () => false } } as unknown as Parameters<typeof newProfile>[0];

  it('takes all that is its own, and leaves the sound, the colors and the keys', () => {
    newProfile(menu, 'Ann');
    const id = currentProfile()!.id;
    for (const key of ['options', 'replays', 'told', 'campaign', 'medals', 'honors', 'battle']) localStorage.setItem(`uncivil.${key}@${id}`, '{}');
    const shared = ['uncivil.colorFilter', 'uncivil.keys', 'uncivil.music', 'uncivil.volume.music'];
    for (const key of shared) localStorage.setItem(key, 'x');
    deleteProfile(menu);
    expect(stored().filter((k) => k.includes('@'))).toEqual([]);
    expect(stored()).toEqual(expect.arrayContaining(shared));
    expect(currentProfile()).toBeNull();
  });
});
