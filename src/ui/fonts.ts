// The pixel lettering, loaded before the game starts. Phaser draws each text once, so a font that
// arrived later would not show.

const URL_OF_FONT = new URL('../assets/fonts/VT323.ttf', import.meta.url).href;

/** Load the font, but never hold up the game for long: without it the game uses Georgia. */
export async function loadFonts(): Promise<void> {
  const loading = new FontFace('VT323', `url("${URL_OF_FONT}")`).load().then(
    (font) => void document.fonts.add(font),
    () => {},
  );
  await Promise.race([loading, new Promise<void>((done) => setTimeout(done, 4000))]);
}
