// Pictures cut out of a sheet, kept from showing a sliver of the picture beside them.

/** The part of a Phaser frame that says which part of the sheet is drawn, from 0 to 1. */
interface Cut { name: string; u0: number; v0: number; u1: number; v1: number }

/**
 * Pull in the edges of every picture of a sheet by a part of one of its pixels. Drawn at a size that isn't a whole number of times
 * its own, a picture that touches the edge of its cell would otherwise have a dot of its neighbor beside it.
 */
export function keepApart(texture: { frames: object; getSourceImage(): { width: number; height: number } | object }, by: number) {
  const { width, height } = texture.getSourceImage() as { width: number; height: number };
  for (const cut of Object.values(texture.frames) as Cut[]) {
    if (cut.name === '__BASE') continue; // the whole sheet
    cut.u0 += by / width;
    cut.u1 -= by / width;
    cut.v0 += by / height;
    cut.v1 -= by / height;
  }
}
