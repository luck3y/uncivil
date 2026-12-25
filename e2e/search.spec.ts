// The magnifying glass on the screens with long lists: battles, medals and replays. The People screen's is in gallery.spec.ts.

import { expect, test, type Game } from './game';

const boxOf = (game: Game) => game.page.getByRole('searchbox', { name: 'Search' });

async function open(game: Game) {
  await game.glass();
  await expect(boxOf(game)).toBeFocused();
}

/** By name, by state, and nothing at all; then the battle found is picked. */
async function battles(game: Game, phone: boolean) {
  await game.press('Play game');
  await game.press('Select battle');
  await game.at('select');
  await game.sees(/Fort Sumter \(SC\)/);
  await open(game);
  const box = boxOf(game);
  await box.pressSequentially('gettys');
  await game.sees(/Gettysburg \(PA\)/);
  await expect.poll(() => game.shows(/Fort Sumter \(SC\)/)).toBe(false);
  await box.fill('xyzzy');
  await game.sees('No battle fits that.');
  await box.fill('pennsylvania');
  await game.press(/Gettysburg \(PA\)/);
  await game.sees('Command the Union');
  if (phone) {
    await expect(box).toBeHidden(); // the battle's page has the whole screen
    await game.press('Battles');
    await expect(box).toHaveValue('pennsylvania');
  } else await expect(box).not.toBeFocused(); // the arrow keys are the list's again
  await game.sees(/Gettysburg \(PA\)/);
  await game.page.keyboard.press('Escape');
  await expect(box).toHaveCount(0);
  await game.at('select');
  // all of them are back, with the one picked in view
  await game.sees(/Gettysburg \(PA\)/);
  await game.sees(/Vicksburg \(MS\)/);
}

async function medals(game: Game) {
  await game.press('Achievements');
  await game.at('achievements');
  await game.sees('Fort Sumter');
  await open(game);
  await boxOf(game).pressSequentially('shiloh');
  await expect.poll(() => game.shows('Fort Sumter')).toBe(false);
  await game.press('Shiloh');
  await game.sees('Go to this battle');
  await expect(boxOf(game)).toBeHidden();
  await game.page.keyboard.press('Escape');
  await expect(boxOf(game)).toBeVisible();
  await boxOf(game).fill('xyzzy');
  await game.sees('No medal here fits that.');
  await game.glass();
  await game.sees('Fort Sumter');
}

test('typing finds a battle in Select battle', async ({ game }) => battles(game, false));

test('typing finds a medal in Achievements', async ({ game }) => medals(game));

test('typing finds a replay', async ({ game }) => {
  await game.press('Intel');
  await game.press('Replays');
  await game.at('replays');
  const choosing = game.page.waitForEvent('filechooser');
  await game.press('Load from a file');
  await (await choosing).setFiles('tests/old/replay-2026-12-23.json');
  await game.sees('Loaded.');
  await open(game);
  await boxOf(game).pressSequentially('xyzzy');
  await game.sees('No replay fits that.');
  await expect.poll(() => game.shows('Watch it')).toBe(false);
  await boxOf(game).fill('december');
  await game.sees('Watch it');
  await game.page.keyboard.press('Escape');
  await expect(boxOf(game)).toHaveCount(0);
  await game.sees('Watch it');
});

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('typing finds a battle in Select battle', async ({ game }) => battles(game, true));
  test('typing finds a medal in Achievements', async ({ game }) => medals(game));
});
