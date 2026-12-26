// The looks of the ground to choose from in the options (Terrain style). Each is one sheet with the tiles of terrain.png in the same
// places and Fort Sumter under them, and a list of colors for what mapart.ts draws itself. art/pixellab/build_terrain_styles.py makes both.

import COLORS from '../assets/tiles/styles/colors.json';

export const TERRAIN_SHEETS = ['realistic', 'cartoon', 'comic', 'calm', 'board', 'handheld', 'storybook', 'newspaper', 'haunted', 'livingroom', 'undersea', 'parchment', 'bricks', 'candy'] as const;
export type TerrainSheet = (typeof TERRAIN_SHEETS)[number];
export type TerrainStyle = 'original' | TerrainSheet;

export const TERRAIN_STYLES: readonly TerrainStyle[] = ['original', ...TERRAIN_SHEETS];

export const TERRAIN_NAMES: Record<TerrainStyle, string> = {
  original: 'Original',
  realistic: 'Realistic',
  cartoon: 'Cartoon',
  comic: 'Comic book',
  calm: 'Calm',
  board: 'Board game',
  handheld: 'Handheld',
  storybook: 'Storybook',
  newspaper: 'Newspaper',
  haunted: 'Haunted',
  livingroom: 'Living room',
  undersea: 'Sea floor',
  parchment: 'Staff map',
  bricks: 'Bricks',
  candy: 'Candy land',
};

export const TERRAIN_NOTES: Record<TerrainStyle, string> = {
  original: 'The ground the game began with.',
  realistic: 'Muted colors and dusty roads. Goes with the Realistic army.',
  cartoon: 'Bright and round. Goes with Big heads.',
  comic: 'Ink and pop colors. Goes with the Comic book army.',
  calm: 'Pale and plain, so that the units stand out. Goes with High contrast.',
  board: 'Carved and painted wood. Goes with the Board game army.',
  handheld: 'All in four greens. Goes with the Handheld army.',
  storybook: 'Soft watercolors. Goes with the Storybook army.',
  newspaper: 'Ink on paper. Goes with the Newspaper army.',
  haunted: 'Purple woods, green water and a light in every window. Goes with Skeletons.',
  livingroom: 'Cardboard houses, rugs and house plants. Goes with Cats.',
  undersea: 'Corals, shells and sunken huts. Goes with Crabs.',
  parchment: 'A map drawn by hand on parchment. Goes with NATO counters.',
  bricks: 'All built of toy bricks.',
  candy: 'Gingerbread houses and lollipop woods.',
};

/** How a color that has no counterpart in a style's list is changed: how much of its color it keeps, how much white and what tint it gets. */
interface Wash {
  keeps?: number;
  white?: number;
  tint?: readonly [number, number, number];
  /** Only these, from dark to light. */
  only?: readonly string[];
}
const WASHES: Record<TerrainSheet, Wash> = {
  realistic: { keeps: 0.75, tint: [0.92, 0.92, 0.92] },
  cartoon: { keeps: 1.3, white: 0.08 },
  comic: { keeps: 1.5 },
  calm: { keeps: 0.35, white: 0.4 },
  board: {},
  handheld: { only: ['#0f380f', '#306230', '#6d8f10', '#9bbc0f', '#e0f8d0'] },
  storybook: { keeps: 0.85, white: 0.35 },
  newspaper: { only: ['#2a2620', '#6f6858', '#c4b999', '#f3ead2'] },
  haunted: { keeps: 0.6, tint: [0.78, 0.72, 0.95] },
  livingroom: { white: 0.08 },
  undersea: { keeps: 0.8, tint: [0.8, 0.95, 1.05] },
  parchment: { keeps: 0.45, white: 0.12, tint: [1.05, 0.98, 0.82] },
  bricks: { keeps: 1.4 },
  candy: { white: 0.22, tint: [1.05, 0.96, 1] },
};

/** The colors in mapart.ts that every style has its own for. */
type Listed = Exclude<keyof (typeof COLORS)['calm'], 'ribbon'>;
export const ORIGINAL: Record<Listed, string> = {
  ground: '#708c35',
  dry: '#a19350',
  sandbar: '#dcc183',
  snow: '#daeaf4',
  water: '#3a74ae',
  waterDark: '#2c5d94',
  waterLight: '#4f93cf',
  shore: '#8a7e42',
  shoreDark: '#4e4e26',
  road: '#b4824a',
  roadEdge: '#6a4a26',
};

export const colorsOf = (style: TerrainSheet) => COLORS[style];

export const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: readonly number[]) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const light = ([r, g, b]: readonly number[]) => 0.3 * r + 0.59 * g + 0.11 * b;

const toned = new Map<string, string>();

/** What a color of the original ground becomes in a style. */
export function toneOf(style: TerrainStyle, color: string): string {
  if (style === 'original') return color;
  const key = style + color;
  let out = toned.get(key);
  if (!out) {
    const listed = (Object.keys(ORIGINAL) as Listed[]).find((k) => ORIGINAL[k] === color);
    out = listed ? COLORS[style][listed] : washed(channels(color), WASHES[style]);
    toned.set(key, out);
  }
  return out;
}

function washed(from: number[], { keeps = 1, white = 0, tint = [1, 1, 1], only }: Wash): string {
  const l = light(from);
  if (only) return only[Math.min(only.length - 1, Math.floor((l / 235) * only.length))];
  return toHex(from.map((v, i) => (l + (v - l) * keeps) * tint[i] * (1 - white) + 255 * white));
}

/** A pattern on the plain ground of some styles: every `every` pixels of the sheet, spots of [x, y, width, height, how light]. */
export const GROUND_PATTERNS: Partial<Record<TerrainStyle, { every: number; spots: readonly (readonly [number, number, number, number, number])[] }>> = {
  bricks: { every: 8, spots: [[2, 3, 4, 4, 0.86], [2, 2, 4, 4, 1.07], [2, 2, 3, 1, 1.18]] },
  comic: { every: 6, spots: [[0, 0, 1.5, 1.5, 0.93], [3, 3, 1.5, 1.5, 0.93]] },
  livingroom: { every: 4, spots: [[0, 0, 2, 1, 0.95], [2, 2, 2, 1, 1.05]] },
};
