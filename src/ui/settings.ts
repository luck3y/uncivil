// Player preferences, remembered in the browser when storage is available.

export type UnitStyle = 'modern' | 'traditional';

const KEY = 'uncivil.unitStyle';
let unitStyle: UnitStyle = 'modern';

try {
  const v = localStorage.getItem(KEY);
  if (v === 'modern' || v === 'traditional') unitStyle = v;
} catch {
  /* storage unavailable: keep default */
}

export const getUnitStyle = (): UnitStyle => unitStyle;

export function setUnitStyle(s: UnitStyle) {
  unitStyle = s;
  try {
    localStorage.setItem(KEY, s);
  } catch {
    /* ignore */
  }
}
