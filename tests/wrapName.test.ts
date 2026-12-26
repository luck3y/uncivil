import { describe, expect, it } from 'vitest';
import { cut, plainName, wrapName } from '../src/ui/wrapName';

const upTo = (n: number) => (s: string) => s.length <= n;

describe('names in lists of one size', () => {
  it('breaks a name that is too long at its first comma, and leaves one that fits', () => {
    expect(wrapName('Cavalry Corps', upTo(20), upTo(26))).toEqual({ first: 'Cavalry Corps', more: [] });
    expect(wrapName('Cavalry Corps, Army of the Ohio', upTo(20), upTo(26))).toEqual({ first: 'Cavalry Corps', more: ['Army of the Ohio'] });
    expect(wrapName('1st Division, Cavalry Corps, Army of the Potomac', upTo(20), upTo(26))).toEqual({ first: '1st Division', more: ['Cavalry Corps, Army of the', 'Potomac'] });
  });

  it('breaks between words where there is no comma to break at, and never gives a line that does not fit', () => {
    expect(wrapName('Army of Northeastern Virginia', upTo(20), upTo(26))).toEqual({ first: 'Army of Northeastern', more: ['Virginia'] });
    expect(wrapName('Ambulances of the Third Division, Army', upTo(20), upTo(26)).first).toBe('Ambulances of the');
    const long = wrapName('Unpronounceableregiment of a great many words that go on and on and on, and on again', upTo(12), upTo(14));
    expect([long.first.length <= 12, long.more.length, long.more.every(upTo(14))]).toEqual([true, 2, true]);
  });

  it('leaves the rank out, and cuts what is too long', () => {
    expect(['Brig. Gen. Thomas Meagher', 'Lt. Col. Benjamin Compton', 'Flag Officer Andrew Foote', 'Sumner'].map(plainName)).toEqual(['Thomas Meagher', 'Benjamin Compton', 'Andrew Foote', 'Sumner']);
    expect(cut('Thomas Meagher', upTo(9))).toBe('Thomas M…');
  });
});
