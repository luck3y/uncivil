// How large the game is drawn on a phone or tablet, by the shape of its screen. By itself, so that a test can check it.

/** The desktop's width, which every menu needs. */
const GAME_W = 1280;
/** The least height, in the game's pixels: below it the lists and boxes have no room. */
const LOW = 620;
/** The most, on a tablet. */
const HIGH = 960;
const WIDEST = 2.4;

export interface PhoneSize {
  w: number;
  h: number;
  /** What the notch or a round corner takes from each side, in the game's pixels. */
  left: number;
  right: number;
}

/** The size to draw at in a window of `width` by `height`, with this much covered at the sides. */
export function sizeFor(width: number, height: number, covered = { left: 0, right: 0 }): PhoneSize {
  const high = Math.max(1, height);
  const shape = (width - covered.left - covered.right) / high; // of what can be used
  // a phone held upright shows a strip, with words under it that ask to turn it (index.html)
  const h = shape < 0.6 ? 720 : Math.round(Math.min(HIGH, Math.max(LOW, GAME_W / Math.max(0.1, shape))));
  const k = h / high;
  const w = Math.round(Math.min(Math.max(width * k, GAME_W), h * WIDEST));
  // on a screen wider than that, the empty bands at the sides are larger than the notch
  const [left, right] = width * k > w + 1 || width * k < GAME_W ? [0, 0] : [covered.left * k, covered.right * k];
  return { w, h, left: Math.round(left), right: Math.round(right) };
}

/**
 * How high a campaign's map is on a phone or tablet, in its own pixels, of which `zoom` make one on the screen: 384, and more
 * where the names of this many battles under it, two to a row, leave some of the `room`. It never gets nearer to a square than this.
 */
export function mapHeight(room: number, battles: number, zoom: number): number {
  const names = Math.ceil(battles / 2) * 78 + 20;
  return Math.round(Math.max(384, Math.min(560, (room - names) / zoom)));
}

/** How much something `w` by `h` can be enlarged on a phone's or tablet's screen, no more than 1.7 times. */
export const enlargement = (screen: { w: number; h: number }, room: { w: number; h: number }): number => Math.min((screen.w - 20) / room.w, (screen.h - 16) / room.h, 1.7);

/** Of several ways to lay something out, the one that can be drawn largest on this screen. */
export const largest = <T extends { w: number; h: number }>(screen: { w: number; h: number }, ways: T[]): T => ways.reduce((a, b) => (enlargement(screen, b) > enlargement(screen, a) ? b : a));
