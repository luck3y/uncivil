// Which corner of a phone's screen the card about a unit goes in: the one where it hides the least of what the player needs.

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
 * so that it does not jump about while the map moves. Among equals the first is best.
 */
export function bestCorner(corners: Area[], needed: Needed[], rim: number, now: number): number {
  const cost = corners.map((c) => hides(c, needed, rim));
  const least = cost.indexOf(Math.min(...cost));
  return now < cost.length && cost[now] <= 2 * cost[least] ? now : least;
}
