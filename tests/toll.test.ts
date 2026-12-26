import { describe, expect, it } from 'vitest';
import { muster, toll } from '../src/engine/toll';
import { field, the, u } from './field';

describe("what the enemy's turn cost", () => {
  const plain = Array.from({ length: 3 }, () => '......');
  const start = () => field(plain, [u('a', 'union', 0, 0), u('b', 'union', 1, 0), u('c', 'union', 2, 0), u('d', 'union', 3, 0), u('x', 'confederate', 5, 2)]);

  it('is the health lost, where the unit now stands, and the place of one that is gone', () => {
    const s = start();
    const before = muster(s, 'union');
    Object.assign(the(s, 'a'), { hp: 77, y: 1 });
    s.units = s.units.filter((v) => v.id !== 'b');
    expect(toll(before, s)).toEqual([{ x: 0, y: 1, lost: 23 }, { x: 1, y: 0, lost: null }]);
  });

  it('leaves out those who got away, those who were healed, and the enemy', () => {
    const s = start();
    the(s, 'd').hp = 50;
    const before = muster(s, 'union');
    s.units = s.units.filter((v) => v.id !== 'c');
    s.escaped.push('c');
    the(s, 'd').hp = 65;
    the(s, 'x').hp = 10;
    expect(toll(before, s)).toEqual([]);
  });
});
