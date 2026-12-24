// The colors of the labels that tell units apart: the badge with a side's letter, and the flags of the groups (here the
// corps) that its units belong to. A player can give each of them a color of their own, for their own units and for the
// enemy's, whichever side they lead. Knows nothing about a particular war: what the groups are is up to the game.

/** Whose label it is, seen from the player. */
export type Whose = 'own' | 'enemy';
/** The side's badge, or the flag of the first group, the second and so on, counted from 0. */
export type Label = 'side' | number;

/** Groups of a side that can have a color of their own. A side with more starts again at the first. */
export const GROUPS = 8;

const KEY = 'uncivil.labelColors';
const chosen = new Map<string, number>();
const slot = (whose: Whose, label: Label) => `${whose}.${label === 'side' ? label : label % GROUPS}`;

/** The choices in what was stored, leaving out anything that isn't one. */
export function readLabels(stored: string | null): [string, number][] {
  try {
    const all: unknown = JSON.parse(stored ?? '{}');
    if (!all || typeof all !== 'object') return [];
    return Object.entries(all).filter(([k, v]) => /^(own|enemy)\.(side|[0-7])$/.test(k) && Number.isInteger(v) && v >= 0 && v <= 0xffffff);
  } catch {
    return [];
  }
}

try {
  for (const [k, v] of readLabels(localStorage.getItem(KEY))) chosen.set(k, v);
} catch {
  // no storage: the standard colors
}

let version = 0;
/** Goes up with every change, for a screen to see that it has to draw its labels again. */
export const labelVersion = () => version;

function changed() {
  version++;
  try {
    if (chosen.size) localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(chosen)));
    else localStorage.removeItem(KEY);
  } catch {
    // not remembered, but it still works until the game is closed
  }
}

/** The color the player chose for a label, if any. */
export const chosenColor = (whose: Whose, label: Label): number | undefined => chosen.get(slot(whose, label));

/** Give a label a color, or with null its standard one again. */
export function chooseColor(whose: Whose, label: Label, color: number | null) {
  if (color === null) chosen.delete(slot(whose, label));
  else chosen.set(slot(whose, label), color);
  changed();
}

export function resetLabels() {
  chosen.clear();
  changed();
}

let own: string | null = null;
/** Whose units are the player's own from now on. Null, away from a battle: every label has its standard color. */
export function setOwnSide(side: string | null) {
  own = side;
}
export const getOwnSide = () => own;

/** The color to draw a label of `side` in: the player's, or else the standard one. */
export const labelColor = (side: string, label: Label, standard: number): number => (own === null ? standard : (chosenColor(side === own ? 'own' : 'enemy', label) ?? standard));

/** How light a color looks, from 0 for black to 1 for white. */
export function lightness(color: number): number {
  const [r, g, b] = [16, 8, 0].map((s) => {
    const v = ((color >> s) & 255) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Letters that can be read on a color: dark on a light one, and light on a dark one. */
export const inkOn = (color: number): string => (lightness(color) > 0.18 ? '#1b1712' : '#ffffff');
