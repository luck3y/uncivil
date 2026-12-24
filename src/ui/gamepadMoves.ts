// How a controller moves the pointer: the arithmetic of gamepad.ts.
export interface Spot {
  x: number;
  y: number;
}

/** A stick at rest is never quite at zero. */
const REST = 0.2;
/** The screen's width that the pointer crosses in a second, at most. */
const FASTEST = 0.75;

/** How far the pointer goes in a second, in widths of the screen. Gently for a small push, to aim, and fast for a full one. */
export function stickSpeed(x: number, y: number): [number, number] {
  const push = Math.min(1, Math.hypot(x, y));
  if (push <= REST) return [0, 0];
  const speed = FASTEST * ((push - REST) / (1 - REST)) ** 2;
  const length = Math.hypot(x, y);
  return [(x / length) * speed, (y / length) * speed];
}

/** The nearest spot that way: one straight ahead goes before a nearer one off to the side. */
export function leap(from: Spot, spots: readonly Spot[], dx: number, dy: number): Spot | null {
  let best: Spot | null = null;
  let least = Infinity;
  for (const s of spots) {
    const ahead = (s.x - from.x) * dx + (s.y - from.y) * dy;
    const aside = Math.abs((s.x - from.x) * dy) + Math.abs((s.y - from.y) * dx);
    if (ahead < 4 || aside > ahead * 3 + 30) continue;
    const cost = ahead + aside * 2.5;
    if (cost < least) [best, least] = [s, cost];
  }
  return best;
}
