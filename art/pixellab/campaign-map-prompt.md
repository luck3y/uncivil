# PixelLab prompt: the campaign map

For a picture to put under the battle markers on the campaign screen, in place of the map the game draws.
The game shows it at twice its size, 688x384, and places the markers by latitude and longitude, so the
picture must cover exactly 40.5°N to 29°N and 96°W to 71°W, stretched straight (north is up and every
degree of longitude is the same width). `src/ui/warMap.ts` has the same bounds.

```
Pixel art map, 344x192 canvas, no text, no letters, no labels, no markers, no compass rose.
A 19th-century style map of the eastern United States during the Civil War (1861-1865). The left edge
is eastern Kansas and Texas (96 degrees west), the right edge is the Atlantic Ocean off New Jersey
(71 degrees west), the top edge runs through central Pennsylvania, Ohio, Indiana and Illinois
(40.5 degrees north), and the bottom edge runs along the Gulf coast just below New Orleans and through
northern Florida (29 degrees north). Plain equirectangular projection, north up.
Style: an old hand-drawn campaign map on aged parchment, crisp pixels, no anti-aliasing, limited palette,
a thin dark ink coastline with a faint second ink line just offshore, light from the top left.
Sea in muted blue-gray (#9fb4b4) with faint engraved wave lines along the coasts.
Land in pale parchment: the Union states slightly cool (#e4dcc4), the Confederate states slightly warm
(#e9cfae), with the border between them as a thin dashed dark-red line running up the Potomac, along
West Virginia and Kentucky's southern edge, then along Missouri's southern edge to the left edge.
Rivers in blue (#5f8aa6), 1-2 pixels wide: the Mississippi, Ohio, Tennessee, Cumberland, Potomac and
James. Chesapeake Bay and Delaware Bay clearly shown. The Appalachian Mountains as a row of small brown
ink peaks from Pennsylvania to north Georgia. Thin pale state borders. A dark ink frame around the edge.
Leave Virginia between Washington and Richmond plain and uncluttered: the game puts many markers there.
```
