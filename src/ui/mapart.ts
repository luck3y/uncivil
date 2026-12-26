// Paints a battle map from 32x32 pixel tiles cut out of sheets made with PixelLab (see
// art/pixellab). What the sheets lack is drawn here in their colors: fords, river banks and
// diagonal creeks. Beaches and cliffs are bent out of straight strips.

import * as Phaser from 'phaser';
import { MAP_LEGEND } from '../engine/data';
import { terrainAt } from '../engine/rules';
import type { GameState, Scenario, Terrain } from '../engine/types';
import { laidBridge, worksStamp } from '../engine/works';
import { getTerrainStyle, watchTerrain } from './settings';
import { channels, colorsOf, GROUND_PATTERNS, toneOf, type TerrainSheet, type TerrainStyle } from './terrainStyles';
import { MAP_X, MAP_Y, TILE } from './theme';

const SHEET = 'map-tiles';
const SHEET_URL = new URL('../assets/tiles/terrain.png', import.meta.url).href;
/** Fort Sumter, 5 by 4 tiles. It sticks out above and below them. To its right is a piece of brick wall for a single tile. */
const FORT = 'fort-sumter';
const FORT_URL = new URL('../assets/tiles/fort-sumter.png', import.meta.url).href;
const FORT_SIZE = { w: 160, h: 145, above: 5 };
/** The sheet of a terrain style has the fort under the tiles, from this row on. */
const FORT_ROW = 608;

/** Size of a tile in the sheet, and tiles in a row of it. */
const S = 32;
const PER_ROW = 8;
/** Things that are drawn here use a coarser grid of 16 to a tile. */
const T = 16;
/** A map is painted this many times larger than its pixels, with hard edges, and then reduced smoothly. */
const ZOOM = 4;

// Tiles by number, in the order of art/pixellab/build_terrain.py. Pieces that join come in one tile for each
// shape, named by its open sides (north 1, east 2, south 4, west 8), and are turned to fit.
type Pieces = Partial<Record<number, number>>;
const ROAD: Pieces = { 5: 8, 6: 9, 7: 10, 15: 11, 4: 12 };
const LANE: Pieces = { 5: 13, 6: 14, 7: 15, 15: 16, 4: 17 };
const CREEK: Pieces = { 5: 18, 6: 19, 7: 20 };
const RAIL: Pieces = { 5: 21, 6: 22 };
const RAIL_BED: Pieces = { 5: 23 };
const BRIDGE = { wood: 24, stone: 25 };
/** Tufts, flowers and stones to scatter on the green; the ground shows through between them. */
const GRASS = [0, 1, 2, 3, 4, 5, 6, 7, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 109, 109, 109, 109, 109, 110, 111, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143]; // 109 is bare green
/** Lighter, darker and bare patches of ground, two tiles wide and two high. */
const PATCHES = [112, 114, 116, 112, 114, 116, 118];
const HILLS = [26, 27];
const WOODS = { summer: [28, 29, 30], early: [28, 29, 30, 31], autumn: [31, 31, 29, 30], winter: [32, 32, 30] };
const FARMS = [33, 34];
const VILLAGE = [35, 36, 37];
const OBJECTIVE = 38;
const BURNT_WOODS = 144;
/** Brown with last year's leaves, where fire runs through them (Scenario.dryWoods). */
const DRY_WOODS = [146, 147, 148];
/** The barns among the farms, in summer and under snow. */
const BARNS = [34, 56];
/** What the fire leaves of a building: all of those that burn are of wood. */
const BURNT = { house: 145, barn: 149 };
const TRENCH = 39;
const SHORT_TRENCH = 40;
const SEA = [64, 65, 66, 67, 68, 69, 70, 71];
/** Four tiles of beach that join, the sea above and the land below. */
const BEACH = 72;
const MINES = [76, 77, 78];
const WHARF = 79;
const BROKEN_WHARF = 80;
const TRESTLE = 81;
/** Four tiles of cliff that join, the land above and the foot of the cliff on the lowest row. */
const CLIFFS = { rock: 84, clay: 88, boulders: 92, snow: 96 };
/** How far the foot of a cliff stands out into the water, in pixels of a tile. */
const CLIFF_FOOT = 7;
const SCENERY = { lighthouse: 82, cotton: 83, tents: 150 };
/** The row of the beach tiles that lies on the shoreline: below it they turn to grass. */
const BEACH_LAND = 21;
/** How far the shallows reach from the shoreline, in pixels of a tile. */
const SHALLOWS = 15;
/** The same for a river, and how wide its strip of sand is. */
const RIVER_SHALLOWS = 9;
const RIVER_SAND = 4.5;

const WATER = '#3a74ae';
const WATER_DARK = '#2c5d94';
const WATER_LIGHT = '#4f93cf';
const SAND = '#8a7e42';
const SAND_DARK = '#4e4e26';
/** What changes when there is snow on the ground. */
const SUMMER_SET = { color: '#708c35', ground: GRASS, hills: HILLS, farms: FARMS, village: VILLAGE, objective: OBJECTIVE, trench: TRENCH, shortTrench: SHORT_TRENCH };
const SNOW_SET = { color: '#daeaf4', ground: [63, 63, 63, 63, 41, 42, 43, 44], hills: [51, 52, 53], farms: [54, 55, 56], village: [57, 58, 59], objective: 60, trench: 61, shortTrench: 62 };
const SAND_SET = { ...SUMMER_SET, color: '#dcc183' };
/** Dry grass, and what turns the green of every other tile into it: how much more red, green and blue. */
const DRY_SET = { ...SUMMER_SET, color: '#a19350' };
/** The patches of bare earth are too green beside it. */
const DRY_PATCHES = PATCHES.filter((i) => i !== 118);
const DRY_TINT = [161 / 112, 147 / 140, 80 / 53];
const SNOW_WOODS = [45, 46, 47, 48, 49, 50];
/** A slanting creek, from its banks to the middle: color, and width in pixels on the slant and on the straight. */
const RIBBON = [['#4e4e26', 10, 13], ['#8a7e42', 8, 11], ['#4f93cf', 6, 8], ['#3a74ae', 4, 5]] as const;

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
const DIAGONALS = [[1, -1], [1, 1], [-1, 1], [-1, -1]] as const;

/** Call from the first scene's preload(). */
export function loadMapTiles(scene: Phaser.Scene) {
  if (!scene.textures.exists(SHEET)) scene.load.image(SHEET, SHEET_URL);
  if (!scene.textures.exists(FORT)) scene.load.image(FORT, FORT_URL);
  const style = getTerrainStyle();
  if (style !== 'original') void loadStyle(style);
}

/** The sheets of the terrain styles that are here, and those asked for. Each is fetched only once it is chosen; one that failed is tried again. */
const styleSheets = new Map<TerrainSheet, HTMLImageElement>();
const coming = new Map<TerrainSheet, Promise<boolean>>();

function loadStyle(style: TerrainSheet): Promise<boolean> {
  let loading = coming.get(style);
  if (!loading) {
    const image = new Image();
    image.src = new URL(`../assets/tiles/styles/${style}.png`, import.meta.url).href;
    loading = image.decode().then(
      () => !!styleSheets.set(style, image),
      () => !coming.delete(style),
    );
    coming.set(style, loading);
  }
  return loading;
}

/** The style that maps can be painted in now: the original stands in until the sheet of the one chosen has come. */
function styleNow(): TerrainStyle {
  const style = getTerrainStyle();
  return style === 'original' || styleSheets.has(style) ? style : 'original';
}

/** Deterministic pseudo-random number in [0,1) for a tile, so decoration is stable. */
function hash(x: number, y: number, n = 0): number {
  let h = (x * 374761393 + y * 668265263 + n * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const isWet = (t: Terrain | null) => t === 'river' || t === 'ford' || t === 'bridge' || t === 'water';
const isRoad = (t: Terrain | null) => t === 'road' || t === 'bridge' || t === 'house' || t === 'town' || t === 'ruins' || t === 'objective' || t === 'lane';

/** The whole map as one texture, painted the first time that it is needed. */
export function mapTexture(scene: Phaser.Scene, state: GameState): string {
  const style = styleNow();
  const key = `map-${style === 'original' ? '' : `${style}-`}${state.scenario.id}${state.scenario.oldMap ?? ''}${state.scenario.dryWoods ? '-dry' : ''}${worksStamp(state)}`;
  if (scene.textures.exists(key)) return key;
  const { width, height } = state.scenario;
  const big = document.createElement('canvas');
  big.width = width * S * ZOOM;
  big.height = height * S * ZOOM;
  paint(big.getContext('2d')!, scene, state, style);
  const texture = scene.textures.createCanvas(key, width * TILE, height * TILE)!;
  texture.context.imageSmoothingQuality = 'high';
  texture.context.drawImage(big, 0, 0, texture.width, texture.height);
  texture.refresh();
  return key;
}

/** The sheets with everything green gone dry, each made once. */
const drySheets = new Map<TerrainStyle, HTMLCanvasElement>();
function dried(sheet: HTMLImageElement, style: TerrainStyle): HTMLCanvasElement {
  const made = drySheets.get(style);
  if (made) return made;
  const tint = style === 'original' ? DRY_TINT : channels(colorsOf(style).dry).map((v, i) => v / channels(colorsOf(style).ground)[i]);
  const canvas = document.createElement('canvas');
  canvas.width = sheet.width;
  canvas.height = sheet.height;
  const c = canvas.getContext('2d')!;
  c.drawImage(sheet, 0, 0);
  const image = c.getImageData(0, 0, canvas.width, canvas.height);
  const p = image.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 1] < p[i] || p[i + 1] <= p[i + 2]) continue; // not green
    for (let k = 0; k < 3; k++) p[i + k] = Math.min(255, p[i + k] * tint[k]);
  }
  c.putImageData(image, 0, 0);
  drySheets.set(style, canvas);
  return canvas;
}

function paint(g: CanvasRenderingContext2D, scene: Phaser.Scene, state: GameState, style: TerrainStyle) {
  const { width, height, terrainNames, sandbar, dryWoods } = state.scenario;
  const styled = style === 'original' ? undefined : styleSheets.get(style);
  const green = styled ?? (scene.textures.exists(SHEET) ? (scene.textures.get(SHEET).getSourceImage() as HTMLImageElement) : null);
  const sheet = green && dryWoods ? dried(green, style) : green;
  const tone = (color: string) => toneOf(style, color);
  const at = (x: number, y: number): Terrain | null => {
    if (x < 0 || y < 0 || x >= width || y >= height) return null;
    const t = terrainAt(state, x, y);
    return t === 'mines' || t === 'chain' || (sandbar && t === 'river') ? 'water' : t; // the torpedoes and the chain are drawn over the water
  };
  const size = S * ZOOM;
  g.imageSmoothingEnabled = false;
  /** A tile, turned clockwise by quarters, or drawn larger than its square. */
  const tile = (i: number, x: number, y: number, quarters = 0, scale = 1) => {
    if (!sheet) return;
    const w = 2 * Math.round((size * scale) / 2); // whole pixels, or a neighbour in the sheet shows at the edge
    g.save();
    g.translate((x + 0.5) * size, (y + 0.5) * size);
    g.rotate((quarters * Math.PI) / 2);
    g.drawImage(sheet, (i % PER_ROW) * S, Math.floor(i / PER_ROW) * S, S, S, -w / 2, -w / 2, w, w);
    g.restore();
  };
  const pick = (from: number[], x: number, y: number) => from[Math.floor(hash(x, y, 3) * from.length)];
  /** A rectangle in sixteenths of a tile. */
  const px = (x: number, y: number, a: number, b: number, w: number, h: number, color: string) => {
    g.fillStyle = tone(color);
    const u = size / T;
    g.fillRect(x * size + a * u, y * size + b * u, w * u, h * u);
  };
  const each = (draw: (t: Terrain, x: number, y: number) => void) => {
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) draw(at(x, y)!, x, y);
  };
  /**
   * A trench, joined to those beside it: a dark cut with heaps of earth along every side that is not joined. The drawn
   * styles have this and not the trench of their sheet, which in most of them is as narrow and as ribbed as a railroad.
   */
  const trench = (x: number, y: number, same: (dx: number, dy: number) => boolean) => {
    const joined = SIDES.map(([dx, dy]) => same(dx, dy));
    const [up, right, down, left] = joined.map((j) => (j ? 0 : 3));
    px(x, y, left, up, T - left - right, T - up - down, '#2a1d14');
    px(x, y, left, up, T - left - right, T - up - down - (down ? 2 : 0), '#4a3220');
    for (let i = 0; i < 4; i++) px(x, y, 5 + Math.floor(hash(x, y, i + 120) * 5), 5 + Math.floor(hash(x, y, i + 130) * 5), 1.5, 0.5, '#7a5534');
    const heap = (a: number, b: number) => {
      px(x, y, a + 0.5, b, 3, 4, '#2a1d14');
      px(x, y, a, b + 0.5, 4, 3, '#2a1d14');
      px(x, y, a + 0.5, b + 0.5, 3, 3, '#9b6d42');
      px(x, y, a + 1, b + 0.5, 2, 1, snow ? '#e8f0f4' : '#c39a66');
      px(x, y, a + 0.5, b + 1, 1, 1, snow ? '#e8f0f4' : '#c39a66');
    };
    for (let i = 0; i < 4; i++) {
      if (up) heap(i * 4, 0.5);
      if (left) heap(0.5, i * 4);
      if (right) heap(11.5, i * 4);
      if (down) heap(i * 4, 11.5);
    }
    // where a trench turns, the corner between its two arms
    DIAGONALS.forEach(([dx, dy]) => {
      if (same(dx, 0) && same(0, dy) && !same(dx, dy)) heap(dx > 0 ? 12 : 0, dy > 0 ? 12 : 0);
    });
  };
  /** Which sides a road, creek or railroad goes on to. A lone end at the edge of the map runs off it. */
  const openSides = (x: number, y: number, joins: (nx: number, ny: number, dx: number, dy: number) => boolean) => {
    const open = SIDES.map(([dx, dy]) => joins(x + dx, y + dy, dx, dy));
    if (open.filter(Boolean).length === 1) {
      const far = (open.indexOf(true) + 2) % 4;
      if (at(x + SIDES[far][0], y + SIDES[far][1]) === null) open[far] = true;
    }
    return open;
  };
  /** The piece of road, creek or railroad that goes out on these sides. */
  const path = (pieces: Pieces, open: boolean[], x: number, y: number) => {
    let shape = open.reduce((sum, o, i) => sum + (o ? 1 << i : 0), 0);
    if (shape === 0) shape = 10;
    if (!pieces[4] && [1, 2, 4, 8].includes(shape)) shape = shape === 1 || shape === 4 ? 5 : 10;
    for (let quarters = 0; quarters < 4; quarters++) {
      // turn the wanted shape back until there is a tile for it
      const back = ((shape >> quarters) | (shape << (4 - quarters))) & 15;
      const i = pieces[back];
      if (i !== undefined) return tile(i, x, y, quarters);
    }
    // a junction without a tile of its own: one straight piece over another
    for (const quarters of [1, 0]) tile(pieces[5]!, x, y, quarters);
  };

  const { fortSumter, coast } = state.scenario;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height;
  /** Part of the sea, also under a wharf or a trestle. */
  const sea = (x: number, y: number): boolean => {
    if (!coast) return false;
    const t = at(x, y);
    return t === 'water' || t === 'bridge' || t === 'ford' || (t === 'objective' && SIDES.filter(([dx, dy]) => isWet(at(x + dx, y + dy))).length >= 3);
  };
  /** A crossing made in the battle over a wide river: a bridge of boats, or shallows where the water has fallen. */
  const overWide = (x: number, y: number) => inside(x, y) && !coast && (at(x, y) === 'bridge' || at(x, y) === 'ford') && MAP_LEGEND[state.scenario.map[y][x]] === 'water';
  const brick = fortSumter && (styled ?? (scene.textures.exists(FORT) ? (scene.textures.get(FORT).getSourceImage() as HTMLImageElement) : null));
  const fortRow = styled ? FORT_ROW : 0;
  const inFort = (x: number, y: number) => !!fortSumter && x >= fortSumter.x && x < fortSumter.x + 5 && y >= fortSumter.y && y < fortSumter.y + 4;

  // 1. Grass, or snow
  const snow = state.scenario.snow === true;
  const set = snow ? SNOW_SET : sandbar ? SAND_SET : dryWoods ? DRY_SET : SUMMER_SET;
  g.fillStyle = tone(set.color);
  g.fillRect(0, 0, width * size, height * size);
  const pattern = snow || sandbar ? undefined : GROUND_PATTERNS[style];
  if (pattern) {
    const cell = document.createElement('canvas');
    cell.width = cell.height = pattern.every * ZOOM;
    const c = cell.getContext('2d')!;
    const base = channels(tone(set.color));
    for (const [a, b, w, h, k] of pattern.spots) {
      c.fillStyle = `rgb(${base.map((v) => Math.min(255, Math.round(v * k))).join(',')})`;
      c.fillRect(a * ZOOM, b * ZOOM, w * ZOOM, h * ZOOM);
    }
    g.fillStyle = g.createPattern(cell, 'repeat')!;
    g.fillRect(0, 0, width * size, height * size);
  }
  if (sandbar) {
    // ripples that the wind made
    each((_, x, y) => {
      for (let i = 0; i < 9; i++) px(x, y, hash(x, y, i + 50) * 13, hash(x, y, i + 60) * 15.5, 1 + hash(x, y, i + 70) * 2.5, 0.5, i % 3 ? '#c9a96c' : '#ecd7a2');
    });
  }
  if (sheet && !snow && !sandbar) {
    // patches anywhere on the map, across the edges of the squares, about one for every four
    for (let y = -1; y < height; y += 2) {
      for (let x = -1; x < width; x += 2) {
        if (hash(x, y, 40) > 0.75) continue;
        const i = pick(dryWoods ? DRY_PATCHES : PATCHES, x, y);
        g.save();
        g.translate(Math.round((x + 1 + hash(x, y, 41) * 2) * S) * ZOOM, Math.round((y + 1 + hash(x, y, 42) * 2) * S) * ZOOM);
        g.rotate((Math.floor(hash(x, y, 43) * 4) * Math.PI) / 2);
        g.drawImage(sheet, (i % PER_ROW) * S, Math.floor(i / PER_ROW) * S, 2 * S, 2 * S, -size, -size, 2 * size, 2 * size);
        g.restore();
      }
    }
  }
  each((_, x, y) => (!sandbar || hash(x, y, 44) < 0.3) && tile(pick(set.ground, x, y), x, y));

  // 2. Wide water, with a sandy shore
  each((t, x, y) => {
    if (t !== 'water' && !(brick && inFort(x, y)) && !sea(x, y) && !overWide(x, y)) return;
    if (sheet) return tile(pick(SEA, x, y), x, y);
    px(x, y, 0, 0, T, T, WATER);
    for (let i = 0; i < 4; i++) px(x, y, Math.floor(hash(x, y, i + 20) * 12), 2 + i * 4, 2 + Math.floor(hash(x, y, i + 30) * 3), 1, i % 2 ? WATER_LIGHT : WATER_DARK);
  });
  const wideWater = state.terrain.some((row) => row.includes('water'));
  if (wideWater && sheet) beaches(g, sheet, width, height, (x, y) => inside(x, y) && !(coast ? sea(x, y) : isWet(at(x, y))), (x, y) => (coast ? sea(x, y) : at(x, y) === 'water' || overWide(x, y)), !coast, state.scenario.cliffs);
  each((t, x, y) => {
    if (t !== 'water' || sheet) return;
    const dry = (dx: number, dy: number) => at(x + dx, y + dy) !== null && !isWet(at(x + dx, y + dy)) && at(x + dx, y + dy) !== 'fort';
    for (const [dx, dy] of DIAGONALS) {
      if (!dry(dx, dy)) continue;
      px(x, y, dx > 0 ? 12 : 0, dy > 0 ? 12 : 0, 4, 4, SAND_DARK);
      px(x, y, dx > 0 ? 13 : 0, dy > 0 ? 13 : 0, 3, 3, SAND);
    }
    for (const [color, w] of [[SAND_DARK, 4], [SAND, 3]] as const) {
      for (const [dx, dy] of SIDES) {
        if (dry(dx, dy)) px(x, y, dx > 0 ? T - w : 0, dy > 0 ? T - w : 0, dx ? w : T, dy ? w : T, color);
      }
    }
  });

  // Reeds in the marsh, on low mud
  each((_, x, y) => {
    if (!sandbar || terrainAt(state, x, y) !== 'river') return;
    for (let i = 0; i < 5; i++) {
      const a = hash(x, y, i + 100) * 11;
      const b = 3 + hash(x, y, i + 110) * 10;
      px(x, y, a - 0.5, b + 1, 5.5, 1.5, '#4e5a2c');
      px(x, y, a, b + 0.5, 4.5, 1, '#6b7a38');
      for (let k = 0; k < 5; k++) {
        const tall = 2 + hash(x, y, i * 5 + k + 120) * 2.5;
        px(x, y, a + k, b + 1 - tall, 0.5, tall, k % 2 ? '#8fa04a' : '#5f7434');
      }
    }
  });

  // Torpedoes: kegs with a pointed cap, just under the surface
  each((_, x, y) => {
    if (terrainAt(state, x, y) !== 'mines') return;
    if (sheet) return tile(pick(MINES, x, y), x + (hash(x, y, 41) - 0.5) * 0.45, y + (hash(x, y, 42) - 0.5) * 0.45, 0, 0.8);
    for (const [a, b] of [[2 + Math.floor(hash(x, y, 41) * 3), 3], [9 + Math.floor(hash(x, y, 42) * 3), 9 + Math.floor(hash(x, y, 43) * 2)]]) {
      px(x, y, a - 1, b + 3, 5, 0.5, WATER_LIGHT);
      px(x, y, a, b, 3, 3, '#1d2733');
      px(x, y, a + 1, b - 1, 1, 1, '#1d2733');
      px(x, y, a, b + 1, 3, 0.5, '#8a5a34');
      px(x, y, a, b, 1, 0.5, '#6f8298');
    }
  });

  // A chain across the river, held up by old hulks at anchor
  each((_, x, y) => {
    if (terrainAt(state, x, y) !== 'chain') return;
    for (let b = 0; b < 16; b += 2) px(x, y, 7.5, b, 1, 1.4, b % 4 ? '#20252c' : '#5b6672');
    const a = 4 + Math.floor(hash(x, y, 81) * 2);
    // a mastless schooner, bow to the right, with the water breaking on her
    px(x, y, a - 1, 10, 10, 1, WATER_LIGHT);
    px(x, y, a, 5, 8, 5, '#2a1d14');
    px(x, y, a + 8, 6, 1, 3, '#2a1d14');
    px(x, y, a + 1, 6, 6, 3, '#7a5534');
    px(x, y, a + 1, 6, 6, 1, '#9a7046');
    px(x, y, a + 3, 6, 1, 3, '#4a3220');
    px(x, y, a + 5, 7, 1, 1, '#1a120c');
  });

  // 3. Creeks. A step to a diagonal neighbour has no tile, so those are drawn as a ribbon.
  const slanting = (x: number, y: number) => DIAGONALS.filter(([dx, dy]) => isWet(at(x + dx, y + dy)) && !isWet(at(x + dx, y)) && !isWet(at(x, y + dy)));
  const creekSides = (x: number, y: number) => openSides(x, y, (nx, ny) => isWet(at(nx, ny)));
  each((t, x, y) => {
    if (isWet(t) && t !== 'water' && !sea(x, y) && !overWide(x, y) && !slanting(x, y).length) path(CREEK, creekSides(x, y), x, y);
  });
  for (const [ring, [usual, slantWidth, straightWidth]] of RIBBON.entries()) {
    const color = style === 'original' ? usual : colorsOf(style).ribbon[ring];
    each((t, x, y) => {
      if (!isWet(t) || t === 'water' || sea(x, y) || overWide(x, y)) return;
      const slants = slanting(x, y);
      if (!slants.length) return;
      const open = creekSides(x, y);
      const ends: (readonly [number, number])[] = [...slants, ...SIDES.filter((_, i) => open[i])];
      if (ends.length === 1) {
        // the creek comes in from outside the map
        const off = SIDES.find(([dx, dy]) => at(x + dx, y + dy) === null && (dx === -ends[0][0] || dy === -ends[0][1]));
        if (off) ends.push(off);
      }
      // a slant runs on into the next tile's ribbon, a straight end stops at the edge
      g.fillStyle = color;
      for (const [dx, dy] of ends) {
        const w = dx && dy ? slantWidth : straightWidth;
        for (let i = 0; i <= S / 2 - (dx && dy ? 0 : w / 2); i++) {
          g.fillRect(((x + 0.5) * S + dx * i - w / 2) * ZOOM, ((y + 0.5) * S + dy * i - w / 2) * ZOOM, w * ZOOM, w * ZOOM);
        }
      }
    });
  }
  each((t, x, y) => {
    if (isWet(t) && t !== 'water' && !sea(x, y) && !overWide(x, y) && slanting(x, y).length) for (const [a, b] of [[7, 5], [8, 8], [7, 11]]) px(x, y, a, b, 1, 0.5, WATER_LIGHT);
  });

  // 4. Railroads, which cross the roads
  const unfinished = /unfinished/i.test(terrainNames?.rail ?? '');
  const isRail = (x: number, y: number) =>
    at(x, y) === 'rail' || (isRoad(at(x, y)) && at(x, y) !== 'objective' && ((at(x - 1, y) === 'rail' && at(x + 1, y) === 'rail') || (at(x, y - 1) === 'rail' && at(x, y + 1) === 'rail')));
  const rail = (x: number, y: number) => {
    const open = openSides(x, y, (nx, ny) => isRail(nx, ny) || at(nx, ny) === 'objective');
    if (!open.some(Boolean)) open[1] = open[3] = true;
    path(unfinished ? RAIL_BED : RAIL, open, x, y);
  };

  // 5. Roads. Sunken lanes and breastworks have a dark bank on both sides.
  // A road that runs along a line of works does not join it at every step, only at its ends or where it crosses.
  const works = (x: number, y: number) => at(x, y) === 'lane';
  const passesBy = (x: number, y: number, dx: number, dy: number) =>
    works(x, y) && works(x + dy, y + dx) && works(x - dy, y - dx) && !(isRoad(at(x + dx, y + dy)) && isRoad(at(x - dx, y - dy)));
  const roadSides = (x: number, y: number) =>
    openSides(x, y, (nx, ny, dx, dy) => {
      if (at(nx, ny) === 'ford') return isRoad(at(nx + dx, ny + dy));
      return isRoad(at(nx, ny)) && !passesBy(x, y, dx, dy) && !passesBy(nx, ny, dx, dy);
    });
  each((t, x, y) => {
    if ((t !== 'bridge' && t !== 'ford') || sea(x, y)) return;
    // the road runs right up to the water
    for (const [dx, dy] of SIDES) {
      const bank = (nx: number, ny: number) => isRoad(at(nx, ny)) && at(nx, ny) !== 'bridge';
      if (!bank(x + dx, y + dy) || (t === 'ford' && !bank(x - dx, y - dy))) continue;
      for (const [from, color] of [[5, '#6a4a26'], [5.5, '#b4824a']] as const) {
        px(x, y, dx ? (dx > 0 ? T - 4 : 0) : from, dy ? (dy > 0 ? T - 4 : 0) : from, dx ? 4 : T - from * 2, dy ? 4 : T - from * 2, color);
      }
    }
  });
  for (const lanes of [false, true]) {
    each((t, x, y) => {
      if (!isRoad(t) || t === 'bridge' || sea(x, y) || (t === 'lane') !== lanes) return;
      const open = roadSides(x, y);
      const building = t === 'house' || t === 'town' || t === 'ruins' || t === 'objective';
      if (!building || open.some(Boolean)) path(lanes ? LANE : ROAD, open, x, y);
    });
  }
  each((t, x, y) => {
    if (isRail(x, y) && t !== 'bridge') rail(x, y);
  });

  // Wharves and trestles over the sea
  each((t, x, y) => {
    if (!sea(x, y) || t === 'water') return;
    const railroad = (nx: number) => at(nx, y) === 'rail' || at(nx, y) === 'bridge';
    if (t === 'bridge' && (railroad(x - 1) || railroad(x + 1))) tile(TRESTLE, x, y);
    else tile(t === 'ford' ? BROKEN_WHARF : WHARF, x, y);
  });

  // 6. Everything that stands on the ground
  // Fort Sumter first, so that what engineers dig or set in its yard is seen
  if (brick && fortSumter) {
    const { w, h, above } = FORT_SIZE;
    g.drawImage(brick, 0, fortRow, w, h, fortSumter.x * size, fortSumter.y * size - above * ZOOM, w * ZOOM, h * ZOOM);
  }
  const woods = snow ? SNOW_WOODS : dryWoods ? DRY_WOODS : WOODS[season(state.scenario.date)];
  each((t, x, y) => {
    if ((t === 'ford' || t === 'bridge') && sea(x, y)) return;
    switch (t) {
      case 'woods':
        tile(pick(woods, x, y), x, y, 0, 1.12);
        break;
      case 'hill':
        tile(pick(set.hills, x, y), x, y, 0, 1.3);
        break;
      case 'ford': {
        if (overWide(x, y)) {
          // a band of pale shallows over the river, with sand showing through it
          const eastWest = [at(x - 1, y), at(x + 1, y)].some((n) => n === 'ford' || isRoad(n));
          const band = (along: number, across: number, w: number, h: number, color: string) => (eastWest ? px(x, y, along, across, w, h, color) : px(x, y, across, along, h, w, color));
          band(0, 3, 16, 10, '#5b93ad');
          band(0, 4.5, 16, 7, '#7faeb0');
          for (let i = 0; i < 6; i++) band(Math.floor(hash(x, y, i + 90) * 12), 5 + Math.floor(hash(x, y, i + 95) * 5), 2 + Math.floor(hash(x, y, i + 98) * 3), 1, i % 2 ? '#b9b48c' : '#d5e4df');
          break;
        }
        const northSouth = isWet(at(x, y - 1)) || isWet(at(x, y + 1));
        // a sandy shallow from bank to bank, with stepping stones over it
        const bar = (along: number, across: number, w: number, h: number, color: string) =>
          northSouth ? px(x, y, across, along, h, w, color) : px(x, y, along, across, w, h, color);
        bar(4, 5, 8, 6, '#7f9c98');
        bar(5, 4.5, 6, 7, '#b5ab80');
        for (const [along, across] of [[5.5, 5], [8.5, 6.5], [6, 8], [8.5, 9.5]]) {
          bar(along, across, 2, 1.5, '#4b4740');
          bar(along, across, 1.5, 1, '#c9c4b4');
        }
        break;
      }
      case 'bridge': {
        const kind = /stone/i.test(terrainNames?.bridge ?? '') ? BRIDGE.stone : BRIDGE.wood;
        // a bridge the engineers laid runs the way they faced; the map's own run with their road
        const laid = laidBridge(state, x, y);
        const eastWest = laid ? !!laid.eastWest : isRoad(at(x - 1, y)) || isRoad(at(x + 1, y));
        if (overWide(x, y)) {
          // planks from tile to tile, on two boats that point up and down the river
          const plank = (along: number, across: number, w: number, h: number, color: string) => (eastWest ? px(x, y, along, across, w, h, color) : px(x, y, across, along, h, w, color));
          for (const a of [2, 10]) {
            plank(a, 2, 4, 12, '#2a1d14');
            plank(a + 0.5, 1.5, 3, 13, '#2a1d14');
            plank(a + 0.5, 2.5, 3, 11, '#7a5534');
            plank(a + 1, 3, 2, 10, '#4a3220');
          }
          plank(0, 4.5, 16, 7, '#2a1d14');
          for (let a = 0; a < 16; a += 2) plank(a, 5, 1.5, 6, a % 4 ? '#9a7046' : '#b4824a');
          break;
        }
        tile(kind, x, y, eastWest ? 0 : 1, kind === BRIDGE.stone ? 1.15 : 1);
        if (isRail(x, y)) rail(x, y);
        break;
      }
      case 'fort': {
        const same = (dx: number, dy: number) => at(x + dx, y + dy) === 'fort';
        const beside = same(-1, 0) || same(1, 0);
        const above = same(0, -1) || same(0, 1);
        if (brick) {
          if (!inFort(x, y)) g.drawImage(brick, FORT_SIZE.w, fortRow, S, S, x * size, y * size, size, size);
        } else if (coast) {
          // a brick fort: earth inside, and a wall with a pale coping along every outer side
          px(x, y, 0, 0, T, T, '#8f8152');
          for (let i = 0; i < 5; i++) px(x, y, Math.floor(hash(x, y, i + 50) * 14), Math.floor(hash(x, y, i + 60) * 15), 2, 0.5, '#7d7046');
          for (const [w, color] of [[4, '#2a1512'], [3.5, '#8c4034'], [1, '#c9a58c'], [0.5, '#2a1512']] as const) {
            for (const [dx, dy] of SIDES) {
              if (!same(dx, dy)) px(x, y, dx > 0 ? T - w : 0, dy > 0 ? T - w : 0, dx ? w : T, dy ? w : T, color);
            }
          }
        } else if (style !== 'original') {
          trench(x, y, same);
        } else {
          if (above) tile(set.trench, x, y, 1);
          if (beside) tile(set.trench, x, y);
          if (!above && !beside) tile(set.shortTrench, x, y, 0, 1.1);
        }
        break;
      }
      case 'works': {
        // earthworks dug in the battle: a breastwork joined to its neighbours, like a fort's, but not to brick walls
        const same = (dx: number, dy: number) => at(x + dx, y + dy) === 'works' || (!brick && !coast && at(x + dx, y + dy) === 'fort');
        const beside = same(-1, 0) || same(1, 0);
        const above = same(0, -1) || same(0, 1);
        if (style !== 'original') {
          trench(x, y, same);
          break;
        }
        if (above) tile(set.trench, x, y, 1);
        if (beside) tile(set.trench, x, y);
        if (!above && !beside) tile(set.shortTrench, x, y, 0, 1.1);
        break;
      }
      case 'ditch': {
        // cut straight down into the clay, with ice on the bottom where it has been cold
        const same = (dx: number, dy: number) => at(x + dx, y + dy) === 'ditch';
        for (const [m, color] of [[1, '#9b6d42'], [2, '#5d3f26'], [4, '#3a281b']] as const) {
          const [l, r, u, d] = [same(-1, 0) ? 0 : m, same(1, 0) ? 0 : m, same(0, -1) ? 0 : m, same(0, 1) ? 0 : m];
          px(x, y, l, u, T - l - r, T - u - d, color);
        }
        for (let i = 0; i < 4; i++) px(x, y, 5 + Math.floor(hash(x, y, i + 80) * 6), 5 + Math.floor(hash(x, y, i + 90) * 6), 2 + (i % 2), 1, snow ? '#a9c9d8' : '#5d3f26');
        break;
      }
      case 'mud': {
        // plowed furrows under water, and here and there a shoe that somebody has left behind
        const same = (dx: number, dy: number) => at(x + dx, y + dy) === 'mud';
        const [l, r, u, d] = [same(-1, 0) ? 0 : 1.5, same(1, 0) ? 0 : 1.5, same(0, -1) ? 0 : 1.5, same(0, 1) ? 0 : 1.5];
        px(x, y, l, u, T - l - r, T - u - d, '#7a5836');
        for (let i = 0; i < 4; i++) px(x, y, l, u + 1.5 + i * 4, T - l - r, 1, '#624528');
        for (let i = 0; i < 3; i++) {
          const [a, b, w] = [2 + hash(x, y, i + 60) * 7, 2 + Math.floor(hash(x, y, i + 70) * 3) * 4, 3 + hash(x, y, i + 75) * 3];
          px(x, y, a, b, w, 1.5, '#8fa3a6');
          px(x, y, a + 0.5, b, w - 1.5, 0.5, '#c3d0d0');
        }
        if (hash(x, y, 77) < 0.3) {
          px(x, y, 8, 10.5, 3.5, 1.5, '#241a14');
          px(x, y, 8, 9, 1.5, 2, '#241a14');
          px(x, y, 8, 12, 3.5, 0.5, '#9b6d42');
        }
        break;
      }
      case 'corn':
        // rows of stalks higher than a man, ripe at the top
        for (let row = 0; row < 5; row++) {
          for (let i = 0; i < 8; i++) {
            const [a, b] = [i * 2 + (row % 2) + hash(x * 8 + i, y * 5 + row) * 0.7, row * 3.1 - 1.5 + hash(x * 8 + i, y * 5 + row, 1)];
            px(x, y, a, b + 1, 0.75, 4, '#4f6128');
            px(x, y, a - 0.6, b + 1.8, 0.75, 1.4, '#7d8f3a');
            px(x, y, a + 0.6, b + 2.6, 0.75, 1.4, '#95a044');
            px(x, y, a, b, 0.75, 1.2, hash(x * 8 + i, y * 5 + row, 2) < 0.4 ? '#f0d98a' : '#c9a94e');
          }
        }
        break;
      case 'stubble':
        // what stands of the stalks, and what lies between them
        for (let row = 0; row < 5; row++) {
          for (let i = 0; i < 8; i++) {
            const [a, b, lies] = [i * 2 + (row % 2) + hash(x * 8 + i, y * 5 + row) * 0.7, row * 3.1 + 1 + hash(x * 8 + i, y * 5 + row, 1), hash(x * 8 + i, y * 5 + row, 2)];
            if (lies < 0.55) px(x, y, a, b, 0.6, 1.1, '#6d6a30');
            else px(x, y, a - 0.8, b, 2.2, 0.6, lies < 0.8 ? '#b79c50' : '#8c8038');
          }
        }
        break;
      case 'burnt':
        tile(BURNT_WOODS, x, y, 0, 1.12);
        break;
      case 'ruins': {
        // where a barn stood, its frame
        const village = state.works?.some((w) => w.x === x && w.y === y && w.was === 'town');
        tile(!village && BARNS.includes(pick(set.farms, x, y)) ? BURNT.barn : BURNT.house, x, y, 0, 1.12);
        break;
      }
      case 'spikes': {
        // two rows of logs, with stakes through them that stick out to both sides
        for (const b of [5, 12]) {
          px(x, y, 1, b - 0.5, 14, 2, '#5b3d24');
          px(x, y, 1, b - 0.5, 14, 0.5, '#8a6238');
          for (let i = 0; i < 5; i++) {
            const a = 2 + i * 2.75;
            for (const way of [-1, 1]) {
              for (let k = 0; k < 6; k++) px(x, y, a + way * k * 0.35, b + (k + 1) * 0.5 * -1 - 0.5, 0.75, 0.75, k > 3 ? '#f0dcae' : '#b98a52');
              for (let k = 0; k < 4; k++) px(x, y, a + way * k * 0.35, b + 1.5 + k * 0.5, 0.75, 0.75, '#6e4a2a');
            }
          }
        }
        break;
      }
      case 'wire': {
        // stumps, and a strand of telegraph wire from each to the next, on into the tiles beside it
        const stumps = [[3, 4], [11, 3], [7, 10], [13, 12]];
        const strand = (a: number, b: number, c: number, d: number) => {
          for (let i = 0; i <= 24; i++) px(x, y, a + ((c - a) * i) / 24, b + ((d - b) * i) / 24, 0.5, 0.5, '#4a4f57');
        };
        strand(3, 4, 11, 3); strand(11, 3, 7, 10); strand(7, 10, 13, 12); strand(3, 4, 7, 10);
        if (at(x + 1, y) === 'wire') { strand(11, 3, 19, 4); strand(13, 12, 19, 4); }
        if (at(x, y + 1) === 'wire') { strand(7, 10, 3, 20); strand(13, 12, 11, 19); }
        for (const [a, b] of stumps) {
          px(x, y, a - 1, b - 0.5, 2.5, 3, '#4b3422');
          px(x, y, a - 1, b - 1, 2.5, 1.5, '#d2ab74');
          px(x, y, a - 0.25, b - 0.5, 1, 0.5, '#9b6d42');
        }
        break;
      }
      case 'crater': {
        // a ragged pit of clay, drawn once for all the crater tiles that touch, with a rim of thrown-up earth around it
        if (at(x - 1, y) === 'crater' || at(x, y - 1) === 'crater') break;
        const pit: [number, number][] = [[x, y]];
        for (const [i, j] of pit) for (const [di, dj] of SIDES) if (at(i + di, j + dj) === 'crater' && !pit.some(([a, b]) => a === i + di && b === j + dj)) pit.push([i + di, j + dj]);
        const N = 32;
        const k = T / N;
        /** Smooth noise from 0 to 1, in lumps `s` wide. */
        const lumps = (a: number, b: number, s: number, seed: number) => {
          const [i, j] = [Math.floor(a / s), Math.floor(b / s)];
          const ease = (v: number) => v * v * (3 - 2 * v);
          const [u, v] = [ease(a / s - i), ease(b / s - j)];
          const h = (c: number, d: number) => hash(i + c + 50, j + d + 50, seed);
          return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v;
        };
        const xs = pit.map((p) => p[0]);
        const ys = pit.map((p) => p[1]);
        for (let b = (Math.min(...ys) - 1) * N; b < (Math.max(...ys) + 2) * N; b++) {
          for (let a = (Math.min(...xs) - 1) * N; a < (Math.max(...xs) + 2) * N; a++) {
            // how far it is from the middle line of the pit
            let d = Infinity;
            for (const [i, j] of pit) {
              const [cx, cy] = [(i + 0.5) * N, (j + 0.5) * N];
              d = Math.min(d, Math.hypot(a - cx, b - cy));
              if (at(i, j + 1) === 'crater') d = Math.min(d, Math.hypot(a - cx, Math.max(cy - b, 0, b - cy - N)));
              if (at(i + 1, j) === 'crater') d = Math.min(d, Math.hypot(Math.max(cx - a, 0, a - cx - N), b - cy));
            }
            const depth = 14 - d + (lumps(a, b, 9, 71) - 0.5) * 9 + (lumps(a, b, 4, 72) - 0.5) * 5;
            const grain = hash(a, b, 73);
            const put = (color: string) => px(0, 0, a * k, b * k, k, k, color);
            // clods on the grass, the rim, then the walls, lit on the south and east, and the floor
            if (depth < -9) continue;
            if (depth < -3) {
              if (grain < 0.1 + (depth + 9) * 0.07) put(grain < 0.12 ? '#6f4a2b' : '#a87a4a');
              continue;
            }
            const lit = (b - (Math.min(...ys) + Math.max(...ys) + 1) * N * 0.5) / (N * pit.length) + (lumps(a, b, 6, 74) - 0.5) * 0.9;
            const shade = depth < 1 ? 0 : depth < 5 ? (lit > 0.1 ? 1 : 2) : depth < 10 ? (lit > 0.2 ? 2 : 3) : lit > 0.3 ? 3 : 4;
            put(['#c39a68', '#9b6d42', '#7b5331', '#5d3f26', '#472f1d'][Math.min(4, shade + (grain > 0.88 ? 1 : 0))]);
          }
        }
        break;
      }
      case 'house':
        tile(pick(set.farms, x, y), x, y, 0, 1.12);
        break;
      case 'town':
        tile(pick(set.village, x, y), x, y, 0, 1.12);
        break;
      case 'objective':
        tile(set.objective, x, y, 0, 1.1);
        break;
    }
  });
  for (const s of state.scenario.scenery ?? []) tile(SCENERY[s.kind], s.x, s.y, 0, s.kind === 'lighthouse' ? 1.3 : 0.9);
}

/**
 * Beaches, a pixel at a time: how far a pixel is from the nearest land says which row of the strip of
 * beach it gets, so the strip bends around every corner. The sand runs a little way onto the land.
 * A river has a narrower beach and no surf.
 */
function beaches(g: CanvasRenderingContext2D, sheet: HTMLImageElement | HTMLCanvasElement, width: number, height: number, dry: (x: number, y: number) => boolean, open: (x: number, y: number) => boolean, river: boolean, cliffs: Scenario['cliffs'] = []) {
  const canvas = document.createElement('canvas');
  /** The pixels of four tiles that join. */
  const strip = (tile: number) => {
    const cut = document.createElement('canvas');
    cut.width = 4 * S;
    cut.height = S;
    const s = cut.getContext('2d')!;
    s.drawImage(sheet, (tile % PER_ROW) * S, Math.floor(tile / PER_ROW) * S, 4 * S, S, 0, 0, 4 * S, S);
    return s.getImageData(0, 0, 4 * S, S).data;
  };
  const from = strip(BEACH);
  const banks = cliffs.map((c) => ({ area: c.area, data: strip(CLIFFS[c.kind]) }));
  const bankAt = (x: number, y: number) => (dry(x, y) ? banks.find(({ area: [x0, y0, x1, y1] }) => x >= x0 && x <= x1 && y >= y0 && y <= y1) : undefined);
  /** The cliff nearest to a pixel in the water, unless a beach is nearer. */
  const bankNear = (x: number, y: number) => {
    const tx = Math.floor(x / S);
    const ty = Math.floor(y / S);
    let best = Infinity;
    let bank: (typeof banks)[number] | undefined;
    for (let j = ty - 1; j <= ty + 1; j++) {
      for (let i = tx - 1; i <= tx + 1; i++) {
        if (!dry(i, j)) continue;
        const d = Math.hypot(Math.max(i * S - x, 0, x - (i * S + S - 1)), Math.max(j * S - y, 0, y - (j * S + S - 1)));
        if (d >= best) continue;
        best = d;
        bank = bankAt(i, j);
      }
    }
    return bank;
  };
  canvas.width = width * S;
  canvas.height = height * S;
  const c = canvas.getContext('2d')!;
  const out = c.createImageData(canvas.width, canvas.height);
  /** Distance from a pixel to the nearest tile that is dry (or wet), with inner corners rounded off. */
  const reach = (x: number, y: number, want: (x: number, y: number) => boolean): number => {
    const tx = Math.floor(x / S);
    const ty = Math.floor(y / S);
    const a = x - tx * S + 0.5;
    const b = y - ty * S + 0.5;
    const h = Math.min(want(tx - 1, ty) ? a : S, want(tx + 1, ty) ? S - a : S);
    const v = Math.min(want(tx, ty - 1) ? b : S, want(tx, ty + 1) ? S - b : S);
    const round = 18;
    if (h < round && v < round) return Math.max(0, round - Math.hypot(round - h, round - v));
    let d = Math.min(h, v);
    for (const [dx, dy] of DIAGONALS) if (want(tx + dx, ty + dy)) d = Math.min(d, Math.hypot(dx > 0 ? S - a : a, dy > 0 ? S - b : b));
    return d;
  };
  const wet = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && open(x, y);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const land = dry(Math.floor(x / S), Math.floor(y / S));
      if (!land && !wet(Math.floor(x / S), Math.floor(y / S))) continue; // a creek
      const d = reach(x, y, land ? wet : dry);
      const bank = !banks.length || d > S ? undefined : land ? bankAt(Math.floor(x / S), Math.floor(y / S)) : bankNear(x, y);
      if (bank) {
        const row = S - 1 - CLIFF_FOOT + Math.round(land ? -d : d);
        const o = (y * canvas.width + x) * 4;
        // along the bank: west to east if it runs that way, or else north to south
        const to = land ? wet : dry;
        const flat = Math.abs(reach(x, y + 1, to) - reach(x, y - 1, to)) >= Math.abs(reach(x + 1, y, to) - reach(x - 1, y, to));
        const i = (row * 4 * S + ((flat ? x : y) % (4 * S))) * 4;
        const rock = row >= 0 && row < S && bank.data[i + 3] > 0;
        // light water along its foot
        if (rock || (!land && row < S + 3)) for (let k = 0; k < 4; k++) out.data[o + k] = rock ? bank.data[i + k] : from[k];
        continue;
      }
      const wave = Math.sin((x + y) / 7) + Math.sin((x - y) / 11);
      if (land ? d > 1.5 + wave * 0.7 : d > (river ? RIVER_SHALLOWS : SHALLOWS) + wave) continue;
      const row = land ? BEACH_LAND : river && d > RIVER_SAND + wave * 0.4 ? 0 : Math.max(0, BEACH_LAND - Math.floor(d));
      const i = (row * 4 * S + ((x + y) % (4 * S))) * 4;
      const o = (y * canvas.width + x) * 4;
      for (let k = 0; k < 4; k++) out.data[o + k] = from[i + k];
    }
  }
  c.putImageData(out, 0, 0);
  g.drawImage(canvas, 0, 0, canvas.width * ZOOM, canvas.height * ZOOM);
}

/** What the trees look like, from the month in a battle's date. */
function season(date: string): keyof typeof WOODS {
  if (/^(nov|dec|jan|feb|mar)/i.test(date)) return 'winter';
  if (/^oct/i.test(date)) return 'autumn';
  return /^sep/i.test(date) ? 'early' : 'summer';
}

/** The painted map, in its place on the screen. It is painted again when another terrain style is chosen. */
export function addMap(scene: Phaser.Scene, state: GameState): Phaser.GameObjects.Image {
  const image = scene.add.image(MAP_X, MAP_Y, mapTexture(scene, state)).setOrigin(0);
  const repaint = () => {
    if (image.active) image.setTexture(mapTexture(scene, state));
  };
  const update = () => {
    const style = getTerrainStyle();
    if (style !== 'original' && !styleSheets.has(style)) void loadStyle(style).then((there) => there && repaint());
    else repaint();
  };
  image.once('destroy', watchTerrain(update));
  if (getTerrainStyle() !== styleNow()) update();
  return image;
}
