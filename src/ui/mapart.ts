// Paints a battle map. Most of it comes from a set of 16x16 pixel tiles by Andre Mari
// Coppola (see assets/tiles/CREDITS.md). What the set lacks is drawn here in its colors:
// hills, trenches, fort walls, sunken lanes, railroads, fords, shores and diagonal creeks.

import * as Phaser from 'phaser';
import { terrainAt } from '../engine/rules';
import type { GameState, Terrain } from '../engine/types';
import { MAP_X, MAP_Y, TILE } from './theme';

const SHEET = 'map-tiles';
const SHEET_URL = new URL('../assets/tiles/terrain.png', import.meta.url).href;
/** Size of a tile in the sheet, and tiles in a row of it. */
const T = 16;
const PER_ROW = 8;

// Roads and creeks come in one tile for each set of open sides: north 1, east 2, south 4, west 8
const SHAPES = [3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15];
const GRASS = [0, 1, 2, 3];
const WOODS = [4, 5, 6];
const DIRT = 7;
const RIVER = 18;
const BRIDGE = { wood: 29, stone: 31 };
const FARMS = [33, 35, 36];
const VILLAGE = [34, 35, 36];
const OBJECTIVE = 37;

const WATER = '#68a8c8';
const WATER_DARK = '#6075bb';
const WATER_LIGHT = '#a8d8e8';
const SAND = '#f8eec7';
const SAND_DARK = '#dbb776';

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
const DIAGONALS = [[1, -1], [1, 1], [-1, 1], [-1, -1]] as const;

/** Call from the first scene's preload(). */
export function loadMapTiles(scene: Phaser.Scene) {
  if (!scene.textures.exists(SHEET)) scene.load.image(SHEET, SHEET_URL);
}

/** Deterministic pseudo-random number in [0,1) for a tile, so decoration is stable. */
function hash(x: number, y: number, n = 0): number {
  let h = (x * 374761393 + y * 668265263 + n * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const isWet = (t: Terrain | null) => t === 'river' || t === 'ford' || t === 'bridge' || t === 'water';
const isRoad = (t: Terrain | null) => t === 'road' || t === 'bridge' || t === 'house' || t === 'town' || t === 'objective' || t === 'lane';

/** The whole map as one texture, painted the first time that it is needed. */
export function mapTexture(scene: Phaser.Scene, state: GameState): string {
  const key = `map-${state.scenario.id}`;
  if (scene.textures.exists(key)) return key;
  const { width, height } = state.scenario;
  const small = document.createElement('canvas');
  small.width = width * T;
  small.height = height * T;
  paint(small.getContext('2d')!, scene, state);
  // 16 does not go evenly into a tile on the screen: enlarge it sharply first, then reduce it smoothly
  const big = document.createElement('canvas');
  big.width = small.width * 6;
  big.height = small.height * 6;
  const b = big.getContext('2d')!;
  b.imageSmoothingEnabled = false;
  b.drawImage(small, 0, 0, big.width, big.height);
  const texture = scene.textures.createCanvas(key, width * TILE, height * TILE)!;
  texture.context.imageSmoothingQuality = 'high';
  texture.context.drawImage(big, 0, 0, texture.width, texture.height);
  texture.refresh();
  return key;
}

function paint(g: CanvasRenderingContext2D, scene: Phaser.Scene, state: GameState) {
  const { width, height, terrainNames } = state.scenario;
  const sheet = scene.textures.exists(SHEET) ? (scene.textures.get(SHEET).getSourceImage() as HTMLImageElement) : null;
  const at = (x: number, y: number): Terrain | null => (x >= 0 && y >= 0 && x < width && y < height ? terrainAt(state, x, y) : null);
  const tile = (i: number, x: number, y: number) => {
    if (sheet) g.drawImage(sheet, (i % PER_ROW) * T, Math.floor(i / PER_ROW) * T, T, T, x * T, y * T, T, T);
  };
  const pick = (from: number[], x: number, y: number) => from[Math.floor(hash(x, y, 3) * from.length)];
  /** A rectangle of the tile's own pixels. */
  const px = (x: number, y: number, a: number, b: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x * T + a, y * T + b, w, h);
  };
  const each = (draw: (t: Terrain, x: number, y: number) => void) => {
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) draw(at(x, y)!, x, y);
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
  const path = (first: number, open: boolean[], x: number, y: number) => {
    let shape = open.reduce((sum, o, i) => sum + (o ? 1 << i : 0), 0);
    if (shape === 1 || shape === 4) shape = 5;
    if (shape === 0 || shape === 2 || shape === 8) shape = 10;
    tile(first + SHAPES.indexOf(shape), x, y);
  };

  // 1. Grass
  g.fillStyle = '#79d748';
  g.fillRect(0, 0, width * T, height * T);
  each((_, x, y) => tile(GRASS[((x + y) % 2) + (hash(x, y) < 0.65 ? 2 : 0)], x, y));

  // 2. Wide water, with a sandy shore
  each((t, x, y) => {
    if (t !== 'water') return;
    px(x, y, 0, 0, T, T, WATER);
    for (let i = 0; i < 4; i++) px(x, y, Math.floor(hash(x, y, i + 20) * 12), 2 + i * 4, 2 + Math.floor(hash(x, y, i + 30) * 3), 1, i % 2 ? WATER_LIGHT : WATER_DARK);
  });
  each((t, x, y) => {
    if (t !== 'water') return;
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

  // 3. Creeks. A step to a diagonal neighbour has no tile, so those are drawn as a ribbon.
  const slanting = (x: number, y: number) => DIAGONALS.filter(([dx, dy]) => isWet(at(x + dx, y + dy)) && !isWet(at(x + dx, y)) && !isWet(at(x, y + dy)));
  const creekSides = (x: number, y: number) => openSides(x, y, (nx, ny) => isWet(at(nx, ny)));
  each((t, x, y) => {
    if (isWet(t) && t !== 'water' && !slanting(x, y).length) path(RIVER, creekSides(x, y), x, y);
  });
  for (const [color, size] of [[WATER_DARK, 8], [WATER, 6]] as const) {
    each((t, x, y) => {
      if (!isWet(t) || t === 'water') return;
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
      for (const [dx, dy] of ends) for (let i = 0; i <= T / 2 - (dx && dy ? 0 : size / 2); i++) px(x, y, T / 2 + dx * i - size / 2, T / 2 + dy * i - size / 2, size, size, color);
    });
  }
  each((t, x, y) => {
    if (isWet(t) && t !== 'water' && slanting(x, y).length) for (const [a, b] of [[6, 4], [8, 8], [6, 12]]) px(x, y, a, b, 2, 1, WATER_LIGHT);
  });

  // 4. Railroads, which cross the roads
  const unfinished = /unfinished/i.test(terrainNames?.rail ?? '');
  const isRail = (x: number, y: number) =>
    at(x, y) === 'rail' || (isRoad(at(x, y)) && at(x, y) !== 'objective' && ((at(x - 1, y) === 'rail' && at(x + 1, y) === 'rail') || (at(x, y - 1) === 'rail' && at(x, y + 1) === 'rail')));
  const rails = () =>
    each((_, x, y) => {
      if (!isRail(x, y)) return;
      const open = openSides(x, y, (nx, ny) => isRail(nx, ny) || at(nx, ny) === 'objective');
      if (!open.some(Boolean)) open[1] = open[3] = true;
      const strip = (from: number, w: number, color: string) =>
        SIDES.forEach(([dx, dy], i) => {
          if (open[i]) px(x, y, dx ? (dx > 0 ? 8 : 0) : from, dy ? (dy > 0 ? 8 : 0) : from, dx ? 8 : w, dy ? 8 : w, color);
        });
      px(x, y, 3, 3, 10, 10, '#a89878');
      strip(3, 10, '#a89878');
      SIDES.forEach(([dx, dy], i) => {
        if (open[i]) for (const k of [1, 5]) px(x, y, dx ? (dx > 0 ? 7 + k : k) : 4, dy ? (dy > 0 ? 7 + k : k) : 4, dx ? 2 : 8, dy ? 2 : 8, '#6b4a3a');
      });
      if (unfinished) return;
      const turn = (open[0] || open[2]) && (open[1] || open[3]);
      if (turn) px(x, y, 5, 5, 6, 6, '#3f3a44');
      if (turn) px(x, y, 6, 6, 4, 4, '#a89878');
      for (const from of [5, 10]) strip(from, 1, '#3f3a44');
    });

  // 5. Roads. Sunken lanes and breastworks get a dark bank on both sides.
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
    if (t !== 'lane') return;
    const open = roadSides(x, y);
    if (!open.some(Boolean)) open[1] = open[3] = true;
    for (const [from, color] of [[1, '#5c4130'], [2, '#8a6242']] as const) {
      const w = T - from * 2;
      px(x, y, from, from, w, w, color);
      SIDES.forEach(([dx, dy], i) => {
        if (open[i]) px(x, y, dx ? (dx > 0 ? 8 : 0) : from, dy ? (dy > 0 ? 8 : 0) : from, dx ? 8 : w, dy ? 8 : w, color);
      });
    }
  });
  each((t, x, y) => {
    if (t !== 'bridge' && t !== 'ford') return;
    // the road runs right up to the water
    const bank = (nx: number, ny: number) => isRoad(at(nx, ny)) && at(nx, ny) !== 'bridge';
    for (const [dx, dy] of SIDES) {
      if (!bank(x + dx, y + dy) || !bank(x - dx, y - dy)) continue;
      for (const [from, color] of [[4, '#9b685b'], [5, '#ba936b']] as const) {
        px(x, y, dx ? (dx > 0 ? T - 4 : 0) : from, dy ? (dy > 0 ? T - 4 : 0) : from, dx ? 4 : T - from * 2, dy ? 4 : T - from * 2, color);
      }
    }
  });
  each((t, x, y) => {
    if (!isRoad(t) || t === 'bridge') return;
    const open = roadSides(x, y);
    const building = t === 'house' || t === 'town' || t === 'objective';
    if (!building || open.some(Boolean)) path(DIRT, open, x, y);
  });
  rails();

  // 6. Everything that stands on the ground
  const brick = /wall/i.test(terrainNames?.fort ?? '');
  each((t, x, y) => {
    switch (t) {
      case 'woods':
        tile(pick(WOODS, x, y), x, y);
        break;
      case 'hill':
        paintHill((a, b, w, h, color) => px(x, y, a, b, w, h, color));
        break;
      case 'ford': {
        const northSouth = isWet(at(x, y - 1)) || isWet(at(x, y + 1));
        for (let i = 0; i < 5; i++) {
          const along = 1 + i * 3;
          const across = 6 + (i % 2) * 2;
          px(x, y, northSouth ? along : across, northSouth ? across : along, 2, 2, i % 2 ? '#e8dcc0' : '#c9b998');
        }
        break;
      }
      case 'bridge': {
        const kind = /stone/i.test(terrainNames?.bridge ?? '') ? BRIDGE.stone : BRIDGE.wood;
        const eastWest = isRoad(at(x - 1, y)) || isRoad(at(x + 1, y));
        tile(kind + (eastWest ? 0 : 1), x, y);
        break;
      }
      case 'fort': {
        const same = (dx: number, dy: number) => at(x + dx, y + dy) === 'fort';
        const beside = same(-1, 0) || same(1, 0);
        const above = same(0, -1) || same(0, 1);
        if (brick) paintWall((a, b, w, h, color) => px(x, y, a, b, w, h, color));
        else {
          if (above) paintTrench((a, b, w, h, color) => px(x, y, b, a, h, w, color));
          if (beside || !above) paintTrench((a, b, w, h, color) => px(x, y, a, b, w, h, color));
        }
        break;
      }
      case 'house':
        tile(pick(FARMS, x, y), x, y);
        break;
      case 'town':
        tile(pick(VILLAGE, x, y), x, y);
        break;
      case 'objective':
        tile(OBJECTIVE, x, y);
        break;
    }
  });
}

type Rect = (a: number, b: number, w: number, h: number, color: string) => void;

function paintHill(r: Rect) {
  r(3, 14, 11, 1, 'rgba(30, 60, 20, 0.45)');
  [6, 10, 12, 14, 14, 16, 16, 16, 16, 14, 10].forEach((w, i) => {
    const a = 8 - w / 2;
    r(a, i + 3, w, 1, i > 7 ? '#8f7a3e' : i > 5 ? '#a8a04a' : '#b9d45c');
    if (i < 6) r(a + 1, i + 3, Math.max(1, Math.round(w / 2 - 2 - i / 2)), 1, '#dcec8a');
    r(a, i + 3, 1, 1, '#6d7a34');
    r(a + w - 1, i + 3, 1, 1, '#5f5a2c');
  });
  r(5, 3, 6, 1, '#eef5a8');
  for (let i = 0; i < 5; i++) r(2 + i * 3, 9 + (i % 2), 1, 3, '#75602f');
}

function paintTrench(r: Rect) {
  r(0, 4, T, 9, '#5c4130');
  r(0, 4, T, 3, '#c89a66');
  r(0, 4, T, 1, '#e6c490');
  r(0, 7, T, 1, '#8a6242');
  for (let i = 0; i < 4; i++) r(i * 4 + 1, 8, 1, 5, '#3f2b20');
  r(0, 12, T, 1, '#3f2b20');
}

function paintWall(r: Rect) {
  r(0, 0, T, T, '#b5725a');
  for (let i = 0; i < 4; i++) {
    r(0, i * 4, T, 1, '#d99c7c');
    r(0, i * 4 + 3, T, 1, '#7a4a3c');
    for (const k of [2, 10]) r(k + (i % 2) * 4, i * 4, 1, 3, '#7a4a3c');
  }
}

/** Where the painted map goes on the screen. */
export const addMap = (scene: Phaser.Scene, state: GameState) => scene.add.image(MAP_X, MAP_Y, mapTexture(scene, state)).setOrigin(0);
