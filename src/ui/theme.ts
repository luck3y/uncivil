import type { Side } from '../engine/types';

export const GAME_W = 1280;
export const GAME_H = 720;
export const TILE = 44;
export const MAP_X = 8;
export const MAP_Y = 52;
export const PANEL_X = 984;
export const PANEL_W = GAME_W - PANEL_X - 8;

export const FONT = 'Georgia, "Times New Roman", serif';
export const MONO = '"Courier New", monospace';

export const SIDE_COLORS: Record<Side, { main: number; dark: number; light: number; css: string; name: string; trim: number }> = {
  union: { main: 0x2358c4, dark: 0x12337d, light: 0xa9c8ff, css: '#1d4aa8', name: 'Union', trim: 0xf2dc9a },
  confederate: { main: 0xc23a2e, dark: 0x7c1d16, light: 0xf3c9b8, css: '#a32a20', name: 'Confederate', trim: 0xf2dc9a },
};

export const PAPER = 0xfaf0d7;
export const PAPER_DARK = 0xe0d1a8;
export const INK = '#2b2419';
export const INK_NUM = 0x2b2419;
export const BG = 0x1b1712;

export const TERRAIN_COLORS = {
  plain: 0x93cb5c,
  plainAlt: 0x8bc454,
  tuft: 0x69a840,
  woods: 0x7dbb4e,
  treeDark: 0x235a2c,
  tree: 0x3f9440,
  treeLight: 0x77c65a,
  hillEdge: 0x4c7f30,
  hillSide: 0x68a03e,
  hillTop: 0xb0dd6c,
  hillCrest: 0xd3ef92,
  river: 0x35a6e8,
  riverLight: 0xb4e8ff,
  bank: 0xf0dca0,
  road: 0xf6dfa4,
  roadEdge: 0xb98f4e,
  rail: 0x6b5238,
  lane: 0xc79f63,
  laneEdge: 0x7d5a30,
  wall: 0xc9a07e,
  wallLine: 0x7a5138,
  house: 0xfdf3dc,
  houseEdge: 0x4a2a1a,
  roof: 0xd2492f,
  grid: 0x000000,
};
