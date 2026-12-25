// The trains that bring reinforcements: where they are seen, turn by turn, and that they are on the railroad.
import { describe, expect, it } from 'vitest';
import { createGame, endTurn } from '../src/engine/rules';
import { trainAt } from '../src/engine/trains';
import { BATTLES, findBattle } from '../src/scenario/index';

const bullRun = findBattle('bull-run-1861')!;

describe('First Bull Run', () => {
  it('names its two roads where they are on the map, for the dialog to point at', () => {
    const ground = (name: string) => bullRun.labels.find((l) => l.text === name)!.area!.flatMap(([x0, y0, x1, y1]) => bullRun.map.slice(y0, y1 + 1).map((row) => row.slice(x0, x1 + 1))).join('');
    expect(ground('Sudley Road')).toMatch(/^[=o]+$/); // the Stone House stands at the crossing
    expect(ground('Warrenton Turnpike')).toMatch(/^[=oB]+$/);
  });
});

describe('trains', () => {
  it('run on a railroad, and only leave the map or stop where there is one', () => {
    for (const b of BATTLES)
      for (const t of b.trains ?? [])
        for (const { x } of t.stops) if (x !== null) expect(b.map[t.y].slice(0, x + 1), b.title).toMatch(/^#+$/);
  });

  it("are seen two turns before Kirby Smith's men get off at Manassas Junction, and then leave", () => {
    const s = createGame(bullRun, 1);
    const [first, second] = bullRun.trains!;
    const seen: Record<string, (number | null)[]> = {};
    while (s.turn < 8 && !s.result) {
      seen[`${s.active} ${s.turn}`] = [trainAt(s, first), trainAt(s, second)];
      const here = s.units.some((u) => u.id === 'c_smith');
      expect(here).toBe(s.turn > 6 || (s.turn === 6 && s.active === 'confederate'));
      if (s.active === 'confederate' && s.turn === 6) expect(s.units.find((u) => u.id === 'c_smith')).toMatchObject({ x: 8, y: 12 });
      endTurn(s);
    }
    expect(seen).toMatchObject({
      'union 1': [3, null], 'union 2': [6, null], 'confederate 2': [9, null], 'union 3': [9, null], 'confederate 3': [null, null],
      'union 4': [null, null], 'union 5': [null, 2], 'union 6': [null, 5], 'confederate 6': [null, 9], 'union 7': [null, 9], 'confederate 7': [null, null],
    });
  });
});
