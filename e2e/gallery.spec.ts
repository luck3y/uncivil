// Chamberlain sings on his page in the Gallery, and his chin drops on the syllables.

import { expect, test, type Game } from './game';

async function song(game: Game) {
  await game.press('Intel');
  await game.press('Gallery');
  await game.at('gallery');
  await game.press(/^Union \(/);
  await game.page.mouse.move(640, 400);
  await expect.poll(async () => {
    if (await game.shows(/Chamberlain/)) return true;
    await game.page.mouse.wheel(0, 100);
    await game.frames(2);
    return game.shows(/Chamberlain/);
  }, { message: 'his portrait is in the list', timeout: 60_000 }).toBe(true);
  await game.press(/Chamberlain/);
  await game.press('Give us a song!');
  await game.sees(/very model of a brevet major general/);
  // every place his chin has been, counted from now on
  await game.page.evaluate(() => {
    const scene = window.__game!.scene.getScene('gallery');
    const find = (list: Phaser.GameObjects.GameObject[]): Phaser.GameObjects.Image | undefined => {
      for (const o of list) {
        const hit = o.name === 'jaw' ? (o as Phaser.GameObjects.Image) : find((o as Phaser.GameObjects.Container).list ?? []);
        if (hit) return hit;
      }
    };
    const jaw = find(scene.children.list)!;
    const seen = new Set<number>();
    scene.events.on('update', () => {
      if (jaw.active) seen.add(jaw.y);
      document.body.dataset.chin = String(seen.size);
    });
  });
  await expect.poll(() => game.page.evaluate(() => Number(document.body.dataset.chin)), { message: 'his chin moves', timeout: 60_000 }).toBeGreaterThan(2);
  await game.press('Close');
  await expect.poll(() => game.shows(/very model of a brevet major general/)).toBe(false);
}

test('Chamberlain sings, and his chin moves with the words', async ({ game }) => song(game));

/** Open the search with the magnifying glass, after the last of the tabs. */
async function glass(game: Game) {
  const at = await game.page.evaluate(() => {
    const s = window.__game!.scene.getScene('gallery');
    const i = s.children.list.find((o) => (o as Phaser.GameObjects.Image).frame?.name === 'magnifier') as Phaser.GameObjects.Image;
    return { x: i.x - s.cameras.main.scrollX, y: i.y };
  });
  await game.clickAt(at.x, at.y);
}

async function finding(game: Game, phone: boolean) {
  await game.press('Intel');
  await game.press('Gallery');
  await game.at('gallery');
  await game.sees(/^All \(\d+\)$/); // the first tab, with everybody
  await glass(game);
  const box = game.page.getByRole('searchbox', { name: 'Search' });
  await expect(box).toBeFocused();
  await box.pressSequentially('bragg');
  await game.sees('Braxton Bragg');
  await expect.poll(() => game.shows('Edward Porter Alexander')).toBe(false);
  if (!phone) {
    // the same words on another tab
    await game.press(/^Union \(/);
    await game.sees('Nothing here for "bragg". There is 1 person under All.');
    await game.press(/^Music \(/);
    await box.fill('shenandoah');
    await game.sees('Shenandoah');
    await expect.poll(() => game.shows('Goober Peas')).toBe(false);
    await game.press(/^All \(/);
    await box.fill('bragg');
  }
  // his page is over the box, and the arrows are the page's
  await game.press('Braxton Bragg');
  await expect(box).toBeHidden();
  await game.page.keyboard.press('Escape');
  await expect(box).toBeVisible();
  await glass(game);
  await expect(box).toHaveCount(0);
  await expect.poll(() => game.shows('Braxton Bragg')).toBe(false); // he is further down again
}

test('typing a name in the Gallery finds them on the tab that is open', async ({ game }) => finding(game, false));

test.describe('on a phone, to search', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('typing a name in the Gallery finds them', async ({ game }) => finding(game, true));
});
