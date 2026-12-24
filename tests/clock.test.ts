import { describe, expect, it } from 'vitest';
import { momentInWords, timeOf, partOfDay, shadowOf } from '../src/engine/clock';
import { createGame, isNight } from '../src/engine/rules';
import { BATTLES, findBattle } from '../src/scenario/index';
import { randomBattle, STARTS } from '../src/scenario/random';

const at = (id: string, turn: number) => ({ ...createGame(findBattle(id)!, 1), turn });

describe('the time of day', () => {
  it('goes by the sun of the month', () => {
    expect([4, 5, 9, 12, 14, 16.5, 18.5, 20, 23].map((h) => partOfDay(h, 4))).toEqual(['before dawn', 'dawn', 'morning', 'noon', 'afternoon', 'late afternoon', 'evening', 'late evening', 'night']);
    expect(partOfDay(18, 11)).toBe('late evening'); // in December
    expect(partOfDay(18, 5)).toBe('late afternoon'); // in June
  });

  it('comes from the clock of the real battle, on the right day', () => {
    expect(momentInWords(at('chancellorsville-1863', 6))).toBe('May 2, 1863  ·  about 5:30 PM');
    expect(momentInWords(at('chancellorsville-1863', 8))).toBe('May 2, 1863  ·  about 8 PM');
    expect(momentInWords(at('shiloh-1862', 1))).toMatch(/^April 6, 1862 {2}· {2}about 6:00 AM$/);
    expect(momentInWords(at('shiloh-1862', 11))).toMatch(/^April 7, 1862/);
    expect(momentInWords(at('stones-river-1862', 1))).toMatch(/^December 31, 1862/);
    expect(momentInWords(at('stones-river-1862', findBattle('stones-river-1862')!.history!.times.length))).toMatch(/^January \d, 1863/);
    expect(momentInWords(at('hampton-roads-1862', 6))).toBe('March 8, 1862');
  });

  it('is guessed for the turns after the real battle, and not much longer', () => {
    expect(momentInWords(at('chancellorsville-1863', 15))).toBe('May 3, 1863');
    expect(timeOf(at('chancellorsville-1863', 30))).toBeNull();
  });

  it('is said on every turn of every battle that has a clock, and is only dark where the map is', () => {
    for (const b of BATTLES.filter((x) => x.history)) {
      for (let turn = 1; turn <= b.turnLimit; turn++) {
        const s = at(b.id, turn);
        const m = timeOf(s);
        expect(m, `${b.title}, turn ${turn}`).not.toBeNull();
        if (isNight(s)) expect(m!.part, `${b.title}, turn ${turn}`).toMatch(/night|before dawn/);
        else if (m!.part === 'night') expect(turn, `${b.title}, turn ${turn}`).toBeLessThanOrEqual(b.dark?.until ?? 0);
      }
    }
  });

  it('has the sun rise and set, and the moon out at night', () => {
    const noon = timeOf(at('chancellorsville-1863', 3))!;
    expect(noon).toMatchObject({ part: 'noon', moon: false });
    expect(Math.abs(noon.sky - 0.5)).toBeLessThan(0.05);
    expect(timeOf(at('chancellorsville-1863', 1))!.sky).toBeLessThan(timeOf(at('chancellorsville-1863', 6))!.sky);
    expect(timeOf(at('chancellorsville-1863', 8))).toMatchObject({ part: 'night', moon: true });
    for (const b of BATTLES) for (let turn = 1; turn <= b.turnLimit; turn++) {
      const m = timeOf(at(b.id, turn));
      if (m) expect(m.sky >= 0 && m.sky <= 1, `${b.title}, turn ${turn}`).toBe(true);
    }
  });
});

describe('a random battle', () => {
  const battles = Array.from({ length: 400 }, (_, i) => randomBattle(i + 1));
  const parts = (b: (typeof battles)[number]) => Array.from({ length: b.turnLimit }, (_, i) => timeOf({ ...createGame(b, 1), turn: i + 1 })!);

  it('starts at any time of day, each about as often, and the same every time', () => {
    const first = battles.map((b) => parts(b)[0].part);
    for (const part of STARTS) expect(first.filter((p) => p === part).length / battles.length, part).toBeGreaterThan(0.08);
    expect(new Set(first)).toEqual(new Set(STARTS));
    const [once, again] = [battles[6], randomBattle(7)];
    expect([again.clock, again.nights, again.briefing]).toEqual([once.clock, once.nights, once.briefing]);
  });

  it('is dark on the turns that the clock says, and those only', () => {
    for (const b of battles) {
      parts(b).forEach((m, i) => expect(m.moon, `${b.title}, turn ${i + 1}: ${m.part}`).toBe(!!b.nights?.includes(i + 1)));
    }
  });

  it('speaks of nightfall only if it ends with it', () => {
    for (const b of battles) {
      const said = JSON.stringify([b.blurb, b.briefing, b.nightfall]);
      if (b.clock) expect(said, b.title).not.toMatch(/until night|before night|at night|nightfall|night falls/);
      else expect(parts(b).at(-1)!.part).toBe('evening');
    }
  });
});

it('the shadow on the sundial goes from the west over the north to the east, and is shortest at noon', () => {
  const day = Array.from({ length: 21 }, (_, i) => shadowOf(i / 20));
  for (let i = 1; i < day.length; i++) expect(day[i].x).toBeGreaterThan(day[i - 1].x);
  const long = day.map((s) => Math.hypot(s.x, s.y));
  expect([day[0].x, day[10].x, day[20].x].map(Math.round)).toEqual([-1, -0, 1]);
  expect(day[10].y).toBeGreaterThan(0);
  expect(long.indexOf(Math.min(...long))).toBe(10);
});
