// First Bull Run: the names and units its dialog points at, and the trains that bring reinforcements: where they are seen, turn by turn.
import { describe, expect, it } from 'vitest';
import { createGame, endTurn } from '../src/engine/rules';
import { unitsSpokenOf } from '../src/ui/spokenOf';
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

describe('a line about units', () => {
  it('points at them where they are now, and not at one that is gone', () => {
    const s = createGame(bullRun, 1);
    const event = bullRun.events.find((e) => e.id === 'first_blood')!;
    const line = (typeof event.lines === 'function' ? event.lines(s) : event.lines).at(-1)!;
    expect(unitsSpokenOf(s, line).map((p) => p.name)).toEqual(['Bee', 'Bartow', 'Jackson']);
    Object.assign(s.units.find((u) => u.id === 'c_bee')!, { x: 5, y: 4 });
    s.units = s.units.filter((u) => u.id !== 'c_bartow');
    expect(unitsSpokenOf(s, line)).toEqual([{ x: 5, y: 4, name: 'Bee' }, { x: 10, y: 11, name: 'Jackson' }]);
  });

  it('names units that the battle has', () => {
    for (const b of BATTLES) {
      const ids = new Set([...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => u.id));
      for (const e of b.events) if (typeof e.lines !== 'function') for (const l of e.lines) for (const id of l.units ?? []) expect(ids, `${b.title}: ${id}`).toContain(id);
    }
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
