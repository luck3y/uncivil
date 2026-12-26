// Where a card about a unit goes on a phone, and the menu of its orders on a computer: where it hides the least of what the player needs.

export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** A place on the screen that should stay in sight, and how much it matters. */
export interface Needed {
  x: number;
  y: number;
  worth: number;
}

/** What a card there would hide. `rim`: how near its edge a place counts as hidden. */
export const hides = (card: Area, needed: Needed[], rim: number): number =>
  needed.reduce((sum, n) => sum + (n.x > card.x - rim && n.x < card.x + card.w + rim && n.y > card.y - rim && n.y < card.y + card.h + rim ? n.worth : 0), 0);

/**
 * The best of the corners, by its number. The card stays in the one it is in (`now`) unless another hides less than half as much,
 * so that it does not jump about while the map moves; without `now` it is only being opened. Among equals the first is best.
 */
export function bestCorner(corners: Area[], needed: Needed[], rim: number, now?: number): number {
  const cost = corners.map((c) => hides(c, needed, rim));
  const least = cost.indexOf(Math.min(...cost));
  return now !== undefined && now < cost.length && cost[now] <= 2 * cost[least] ? now : least;
}

/**
 * Where a menu can open for the unit on the tile `at`, inside `map`: on its right, on its left, under it or over it, best first.
 * `rim` is the room it needs at one of its sides, on the right if there is any.
 */
export function besideTile(at: Area, w: number, h: number, map: Area, rim: number): (Area & { flipped: boolean })[] {
  const gap = 6;
  const within = (v: number, from: number, to: number) => Math.max(from, Math.min(v, to));
  const right = map.x + map.w;
  const y = within(at.y + at.h / 2 - h / 2, map.y + 4, map.y + map.h - h);
  const x = within(at.x + at.w / 2 - w / 2, map.x + rim, right - w - 4);
  const all = [
    { x: at.x + at.w + gap, y, flipped: false },
    { x: at.x - w - gap, y, flipped: true },
    { x, y: at.y + at.h + gap, flipped: x + w + rim > right },
    { x, y: at.y - h - gap, flipped: x + w + rim > right },
  ].map((p) => ({ ...p, w, h }));
  const fits = all.filter((p) => (p.flipped ? p.x - rim >= map.x : p.x + w + rim <= right) && p.y >= map.y && p.y + h <= map.y + map.h);
  return fits.length ? fits : [all[at.x + at.w + gap + w + rim > right ? 1 : 0]];
}
