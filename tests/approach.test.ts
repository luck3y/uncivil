import { describe, expect, it } from 'vitest';
import { strikes } from '../src/engine/approach';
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
