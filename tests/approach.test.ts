import { describe, expect, it } from 'vitest';
import { strikes, threats } from '../src/engine/approach';
import { UNIT_STATS } from '../src/engine/data';
import { sizeFor } from '../src/ui/screenSize';
import { field, the, u } from './field';

describe('an enemy tapped with a unit selected', () => {
  const plain = Array.from({ length: 5 }, () => '.........');

  it('is struck from where the unit stands, if it can be', () => {
    const s = field(plain, [u('a', 'union', 3, 2), u('b', 'confederate', 4, 2)]);
    expect(strikes(s, the(s, 'a')).get('b')).toEqual({ x: 3, y: 2 });
  });

  it('is struck from cover, if there is some beside it', () => {
    const woods = ['.........', '....f....', '.........', '.........', '.........'];
    const s = field(woods, [u('a', 'union', 2, 1), u('b', 'confederate', 5, 1)]);
    expect(strikes(s, the(s, 'a')).get('b')).toEqual({ x: 4, y: 1 });
  });

  it('is not offered when it is too far away', () => {
    const s = field(plain, [u('a', 'union', 0, 2), u('b', 'confederate', 8, 2)]);
    expect(strikes(s, the(s, 'a')).size).toBe(0);
  });
});

describe('what the enemy can reach', () => {
  const plain = Array.from({ length: 9 }, () => '...........');

  it('is where its units can go, and one step more for those who fight at arm\'s length', () => {
    const s = field(plain, [u('a', 'union', 0, 0), u('b', 'confederate', 5, 4)]);
    const at = threats(s, 'confederate');
    expect(at.get('9,4')).toBe(1); // three steps and a blow
    expect(at.get('10,4')).toBeUndefined();
  });

  it('counts the units, and leaves out those that the mine has stunned', () => {
    const s = field(plain, [u('a', 'union', 0, 0), u('b', 'confederate', 5, 4), u('c', 'confederate', 5, 5)]);
    expect(threats(s, 'confederate').get('7,4')).toBe(2);
    the(s, 'c').stunned = true;
    expect(threats(s, 'confederate').get('7,4')).toBe(1);
  });

  it('is only the range of the guns for artillery, which cannot move and fire', () => {
    const s = field(plain, [u('a', 'union', 0, 0), u('g', 'confederate', 5, 4, 'artillery')]);
    const at = [...threats(s, 'confederate').keys()].map((k) => k.split(',').map(Number)).map(([x, y]) => Math.abs(x - 5) + Math.abs(y - 4));
    expect(Math.min(...at)).toBe(UNIT_STATS.artillery.minRange);
    expect(Math.max(...at)).toBe(UNIT_STATS.artillery.maxRange);
  });

  it('is told of the units as they will be on their own turn, whether or not they have moved on this one', () => {
    const s = field(plain, [u('a', 'union', 0, 0), u('g', 'confederate', 5, 4, 'artillery')]);
    const before = threats(s, 'confederate');
    the(s, 'g').moved = true;
    expect(threats(s, 'confederate')).toEqual(before);
  });
});

describe('the size of the screen in the hand', () => {
  it('is less high on a phone, so that everything on it is larger', () => {
    const phone = sizeFor(844, 390);
    expect(phone.h).toBeLessThan(720);
    expect(phone.w / phone.h).toBeCloseTo(844 / 390, 1);
  });

  it('is higher on a tablet, with no empty bands', () => {
    const tablet = sizeFor(1180, 820);
    expect(tablet.w).toBe(1280);
    expect(tablet.w / tablet.h).toBeCloseTo(1180 / 820, 1);
  });

  it('leaves room under the strip on a phone held upright', () => {
    expect(sizeFor(390, 844)).toMatchObject({ w: 1280, h: 720 });
  });

  it('leaves out what a notch covers, and never less than the menus need', () => {
    const s = sizeFor(844, 390, { left: 47, right: 47 });
    expect(s.left).toBeGreaterThan(0);
    expect(s.w - s.left - s.right).toBeGreaterThanOrEqual(1275);
  });
});
