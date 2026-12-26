import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAP_LEGEND } from '../src/engine/data';
import { channels, colorsOf, ORIGINAL, TERRAIN_NAMES, TERRAIN_NOTES, TERRAIN_SHEETS, TERRAIN_STYLES, toneOf } from '../src/ui/terrainStyles';

describe('Terrain style', () => {
  it('has a sheet with every tile and the fort, and its colors, for each style', () => {
    for (const s of TERRAIN_SHEETS) {
      const file = `src/assets/tiles/styles/${s}.png`;
      expect(existsSync(file), file).toBe(true);
      const png = readFileSync(file);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], file).toEqual([256, 608 + 145]);
      const { ribbon, ...rest } = colorsOf(s);
      expect(Object.keys(rest).sort()).toEqual(Object.keys(ORIGINAL).sort());
      expect(ribbon).toHaveLength(4);
      for (const c of [...ribbon, ...Object.values(rest)]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('begins with the original, and has a name and a note for all', () => {
    expect(TERRAIN_STYLES[0]).toBe('original');
    expect(new Set(TERRAIN_STYLES.map((s) => TERRAIN_NAMES[s])).size).toBe(TERRAIN_STYLES.length);
    for (const s of TERRAIN_STYLES) expect(TERRAIN_NOTES[s]).toMatch(/\.$/);
  });

  it('leaves the original colors alone and gives the others their own', () => {
    expect(toneOf('original', '#7a5836')).toBe('#7a5836');
    expect(toneOf('newspaper', ORIGINAL.ground)).toBe(colorsOf('newspaper').ground);
    for (const s of TERRAIN_SHEETS) for (const c of ['#000000', '#7a5836', '#ffffff']) expect(toneOf(s, c)).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('keeps water apart from land in every style', () => {
    const light = (c: string) => channels(c).reduce((sum, v, i) => sum + v * [0.3, 0.59, 0.11][i], 0);
    for (const s of TERRAIN_SHEETS) {
      const { ground, water } = colorsOf(s);
      const apart = Math.hypot(...channels(ground).map((v, i) => v - channels(water)[i]));
      expect(apart, `${s} ${light(ground)} ${light(water)}`).toBeGreaterThan(28);
    }
  });

  it('draws the sources that the mapart colors come from', () => {
    // toneOf looks colors up by their hex, so the names in ORIGINAL must be those that mapart.ts draws with
    const code = readFileSync('src/ui/mapart.ts', 'utf8');
    for (const c of Object.values(ORIGINAL)) expect(code, c).toContain(c);
  });
});

describe('the sample map', () => {
  it('is a full rectangle of known ground', () => {
    const code = readFileSync('src/ui/terrainStyle.ts', 'utf8');
    const rows = [...code.matchAll(/^ {2}'(\S{24,})',$/gm)].map((m) => m[1]);
    expect(rows).toHaveLength(7);
    for (const r of rows) {
      expect(r).toHaveLength(24);
      for (const c of r) expect(MAP_LEGEND[c], c).toBeDefined();
    }
  });
});

describe('the option', () => {
  it('is remembered, and an unknown one is the usual one', async () => {
    const options = await import('../src/ui/settings');
    localStorage.clear();
    options.reloadOptions();
    expect(options.getTerrainStyle()).toBe('cartoon');
    let told = 0;
    const stop = options.watchTerrain(() => told++);
    options.setTerrainStyle('candy');
    stop();
    options.reloadOptions();
    expect([options.getTerrainStyle(), told]).toEqual(['candy', 1]);
    localStorage.setItem('uncivil.options', '{"groundLook":"lava"}');
    options.reloadOptions();
    expect(options.getTerrainStyle()).toBe('cartoon');
  });

  it('comes to the default once for those who had chosen before, and keeps what they choose after that', async () => {
    const options = await import('../src/ui/settings');
    localStorage.clear();
    localStorage.setItem('uncivil.options', '{"unitStyle":"cats","terrainStyle":"original","difficulty":"hard"}');
    options.reloadOptions();
    expect([options.getUnitStyle(), options.getTerrainStyle(), options.getDifficulty()]).toEqual(['giants', 'cartoon', 'hard']);
    options.setUnitStyle('cats');
    options.setTerrainStyle('original');
    options.reloadOptions();
    expect([options.getUnitStyle(), options.getTerrainStyle()]).toEqual(['cats', 'original']);
  });
});
