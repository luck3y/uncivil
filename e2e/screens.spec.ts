// Every screen opens from the menus, shows what belongs on it, and goes back to the main menu.
import { expect, test, type Game } from './game';

const SCREENS: [scene: string, way: string[], shows: string | RegExp][] = [
  ['select', ['Play game', 'Select battle'], /Fort Sumter/],
  ['campaigns', ['Play game', 'Campaigns'], /Army of the Potomac I\b/],
  ['formations', ['Intel', 'Units'], /^All \(\d+\)$/],
  ['units', ['Intel', 'Unit types'], 'Infantry'],
  ['people', ['Intel', 'People'], /^Union \(\d+\)$/],
  ['places', ['Intel', 'Places'], 'Fort Sumter'],
  ['music', ['Intel', 'Music'], 'Play'],
  ['replays', ['Intel', 'Replays'], 'No replays yet'],
  ['achievements', ['Achievements'], /0 of \d+ medals/],
];

const everyScreen = async (game: Game) => {
  for (const [scene, way, shows] of SCREENS) {
    for (const step of way) await game.press(step);
    await game.at(scene);
    await game.sees(shows);
    await game.press(/^(Main menu|Menu)$/);
    await game.at('title');
  }
};

test('every screen opens and goes back to the menu', { tag: '@smoke' }, async ({ game }) => everyScreen(game));

test('the options, the profiles, the changes and the bug report open and close', async ({ game }) => {
  await game.press('Options');
  // each group has a submenu, open one at a time
  await game.press('Dialog');
  await game.sees('Skip dialog');
  const typed = () => game.page.evaluate(() => {
    const all = (o: Phaser.GameObjects.GameObject): Phaser.GameObjects.GameObject[] => [o, ...((o as Phaser.GameObjects.Container).list ?? []).flatMap(all)];
    const texts = window.__game!.scene.getScene('title').children.list.flatMap(all) as Phaser.GameObjects.Text[];
    return ['Typewriter', 'Instant'].filter((t) => texts.some((o) => o.text === t && o.style.color === '#fff8e0')); // the one picked
  });
  expect(await typed()).toEqual(['Typewriter']);
  await game.press('Instant');
  await expect.poll(typed).toEqual(['Instant']);
  await game.press('Historical');
  await game.sees('Skip historical notes');
  expect(await game.shows('Skip dialog')).toBe(false);
  await game.press('Colors and UI assistance');
  await game.sees('Label colors');
  expect(await game.shows('Skip historical notes')).toBe(false);
  expect(await game.shows('Balance test')).toBe(false);
  await game.clickAt(20, 700); // beside it
  await expect.poll(() => game.shows('Colors and UI assistance')).toBe(false);
  await game.press('Profile: Tester');
  await game.press('Close');
  await game.press('Changes');
  await expect(game.page.getByText('Version 0.3.0', { exact: true })).toBeVisible();
});

test('the options are still as the player left them after the page is loaded again, and the screen does not shake', async ({ game }) => {
  await game.option('Screen shake');
  await game.option('Hard');
  await game.open();
  await game.press('Options');
  await game.press('Get crabby');
  const cameo = () => game.page.evaluate(() => {
    const s = window.__game!.scene.getScene('title');
    return { up: s.children.list.some((o) => (o as Phaser.GameObjects.Container).depth === 300), shakes: s.cameras.main.shakeEffect.isRunning };
  });
  await expect.poll(async () => (await cameo()).up, { message: 'the crab is there' }).toBe(true);
  expect((await cameo()).shakes).toBe(false);
  const kept = await game.page.evaluate(() => JSON.parse(localStorage.getItem('uncivil.options@t')!) as unknown);
  expect(kept).toEqual({ screenShake: false, difficulty: 'hard' });
});

test.describe('the first time', () => {
  test.use({ firstVisit: true });
  test('the game asks who is playing, and remembers', { tag: '@smoke' }, async ({ game }) => {
    const box = game.page.getByRole('dialog', { name: 'Who is playing?' });
    await expect(box).toBeVisible();
    // there is no way around it
    await game.page.keyboard.press('Escape');
    await expect(box).toBeVisible();
    await expect(box.getByRole('button')).toHaveText(['Play']);
    await box.getByRole('textbox').fill('');
    await box.getByRole('button').click();
    await expect(box).toContainText('A profile needs a name.');
    await box.getByRole('textbox').fill('Ann');
    await box.getByRole('button').click();
    await expect(box).toHaveCount(0);
    await game.sees('Profile: Ann');
    await game.open();
    await game.sees('Profile: Ann');
    await expect(box).toHaveCount(0);
  });
});

const colorFilter = async (game: Game, phone: boolean) => {
  const matrix = () => game.page.evaluate(() => window.__game!.scene.getScenes(true)[0].cameras.main.filters.external.list.map((f) => [...(f as Phaser.Filters.ColorMatrix).colorMatrix.getData()].slice(0, 3)));
  expect(await matrix()).toEqual([]);
  await game.press('Options');
  await game.press(phone ? 'Colors' : 'Colors and UI assistance');
  await game.press(/^Off ▾$/);
  await game.press('Red-weak');
  await game.sees(/^Red-weak ▾$/);
  await expect.poll(async () => (await matrix()).length).toBe(1);
  expect((await matrix())[0][0]).toBeCloseTo(0.77);
  // kept for the next time, and on the other screens
  await game.open();
  await expect.poll(async () => (await matrix()).length).toBe(1);
  await game.press('Achievements');
  await game.at('achievements');
  await expect.poll(async () => (await matrix()).length).toBe(1);
};

test('a color filter is chosen from its list, and lies over every screen', async ({ game }) => colorFilter(game, false));

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('every screen opens and goes back to the menu', async ({ game }) => everyScreen(game));
  test('a color filter is chosen from its list', async ({ game }) => colorFilter(game, true));
});

test('Fort Sumter can only be led as the Union, or watched', async ({ game }) => {
  await game.press('Play game');
  await game.press('Select battle');
  await game.at('select');
  await game.press(/First Bull Run/);
  for (const way of ['Command the Union', 'Command the Confederacy', 'Two players (same screen)', 'Watch the computer play']) await game.sees(way);
  await game.press(/^1\. Fort Sumter/);
  await expect.poll(() => game.shows('Command the Confederacy')).toBe(false);
  expect(await game.shows('Two players (same screen)')).toBe(false);
  await game.sees('Watch the computer play');
  await game.press('Command the Union');
  await game.at('battle');
});
