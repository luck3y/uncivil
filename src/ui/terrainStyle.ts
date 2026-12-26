// The window where the look of the ground is chosen (Terrain style, in the options): a button for each style, and a small map
// with a little of everything in the one chosen, with a few units on it.

import type * as Phaser from 'phaser';
import { MAP_LEGEND } from '../engine/data';
import type { GameState, Side, Unit, UnitType } from '../engine/types';
import { styleWindow } from './armyStyle';
import { makeUnitCounter } from './draw';
import { addMap } from './mapart';
import { getTerrainStyle, setTerrainStyle } from './settings';
import { TERRAIN_NAMES, TERRAIN_NOTES, TERRAIN_STYLES } from './terrainStyles';
import { TILE } from './theme';

/** Hills, woods, a creek with a bridge, roads, a village around its courthouse, corn, a trench and a beach. */
export const SAMPLE_MAP = [
  'ff.h..~..fff.rrr..t...ww',
  'fffhh.~...ff.rrr.tt*..ww',
  '.ff...~............=..ww',
  '======B=============..ww',
  '.o.=..~~~.WWW....=...www',
  '...=.h..~...ff...=..wwww',
  'ff.=.hh..~..fff..=.wwwww',
];
const SAMPLE_UNITS: readonly [Side, UnitType, number, number][] = [
  ['confederate', 'infantry', 5, 2],
  ['confederate', 'cavalry', 4, 4],
  ['confederate', 'artillery', 8, 2],
  ['union', 'infantry', 11, 4],
  ['union', 'artillery', 15, 4],
  ['union', 'infantry', 20, 1],
];

const sample = {
  scenario: { id: 'terrain-sample', width: SAMPLE_MAP[0].length, height: SAMPLE_MAP.length, map: SAMPLE_MAP, date: 'June 1' },
  terrain: SAMPLE_MAP.map((row) => [...row].map((c) => MAP_LEGEND[c])),
  units: [],
} as unknown as GameState;

/** Adds the window to `to`, in the middle of a screen `height` tall. `changed` is called after every choice. */
export const openTerrainStyle = (scene: Phaser.Scene, to: Phaser.GameObjects.Container, height: number, changed: () => void) =>
  styleWindow(scene, to, height, 'Terrain style', { styles: TERRAIN_STYLES, names: TERRAIN_NAMES, notes: TERRAIN_NOTES, across: 8, get: getTerrainStyle, set: setTerrainStyle, changed }, (page, box) => {
    const x = box.x + (box.w - SAMPLE_MAP[0].length * TILE) / 2;
    const y = box.y + (box.h - SAMPLE_MAP.length * TILE) / 2;
    page.add(addMap(scene, sample).setPosition(x, y));
    SAMPLE_UNITS.forEach(([side, type, tx, ty]) => {
      const unit = { id: `sample-${tx}`, side, type, x: tx, y: ty, hp: 100, acted: false } as Unit;
      page.add(makeUnitCounter(scene, unit).setPosition(x + (tx + 0.5) * TILE, y + (ty + 0.5) * TILE));
    });
  });
