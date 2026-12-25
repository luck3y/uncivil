import { describe, expect, it } from 'vitest';
import { momentInWords, timeOf, partOfDay, onDial, to24, clockAt } from '../src/engine/clock';
import { moonAt } from '../src/engine/moon';
import { BATTLE_PLACES } from '../src/scenario/where';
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
    expect(momentInWords(at('chancellorsville-1863', 6))).toEqual(['Around 5:30 PM late in the afternoon', 'May 2nd 1863']);
    expect(momentInWords(at('chancellorsville-1863', 8))).toEqual(['Around 8 PM at night', 'May 2nd 1863']);
    expect(momentInWords(at('shiloh-1862', 1))).toEqual(['Around 6:00 AM in the morning', 'April 6th 1862']);
    expect(momentInWords(at('shiloh-1862', 11))[1]).toBe('April 7th 1862');
    expect(momentInWords(at('stones-river-1862', 1))[1]).toBe('December 31st 1862');
    expect(momentInWords(at('stones-river-1862', findBattle('stones-river-1862')!.history!.times.length))[1]).toMatch(/^January \d(nd|rd) 1863/);
    expect(momentInWords(at('hampton-roads-1862', 6))).toEqual(['Around 9 PM at night', 'March 8th 1862']);
  });

  it('is guessed for the turns after the real battle, and not much longer', () => {
    expect(momentInWords(at('chancellorsville-1863', 15))[1]).toBe('May 3rd 1863');
    expect(momentInWords(at('chancellorsville-1863', 15))[0]).toMatch(/^Around \d+(:\d\d)? [AP]M [a-z ]+$/);
    // the day alone is known
    expect(momentInWords(at('spotsylvania-1864', 3))).toEqual(['', 'May 9th 1864']);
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

  it('says what time it is on every turn', () => {
    for (const b of battles) for (const m of parts(b)) expect(m.clock, b.title).toMatch(/^\d+(:(15|30|45))? [AP]M$/);
    // and in words, for every part of the day
    for (const b of battles) for (let turn = 1; turn <= b.turnLimit; turn++) expect(momentInWords({ ...createGame(b, 1), turn })[0], b.title).toMatch(/^Around \S+ [AP]M (before|at|in|late in) [a-z ]+$/);
  });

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

it('the hand of the dial goes from six over twelve to six, by day and by night', () => {
  expect([6, 9, 12, 15, 18].map((h) => onDial(h, false))).toEqual([0, 0.25, 0.5, 0.75, 1]);
  expect([18, 21, 0, 3, 6].map((h) => onDial(h, true))).toEqual([0, 0.25, 0.5, 0.75, 1]);
  // a long summer day, and a long winter night
  expect([5, 19.25].map((h) => onDial(h, false))).toEqual([0, 1]);
  expect([17, 7].map((h) => onDial(h, true))).toEqual([0, 1]);
});

it('says an hour to the nearest quarter', () => {
  expect([0, 0.1, 4.7, 11.95, 12.2, 13.5, 23.95].map(clockAt)).toEqual(['12 AM', '12 AM', '4:45 AM', '12 PM', '12:15 PM', '1:30 PM', '12 AM']);
});

it('tells the time on the clock of 24 hours', () => {
  expect(['5:30 PM', '8 AM', '12:40 AM', '12:15 PM', 'July 1, 10:30 AM', 'Noon', 'From 4:40 AM to 6 PM'].map(to24)).toEqual(['17:30', '08:00', '00:40', '12:15', 'July 1, 10:30', 'Noon', 'From 04:40 to 18:00']);
  // every time in the battles is written in a way that it knows
  for (const b of BATTLES) for (const t of b.history?.times ?? []) expect(to24(t), b.title).not.toMatch(/[AP]\.?M\b/i);
});

describe('the moon', () => {
  const near = (a: number, b: number) => Math.abs(((a - b + 1.5) % 1) - 0.5);

  it('is as it was on days that are known', () => {
    // by the almanac: full at Chancellorsville and Gettysburg, and in the eclipse over Chattanooga, new in the Wilderness and in the eclipse of April 8, 2024
    const known: [number, number, number, number, number][] = [[1863, 4, 2, 21, 0.5], [1863, 6, 1, 21, 0.5], [1863, 10, 24, 22, 0.5], [1864, 4, 5, 20, 0], [2024, 3, 8, 13, 0], [2000, 0, 14, 8.4, 0.25]];
    for (const [y, m, d, h, phase] of known) expect(near(moonAt(y, m, d, h).phase, phase), `${y}-${m + 1}-${d}`).toBeLessThan(0.04);
  });

  it('is over the horizon when it should be: full all night, new never, half and growing before midnight', () => {
    expect([21, 0, 3].map((h) => moonAt(1863, 4, h < 12 ? 3 : 2, h).up)).toEqual([true, true, true]);
    expect(moonAt(1864, 4, 5, 22).up).toBe(false);
    expect([20, 3].map((h) => moonAt(1862, 3, h < 12 ? 8 : 7, h).up)).toEqual([true, false]);
  });

  it('shines on Jackson at Chancellorsville, and is not over the Wilderness', () => {
    const jackson = timeOf(at('chancellorsville-1863', 9))!;
    expect(jackson.up).toBe(true);
    expect(near(jackson.phase!, 0.5)).toBeLessThan(0.03);
    expect(timeOf(at('wilderness-1864', 7))!.up).toBe(false);
  });

  it('has a place on the earth for every battle', () => {
    expect(BATTLES.filter((b) => !BATTLE_PLACES[b.id]).map((b) => b.id)).toEqual([]);
  });

  it('is of the next day after midnight', () => {
    const day = (id: string, turn: number) => timeOf(at(id, turn))!.date;
    expect([day('fort-sumter-1861', 5), day('fort-sumter-1861', 6), day('fort-sumter-1861', 7)]).toEqual(['April 12, 1861', 'April 13, 1861', 'April 13, 1861']);
    expect(day('williamsport-1863', 12)).toBe('July 14, 1863');
    expect([day('iuka-1862', 8), day('iuka-1862', 9)]).toEqual(['September 20, 1862', 'September 20, 1862']);
  });
});
