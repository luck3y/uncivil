import type { Side } from '../engine/types';

export const GAME_W = 1280;
export const GAME_H = 720;
export const TILE = 44;
export const MAP_X = 8;
export const MAP_Y = 52;
export const PANEL_X = 984;
export const PANEL_W = GAME_W - PANEL_X - 8;

/** The type of the newspapers. Everything else is in pixel lettering. */
export const FONT = 'Georgia, "Times New Roman", serif';
const PIXEL = 'VT323, Georgia, serif';

/** Pixel lettering. Its letters are narrow and small for their size, so it is drawn larger: `size` is what Georgia would need. */
export function lettering(size: number, style = ''): { fontFamily: string; fontSize: string; fontStyle: string } {
  const bold = style.includes('bold');
  return { fontFamily: PIXEL, fontSize: `${Math.round(size * (bold ? 1.25 : 1.15))}px`, fontStyle: bold ? 'bold' : '' };
}

export const SIDE_COLORS: Record<Side, { main: number; dark: number; light: number; css: string; name: string; trim: number }> = {
  union: { main: 0x2358c4, dark: 0x12337d, light: 0xa9c8ff, css: '#1d4aa8', name: 'Union', trim: 0xf2dc9a },
  confederate: { main: 0xc23a2e, dark: 0x7c1d16, light: 0xf3c9b8, css: '#a32a20', name: 'Confederate', trim: 0xf2dc9a },
};

export const PAPER = 0xfaf0d7;
export const PAPER_DARK = 0xe0d1a8;
export const INK = '#2b2419';
export const INK_NUM = 0x2b2419;
export const BG = 0x1b1712;
