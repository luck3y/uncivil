// First Bull Run: the names and units its dialog points at, and the trains that bring reinforcements: where they are seen, turn by turn.
import { describe, expect, it } from 'vitest';
import { createGame, endingOf, endTurn, fireEvents } from '../src/engine/rules';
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

describe("Griffin's cannon and the men in blue coats", () => {
  const event = bullRun.events.find((e) => e.id === 'blue_regiment')!;
  /** Griffin at (6,6), Jackson at `at`, everyone else out of the way. */
  const field = (at: { x: number; y: number }) => {
    const s = createGame(bullRun, 1);
    s.units = s.units.filter((u) => ['u_griffin', 'c_jackson', 'c_bee'].includes(u.id));
    const [griffin, jackson, bee] = ['u_griffin', 'c_jackson', 'c_bee'].map((id) => s.units.find((u) => u.id === id)!);
    Object.assign(griffin, { x: 6, y: 6 });
    Object.assign(jackson, at);
    Object.assign(bee, { x: 20, y: 10 });
    return { s, griffin, jackson, bee };
  };

  it('are talked about when Confederate infantry comes up close, not from afar and not once it attacks', () => {
    const near = field({ x: 7, y: 7 });
    expect(event.when(near.s, { kind: 'move', unit: near.jackson })).toBe(true);
    expect(event.when(near.s, { kind: 'attack', unit: near.jackson, target: near.griffin })).toBe(false);
    const far = field({ x: 9, y: 8 });
    expect(event.when(far.s, { kind: 'move', unit: far.jackson })).toBe(false);
  });

  it('are not when others stood close already, or the cannon are lost', () => {
    const { s, bee, jackson } = field({ x: 7, y: 7 });
    Object.assign(bee, { x: 6, y: 7 });
    expect(event.when(s, { kind: 'move', unit: jackson })).toBe(false);
    s.units = s.units.filter((u) => u.id === 'c_jackson');
    expect(event.when(s, { kind: 'move', unit: jackson })).toBe(false);
  });
});

describe('who speaks', () => {
  /** The battle with these units put somewhere, and what is said when the first of them acts. */
  const said = (kind: 'move' | 'capture', ...put: [id: string, x: number, y: number][]) => {
    const s = createGame(bullRun, 1);
    for (const [id, x, y] of put) Object.assign(s.units.find((u) => u.id === id)!, { x, y });
    const unit = s.units.find((u) => u.id === put[0][0])!;
    if (kind === 'capture') s.objectives.find((o) => o.id === 'henry')!.capturePoints = 10;
    const events = fireEvents(s, 'afterAction', { kind, unit });
    return events.flatMap((e) => (typeof e.lines === 'function' ? e.lines(s) : e.lines)).map((l) => `${l.speaker}: ${l.text}`).join('\n');
  };

  it('is whoever has crossed Bull Run', () => {
    expect(said('move', ['u_burnside', 6, 2])).toContain('burnside: This is Colonel Burnside');
    expect(said('move', ['u_porter', 6, 2])).toContain('hunter: My division is over Bull Run');
    const sherman = said('move', ['u_sherman', 9, 4]);
    expect(sherman).toContain("sherman: We're across");
    expect(sherman).not.toContain('Sudley Ford'); // the signal is for the others
    const keyes = said('move', ['u_keyes', 9, 6]);
    expect(keyes).toContain('tyler: Part of my division');
    expect(keyes).not.toContain('sherman:');
  });

  it('is whoever has reached Henry House Hill', () => {
    expect(said('capture', ['u_willcox', 7, 7])).toContain('heintzelman: General McDowell, my division is on');
    expect(said('capture', ['u_burnside', 7, 7])).toContain('burnside: General McDowell, my brigade is on');
  });

  it('at the end tells of a rout only if there was one', () => {
    const s = createGame(bullRun, 1);
    const ending = (reason: 'turnLimit' | 'rout') => {
      s.result = { winner: 'confederate', reason, detail: '' };
      return JSON.stringify(endingOf(s, 'confederate'));
    };
    expect(ending('rout')).toContain('My army is gone');
    expect(ending('turnLimit')).not.toContain('My army is gone');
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
  const seen = (id: string) => {
    const s = createGame(findBattle(id)!, 1);
    const at: Record<string, number | null> = {};
    while (s.turn < 13 && !s.result) {
      at[`${s.active} ${s.turn}`] = trainAt(s, s.scenario.trains![0]);
      endTurn(s);
    }
    return at;
  };

  it("bring Hagood's men into Petersburg, two turns after the train is first seen", () => {
    expect(seen('petersburg-1864')).toMatchObject({ 'confederate 3': null, 'union 5': 1, 'confederate 5': 6, 'confederate 6': 6, 'confederate 7': null });
  });

  it("take the wounded from Savage's Station at Seven Pines, in the afternoon and in the morning", () => {
    expect(seen('seven-pines-1862')).toMatchObject({ 'confederate 4': null, 'union 4': 17, 'union 6': 17, 'union 7': null, 'union 9': 17, 'union 12': null });
  });

  it('run on a railroad, and only leave the map or stop where there is one', () => {
    for (const b of BATTLES)
      for (const t of b.trains ?? [])
        for (const { x } of t.stops) if (x !== null) expect(t.west ? b.map[t.y].slice(x) : b.map[t.y].slice(0, x + 1), b.title).toMatch(/^[#*]+$/);
  });

  it('come from the way their picture faces', () => {
    for (const b of BATTLES) for (const t of b.trains ?? []) expect(!!t.west, b.title).toBe(t.side === 'union');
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
      'union 1': [6, null], 'confederate 1': [13, null], 'confederate 2': [13, null], 'union 3': [13, null], 'confederate 3': [null, null],
      'union 4': [null, null], 'union 5': [null, 6], 'confederate 5': [null, 13], 'confederate 6': [null, 13], 'union 7': [null, 13], 'confederate 7': [null, null],
    });
  });
});
