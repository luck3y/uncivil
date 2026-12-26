// The flags of the Units screen: which formation had which, and on which day.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findBattle } from '../src/scenario';
import { flagOf, FRAMES } from '../src/scenario/flags';
import { formations, type Formation } from '../src/scenario/orderOfBattle';

const the = (full: string, side: Formation['side'], army?: string) => formations().find((f) => f.full === full && f.side === side && (!army || f.army === army))!;
const at = (f: Formation, id: string) => flagOf(f, findBattle(id)).frame;

describe('flags', () => {
  it('are on the sheet in the order that it was put together, with room for all', () => {
    const script = readFileSync('art/pixellab/build_standards.py', 'utf8');
    const names = [.../names = \[([^\]]+)\]/.exec(script)![1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(names).toEqual([...FRAMES]);
    const png = readFileSync('src/assets/flags/standards.png');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1320, 100 * Math.ceil(FRAMES.length / 10)]); // 128x96 each, with a clear edge of 2 round it
  });

  it('are known for every formation, and say what they are unless they are the national one', () => {
    for (const f of formations()) {
      const { frame, said, badge, color } = flagOf(f);
      expect(FRAMES, f.full).toContain(frame);
      if (frame !== 'union' && frame !== 'confederate') expect(said, `${f.full}: ${frame}`).toBeTruthy();
      expect(!!badge, f.full).toBe(!!color);
    }
  });

  it('are the badge of the corps for the Union, in the color of the division', () => {
    expect(flagOf(the('II Corps', 'union'))).toMatchObject({ frame: 'headquarters', badge: 'trefoil', color: 'white' });
    expect(flagOf(the('1st Division, II Corps', 'union'))).toMatchObject({ frame: 'blank', badge: 'trefoil', color: 'red' });
    expect(flagOf(the('2nd Division, II Corps', 'union'))).toMatchObject({ frame: 'blue', badge: 'trefoil', color: 'white' });
    expect(flagOf(the("Barlow's 4th Brigade", 'union'))).toMatchObject({ frame: 'white-4', badge: 'trefoil', color: 'red' });
  });

  it('are not older than they were', () => {
    expect(at(the('II Corps', 'union'), 'antietam-1862')).toBe('union');
    expect(at(the('II Corps', 'union'), 'gettysburg-1863')).toBe('headquarters');
    expect(at(the('Army of the Potomac', 'union'), 'gettysburg-1863')).toBe('union');
    expect(at(the('Army of the Potomac', 'union'), 'cold-harbor-1864')).toBe('potomac');
    expect(at(the('Army of the Potomac', 'confederate'), 'bull-run-1861')).toBe('confederate');
    expect(at(the("Cheatham's Division", 'confederate'), 'stones-river-1862')).toBe('polk');
  });

  it('give each Confederate army its own battle flag', () => {
    expect(flagOf(the('Army of Northern Virginia', 'confederate')).frame).toBe('virginia');
    expect(at(the('Army of Tennessee', 'confederate'), 'atlanta-1864')).toBe('tennessee');
    expect(at(the("Cleburne's Division", 'confederate'), 'atlanta-1864')).toBe('hardee');
    expect(flagOf(the("McCown's Division", 'confederate')).frame).toBe('mccown');
  });
});
