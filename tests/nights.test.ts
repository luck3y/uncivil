import { describe, expect, it } from 'vitest';
import { NIGHT_CUT } from '../src/engine/data';
import { computeDamage, createGame, isDark, isNight } from '../src/engine/rules';
import { BATTLES } from '../src/scenario/index';
import { turnsInWords, withNights } from '../src/scenario/nights';
import { field, the, u } from './field';

describe('a night', () => {
  const s = field(['.....'], [u('guns', 'union', 0, 0, 'artillery'), u('foe', 'confederate', 2, 0), u('near', 'union', 3, 0)], { nights: [2] });
  const hit = (from: string, turn: number) => {
    s.turn = turn;
    return computeDamage(s, the(s, from), 100, the(s, 'foe'), 100, 5);
  };

  it('spoils the aim from more than one tile away, and only while it lasts', () => {
    expect(hit('guns', 2) / hit('guns', 1)).toBeCloseTo(1 - NIGHT_CUT, 1);
    expect(hit('guns', 3)).toBe(hit('guns', 1));
    expect(hit('near', 2)).toBe(hit('near', 1));
  });
});

describe('the nights of the battles', () => {
  const nights = BATTLES.filter((b) => b.nights);

  it('are turns of the battle, in order, that its darkness does not cover already', () => {
    for (const b of nights) {
      expect(b.nights, b.title).toEqual([...new Set(b.nights)].sort((x, y) => x - y));
      for (const t of b.nights!) expect(t > (b.dark?.until ?? 0) && t <= b.turnLimit, `${b.title}, turn ${t}`).toBe(true);
    }
  });

  it('are at night by the clock of the real battle', () => {
    for (const b of nights) {
      for (const t of b.nights!) {
        const time = b.history!.times[t - 1];
        if (time) expect(time, `${b.title}, turn ${t}`).toMatch(/night|dark|(\b([5-9]|1[01])(:\d\d)? PM)|(\b[2-5](:\d\d)? AM)/i);
      }
    }
  });

  it('are in the orders of both sides, after how to win', () => {
    for (const b of nights) {
      for (const side of ['union', 'confederate'] as const) {
        const lines = withNights(b, side);
        expect(lines.slice(0, -1), b.title).toEqual(b.briefing[side]);
        expect(lines.at(-1), b.title).toMatch(/^It is night on turn/);
      }
    }
  });

  it('leave the days light', () => {
    const s = createGame(BATTLES.find((b) => b.id === 'chancellorsville-1863')!, 1);
    const dark = Array.from({ length: 17 }, (_, i) => i + 1).filter((turn) => isDark({ ...s, turn }) && isNight({ ...s, turn }));
    expect(dark).toEqual([8, 9]);
  });
});

it('turns are named in few words', () => {
  expect([[7], [8, 9], [7, 9, 16, 17], [8, 9, 10, 11]].map(turnsInWords)).toEqual(['turn 7', 'turns 8 and 9', 'turns 7, 9, 16 and 17', 'turns 8 to 11']);
});
