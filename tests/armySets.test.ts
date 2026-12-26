import { existsSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { UNIT_STATS } from '../src/engine/data';
import type { UnitType } from '../src/engine/types';
import { ARMY_SETS, isArmySet, SET_CELL, SET_COLUMNS, setColumn, STYLE_NAMES, STYLE_NOTES, UNIT_STYLES } from '../src/ui/armySets';
import * as options from '../src/ui/settings';

/** The size of a PNG picture, from its head. */
const size = (file: string) => {
  const b = readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};
const types = Object.keys(UNIT_STATS) as UnitType[];

describe('the sets of Army style', () => {
  it('begin with the original one, and all have a name of their own and a note', () => {
    expect(UNIT_STYLES[0]).toBe('modern');
    expect(STYLE_NAMES.modern).toBe('Original');
    expect(new Set(UNIT_STYLES.map((s) => STYLE_NAMES[s])).size).toBe(UNIT_STYLES.length);
    for (const s of UNIT_STYLES) expect(STYLE_NOTES[s], s).toBeTruthy();
    expect(UNIT_STYLES.filter((s) => !isArmySet(s))).toEqual(['modern', 'traditional']);
  });

  it.each(ARMY_SETS)('%s has a sheet with every column, and as many frames for each side', (set) => {
    const { w, h } = size(`src/assets/units/sets/${set}.png`);
    expect(w).toBe(SET_COLUMNS * SET_CELL);
    expect([1, 8]).toContain(h / SET_CELL / 2);
    // the notes say which of them move, and so do their sources
    expect(STYLE_NOTES[set].endsWith('They move.')).toBe(h / SET_CELL / 2 > 1);
    for (const side of ['union', 'confederate']) expect(existsSync(`art/pixellab/sets/${set}-${side}-moving.png`)).toBe(h / SET_CELL / 2 > 1);
  });

  it('have a picture of their own for every kind of unit', () => {
    const columns = types.map((t) => setColumn(t));
    expect(Math.min(...columns)).toBe(0);
    expect(Math.max(...columns)).toBeLessThan(SET_COLUMNS - 1); // the last one is the infantry with its flag
    expect(new Set(columns).size).toBe(types.length);
    expect(setColumn('infantry', 5)).toBe(SET_COLUMNS - 1);
    expect(setColumn('cavalry', 5)).toBe(setColumn('cavalry'));
  });
});

describe('the choice of an army style', () => {
  beforeEach(() => {
    localStorage.clear();
    options.reloadOptions();
  });

  it('is kept, with whether its units move', () => {
    expect([options.getUnitStyle(), options.getUnitMotion()]).toEqual(['giants', true]);
    const before = options.unitLook();
    options.setUnitStyle('skeletons');
    options.setUnitMotion(false);
    options.reloadOptions();
    expect([options.getUnitStyle(), options.getUnitMotion()]).toEqual(['skeletons', false]);
    expect(options.unitLook()).not.toBe(before);
  });

  it('leaves the letters of the sides off until the player turns them on, and then draws the units again', () => {
    expect(options.getSideLetters()).toBe(false);
    const before = options.unitLook();
    options.setSideLetters(true);
    options.reloadOptions();
    expect(options.getSideLetters()).toBe(true);
    expect(options.unitLook()).not.toBe(before);
  });

  it('is the original one if a set is no longer there', () => {
    localStorage.setItem('uncivil.options', '{"armyLook":"marble"}');
    options.reloadOptions();
    expect(options.getUnitStyle()).toBe('giants');
  });
});
