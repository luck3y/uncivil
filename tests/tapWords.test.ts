import { describe, expect, it } from 'vitest';
import * as camp from '../src/scenario/camp';
import { phoneWords, tapWords } from '../src/ui/tapWords';

/** Every string in a value, however deep. */
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

describe('instructions on a touch screen', () => {
  it('speak of tapping, and leave out the keys', () => {
    expect(tapWords('Click a unit. Point at a tile, then click it.')).toBe('Tap a unit. Tap a tile, then tap it.');
    expect(tapWords('Union must hold all (point to find)')).toBe('Union must hold all (tap to find)');
    expect(tapWords('Press End Turn (or the {endTurn} key).')).toBe('Press End Turn.');
    expect(tapWords('End Turn ({endTurn})')).toBe('End Turn');
  });

  it('never name a mouse, a key or the side panel in the tutorial on a phone', () => {
    const said = strings(camp).map((t) => phoneWords(tapWords(t)));
    expect(said.length).toBeGreaterThan(50);
    expect(said.filter((t) => /\bclick|\bmouse|\bpoint at\b|\{\w+\}|side panel|list above/i.test(t))).toEqual([]);
  });
});
