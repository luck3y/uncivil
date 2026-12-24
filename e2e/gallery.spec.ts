// Chamberlain sings on his page in the Gallery, and his chin drops on the syllables.

import { expect, test, type Game } from './game';

async function song(game: Game) {
  await game.press('Intel');
  await game.press('Gallery');
  await game.at('gallery');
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
