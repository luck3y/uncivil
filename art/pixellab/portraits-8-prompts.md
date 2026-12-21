# PixelLab prompts: portraits 8

Prompts for `portraits-8-sheet.png`, the officers listed in [portraits-8-sheet.txt](portraits-8-sheet.txt), made to
match sheets 1 to 7. The colors were sampled from `portraits-7-sheet.png`; give PixelLab that sheet as the style
reference if it takes one.

What every portrait shares, so `build_portraits.py` can cut it like the others:

- 64x64, transparent background, no frame, no text.
- Head and shoulders, turned three-quarters to the right, eyes level, looking a little past the viewer.
- The head fills most of the cell: hair 1 or 2 pixels below the top edge, the coat cut off by the bottom edge.
- Union: dark navy frock coat with gold shoulder straps. Confederate: blue-gray coat with gold stars on the collar.

There are two ways to make them. The whole sheet at once keeps the style even; one portrait at a time
usually gives better likenesses. Make them one at a time if the sheet comes out muddled, then paste them into a
256x256 sheet in the order of `portraits-8-sheet.txt`.

## The whole sheet

```
Pixel art sprite sheet on a 256x256 transparent canvas: a 4 by 4 grid of 64x64 cells, one portrait
centered in each cell, nothing crossing into the next cell, no background, no frames, no text.
Each cell is a head-and-shoulders portrait of an American Civil War officer of 1863, turned three-quarters
to the right, eyes level, head filling most of the cell, hair 1-2 pixels below the top of the cell,
shoulders cut off by the bottom of the cell. Every portrait the same size and framing.
Style: detailed 64x64 pixel art portraits, crisp 1-pixel dark outline (#02020b), soft shading lit from
the top left, limited palette, no anti-aliasing, faces with clear eyes, brows and character lines.
Skin warm (#edbb8d, mid #d99e77, shade #b67959). Each man looks distinct: different face shape, hair and beard.
Rows 1-2 Union: dark navy frock coats (#273148, shade #11172d), never black, gold shoulder straps (#d2ac69).
Rows 3-4 Confederate: blue-gray coats (#71797c, shade #494c55), gold stars on the collar (#d2ac69).
Row 1, left to right:
1. about 30, long full brown beard to the chest, high forehead, hair combed back, solemn steady eyes.
2. thin bony face, big bushy light-brown side whiskers, clean-shaven chin and upper lip, sharp nose, restless eyes.
3. Frenchman, about 35, dark hair, large waxed moustache curled at the tips and a small pointed goatee, dark blue kepi.
4. young, about 27, handsome, dark hair parted on the side, neat dark moustache, no beard.
Row 2, left to right:
5. about 45, dark hair swept back, big drooping dark moustache, no beard, proud chin.
6. about 55, gray hair, gray moustache and short gray side whiskers, clean chin, stern.
7. about 45, balding on top, full dark beard going gray, intense deep-set eyes.
8. elderly admiral, about 63, clean-shaven, thin gray hair, navy officer's dark blue coat with gold
   buttons and gold sleeve lace, dark blue navy cap with a gold band.
Row 3, left to right:
9. about 40, long untidy dark beard streaked with gray, deep scowl, heavy brows, plain worn coat with
   no gold, battered black slouch hat.
10. about 26, a big heavy man with a broad face, dark hair, full dark beard, kind eyes.
11. about 23, a young staff major, dark hair, short dark beard, no hat.
12. about 55, dark hair, dark side whiskers and moustache, clean chin, showy coat with gold braid on the sleeves.
Row 4, left to right:
13. about 42, wavy brown hair, brown moustache, handsome and dashing.
14. about 38, very small thin man, long dark beard, wide-brimmed brown hat.
15. about 40, dark hair, full dark beard, calm.
16. about 40, heavy-set, broad face, dark hair, dark moustache, no beard.
```

## One portrait at a time

Paste the frame below and replace the last line with the man's own line from the list that follows.

```
Pixel art portrait, 64x64, transparent background, no frame, no text. Head and shoulders of an
American Civil War officer of 1863, turned three-quarters to the right, eyes level, head filling most of
the image, hair 1-2 pixels below the top edge, shoulders cut off by the bottom edge. Detailed pixel art,
crisp 1-pixel dark outline (#02020b), soft shading lit from the top left, limited palette, no
anti-aliasing. Warm skin (#edbb8d, mid #d99e77, shade #b67959).
<the man's line>
```

Union coat, for rows 1 and 2: *Dark navy frock coat (#273148, shade #11172d), never black, gold shoulder straps (#d2ac69).*
Confederate coat, for rows 3 and 4: *Blue-gray coat (#71797c, shade #494c55), gold stars on the collar (#d2ac69).*

1. **David McM. Gregg:** Union coat. About 30, long full brown beard to the chest, high forehead, hair combed back, solemn steady eyes.
2. **Judson Kilpatrick:** Union coat. Thin bony face, big bushy light-brown side whiskers, clean-shaven chin and upper lip, sharp nose, restless eyes.
3. **Alfred N. Duffié:** Union coat. Frenchman, about 35, dark hair, large waxed moustache curled at the tips and a small pointed goatee, dark blue kepi.
4. **Adelbert Ames:** Union coat. Young, about 27, handsome, dark hair parted on the side, neat dark moustache, no beard.
5. **Nathaniel P. Banks:** Union coat. About 45, dark hair swept back, big drooping dark moustache, no beard, proud chin.
6. **Erasmus D. Keyes:** Union coat. About 55, gray hair, gray moustache and short gray side whiskers, clean chin, stern.
7. **Edward O. C. Ord:** Union coat. About 45, balding on top, full dark beard going gray, intense deep-set eyes.
8. **David G. Farragut:** Elderly admiral, about 63, clean-shaven, thin gray hair, navy officer's dark blue coat with gold buttons and gold sleeve lace, dark blue navy cap with a gold band.
9. **William E. "Grumble" Jones:** Confederate coat, but plain and worn, no gold. About 40, long untidy dark beard streaked with gray, deep scowl, heavy brows, battered black slouch hat.
10. **W. H. F. "Rooney" Lee:** Confederate coat. About 26, a big heavy man with a broad face, dark hair, full dark beard, kind eyes.
11. **Henry B. McClellan:** Confederate coat, a major's single star on the collar. About 23, a young staff officer, dark hair, short dark beard, no hat.
12. **John B. Magruder:** Confederate coat with gold braid on the sleeves. About 55, dark hair, dark side whiskers and moustache, clean chin, showy.
13. **Earl Van Dorn:** Confederate coat. About 42, wavy brown hair, brown moustache, handsome and dashing.
14. **William Mahone:** Confederate coat. About 38, very small thin man, long dark beard, wide-brimmed brown hat.
15. **Franklin Gardner:** Confederate coat. About 40, dark hair, full dark beard, calm.
16. **Gustavus W. Smith:** Confederate coat. About 40, heavy-set, broad face, dark hair, dark moustache, no beard.

The looks were written from what is known of each man, not from photographs. Check a wartime photograph of
each before generating, especially McClellan, Keyes, Gardner and Smith, and change the line to match.
