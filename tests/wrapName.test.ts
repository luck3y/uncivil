import { describe, expect, it } from 'vitest';
import { cut, plainName, tell, tellName, titleName, wrapName } from '../src/ui/wrapName';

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

describe('the telling word of a name', () => {
  it('goes large, with what others have too under it', () => {
    expect(tell('Army of the Mississippi')).toEqual({ main: 'Mississippi', common: 'Army of the' });
    expect(tell('Army of Tennessee')).toEqual({ main: 'Tennessee', common: 'Army of' });
    expect(tell('Garrison of Fort Henry')).toEqual({ main: 'Fort Henry', common: 'Garrison of' });
    expect(tell('1st Division, II Corps')).toEqual({ main: 'II Corps', common: '1st Division' });
    expect(tellName('District of Cairo', () => true, () => true)).toEqual({ first: 'Cairo', more: ['District of'] });
  });

  it('stays where it is when it comes first', () => {
    for (const name of ['River Defense Fleet', "Hood's Division", 'II Corps', 'Western Army']) expect(tell(name)).toEqual({ main: name, common: '' });
  });
});

describe('the name at the head of a page', () => {
  const short = (s: string) => s.length < 15;

  it('is whole where it fits, and never breaks off at "Army of the"', () => {
    expect(titleName('Army of the Cumberland', () => true, () => true)).toEqual({ first: 'Army of the Cumberland', more: [] });
    expect(titleName('Army of the Cumberland', short, () => true)).toEqual({ first: 'Cumberland', more: ['Army of the'] });
  });

  it('puts a corps over its army', () => {
    expect(titleName('Cavalry Corps, Army of the Ohio', short, () => true)).toEqual({ first: 'Cavalry Corps', more: ['Army of the Ohio'] });
  });
});
