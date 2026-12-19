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
  union: { main: 0x2f4e8c, dark: 0x1c2f57, light: 0x8fa9de, css: '#2f4e8c', name: 'Union', trim: 0xe8d9a8 },
  confederate: { main: 0x8a8578, dark: 0x4f4a40, light: 0xd2cbb8, css: '#6e685b', name: 'Confederate', trim: 0x9c2f2f },
};

export const PAPER = 0xefe3c2;
export const PAPER_DARK = 0xd6c79e;
export const INK = '#2b2419';
export const INK_NUM = 0x2b2419;
export const BG = 0x1b1712;

export const TERRAIN_COLORS = {
  plain: 0xbdb46e,
  plainAlt: 0xb3aa63,
  woods: 0x5d7a3a,
  woodsDark: 0x3f5a26,
  hill: 0xa8935a,
  hillLine: 0x7d6a3c,
  river: 0x4a7fb0,
  riverLight: 0x7aa7cf,
  bank: 0x8f8a55,
  road: 0xd9c591,
  roadEdge: 0xa8935f,
  rail: 0x4a3b2c,
  house: 0x8b5a3c,
  roof: 0x5a3a2a,
  grid: 0x000000,
};
