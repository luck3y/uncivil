/** Where the names of places go on the map of a battle, so that they are not written across the soldiers. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const touch = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The room that a figure takes, from the middle of its tile. The heads reach into the tile above. */
export const figureBox = (x: number, y: number): Box => ({ x: x - 20, y: y - 28, w: 40, h: 50 });

/**
 * Where a name can stand, from the middle of its tile to the middle of the name: over the ground there, which is its
 * usual place, then under it, on its right, on its left, and higher up.
 */
export const spotsOf = (w: number) => {
  const aside = 24 + w / 2;
  return [[0, -18], [0, 31], [aside, 0], [-aside, 0], [aside, -18], [-aside, -18], [0, -39]] as const;
};

/**
 * Where each name goes, clear of the soldiers, of the other names and of the edges of the map, or null when there is no
 * room for it. `names` have the middle of the tile as their x and y; so do the places given back, for the name.
 */
export function placeNames(names: Box[], figures: Box[], map: Box): ({ x: number; y: number } | null)[] {
  const boxAt = (n: Box, [dx, dy]: readonly [number, number]): Box => ({ x: n.x + dx - n.w / 2, y: n.y + dy - n.h / 2, w: n.w, h: n.h });
  const placed: (Box | null)[] = names.map((n) => boxAt(n, spotsOf(n.w)[0]));
  // those that have to move look for room once the others are known to stay
  const clear = (box: Box | null) => !!box && !figures.some((f) => touch(box, f));
  const stays: boolean[] = [];
  placed.forEach((box, i) => {
    const inside = !!box && box.x >= map.x && box.x + box.w <= map.x + map.w;
    stays[i] = inside && clear(box) && !placed.slice(0, i).some((p) => p && touch(box, p));
    if (!stays[i]) placed[i] = null;
  });
  return names.map((n, i) => {
    if (stays[i]) return { x: n.x, y: n.y + spotsOf(n.w)[0][1] };
    for (const spot of spotsOf(n.w).slice(1)) {
      const box = boxAt(n, spot);
      if (box.x < map.x || box.y < map.y || box.x + box.w > map.x + map.w || box.y + box.h > map.y + map.h) continue;
      if (!clear(box) || placed.some((p) => p && touch(box, p))) continue;
      placed[i] = box;
      return { x: n.x + spot[0], y: n.y + spot[1] };
    }
    return null;
  });
}
