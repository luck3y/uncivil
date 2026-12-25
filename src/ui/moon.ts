import type { GameObjects } from 'phaser';

/** The moon in its phase (engine/moon.ts), as it looks from the north: it grows from the right. */
export function drawMoon(g: GameObjects.Graphics, x: number, y: number, r: number, phase: number, lit: number, dark: number) {
  g.fillStyle(dark, 1).fillCircle(x, y, r);
  g.fillStyle(lit, 1);
  const edge = Math.cos(2 * Math.PI * phase);
  const step = 0.5;
  for (let dy = -r + step / 2; dy < r; dy += step) {
    const w = Math.sqrt(r * r - dy * dy);
    const [from, to] = phase < 0.5 ? [w * edge, w] : [-w, -w * edge];
    if (to > from) g.fillRect(x + from, y + dy - step / 2, to - from, step);
  }
}
