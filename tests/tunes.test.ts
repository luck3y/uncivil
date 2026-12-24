// The tunes: that every bar has its beats, that each can be played on the instruments there are, and which open where.

import { describe, expect, test } from 'vitest';
import { parseAbc } from '../src/audio/abc';
import { harmonize } from '../src/audio/arrange';
import { ALL_TUNES, listOf, perform, tuneOf } from '../src/audio/music';
import type { Players } from '../src/audio/players';
import { CAMPAIGN_TUNE, IDLE_TUNE, MARCHES } from '../src/audio/tunes';
import { BATTLES } from '../src/scenario';
import { PLANS } from '../src/scenario/campaigns';

/** Those written as a melody. The crab's and Chamberlain's are arranged in code. */
const WRITTEN = ALL_TUNES.filter((t) => t.abc && t.style !== 'patter' && t.id !== 'crab');

describe('the tunes', () => {
  test('each has a name of its own and something to say in the Gallery', () => {
    expect(new Set(ALL_TUNES.map((t) => t.id)).size).toBe(ALL_TUNES.length);
    for (const t of ALL_TUNES) expect(t.title && t.note, t.id).toBeTruthy();
  });

  test.each(WRITTEN.map((t) => [t.id, t] as const))('%s: every bar is full', (_, t) => {
    const lines = t.abc.split('\n').map((l) => l.trim());
    const head = lines.filter((l) => /^[A-Z]:/.test(l)).join('\n');
    const m = parseAbc(t.abc);
    const beats = (m.meter.num * 4) / m.meter.den;
    const bars = lines.filter((l) => !/^[A-Z]:/.test(l)).join(' ').replace(/\|\]/g, '|').split(/\|:|:\||::|\|/).map((b) => b.trim()).filter(Boolean);
    const lengths = bars.map((b) => parseAbc(`${head}\n${b}`).length);
    // the upbeat, and the bar before a repeat or the end that leaves room for it, are the only short ones
    const wrong = bars.filter((_, i) => lengths[i] > beats + 1e-6 || (lengths[i] < beats - 1e-6 && Math.abs(lengths[i] + m.pickup - beats) > 1e-6 && Math.abs(lengths[i] - m.pickup) > 1e-6));
    expect(wrong).toEqual([]);
  });

  test.each(WRITTEN.map((t) => [t.id, t] as const))('%s: its cues can be played, in order', (_, t) => {
    const { cues, length } = perform(t);
    const heard: number[] = [];
    const players = {
      hold: (_who: string, midi: number, at: number, dur: number, vol: number) => heard.push(midi, at, dur, vol),
      pluck: (midi: number, at: number, dur: number, vol: number) => heard.push(midi, at, dur, vol),
      strike: (_which: string, at: number, hard: number) => heard.push(at, hard),
    } as unknown as Players;
    let last = 0;
    for (const c of cues) {
      expect(c.at).toBeGreaterThanOrEqual(last);
      last = c.at;
      c.play(players, c.at + 1);
    }
    expect(heard.length).toBeGreaterThan(0);
    expect(heard.every(Number.isFinite)).toBe(true);
    expect(last).toBeLessThanOrEqual(length);
    expect(harmonize(parseAbc(t.abc)).length).toBeGreaterThan(0);
  });
});

describe('where they are heard', () => {
  test('a place with a tune of its own is a real campaign or battle', () => {
    const ids = new Set([...PLANS.map((c) => c.id), ...BATTLES.map((b) => b.id)]);
    for (const t of ALL_TUNES) for (const p of t.places ?? []) expect(ids.has(p), `${t.id}: ${p}`).toBe(true);
  });

  test('Shenandoah opens the Valley campaigns, and no other', () => {
    for (const c of PLANS) {
      const valley = /valley/.test(c.id);
      const list = listOf('campaign', null, c.id);
      expect(list[0].id, c.id).toBe(valley ? 'shenandoah' : CAMPAIGN_TUNE.id);
      expect(list.filter((t) => t.id === 'shenandoah').length).toBe(valley ? 1 : 0);
      expect(list.some((t) => t.id === 'kingdom')).toBe(true);
    }
  });

  test("St. Patrick's Day opens Fredericksburg for either side, and is one of the marches elsewhere", () => {
    for (const side of ['union', 'confederate', null] as const) {
      const list = listOf('battle', side, 'fredericksburg-1862');
      expect(list[0].id).toBe('patrick');
      expect(list.length).toBe(MARCHES.length); // once
      expect(listOf('battle', side, 'antietam-1862').some((t) => t.id === 'patrick')).toBe(true);
    }
    expect(tuneOf('antietam-1862')).toBeUndefined();
  });

  test('Beautiful Dreamer is only for the main menu when nobody touches it', () => {
    expect(listOf('idle', null)).toEqual([IDLE_TUNE]);
    for (const list of ['title', 'campaign', 'battle'] as const) expect(listOf(list, 'union')).not.toContain(IDLE_TUNE);
  });
});
