// Every screen opens from the menus, shows what belongs on it, and goes back to where it was opened from.
import { expect, test, type Game } from './game';

const SCREENS: [scene: string, way: [string, ...(string | RegExp)[]], shows: string | RegExp][] = [
  ['select', ['Play game', 'Select battle'], /Fort Sumter/],
  ['campaigns', ['Play game', 'Campaigns'], /Army of the Potomac I\b/],
  ['formations', ['Archives', 'Units'], /^All \(?\d+\)?$/], // "All (70)", and "All 70" on a phone
  ['units', ['Archives', 'Unit types'], 'Infantry'],
  ['people', ['Archives', 'People'], /^Union \(\d+\)$/],
  ['places', ['Archives', 'Places'], /^(1-\d+ of \d+|Places)$/], // how many there are, or on a phone the screen's name: not which come first
  ['music', ['Archives', 'Sound'], 'Play'],
  ['sounds', ['Archives', 'Sound', /^(Sound effects|Effects)$/], 'Attacks'], // the screen's second tab, a button on a phone
  ['replays', ['Archives', 'Replays'], 'No replays yet'],
  ['achievements', ['Achievements'], /0 of \d+ medals/],
];

const everyScreen = async (game: Game) => {
  for (const [scene, way, shows] of SCREENS) {
    for (const step of way) await game.press(step);
    await game.at(scene);
    await game.sees(shows);
    // one opened from a second column goes back to that column, and one opened from the main menu to the main menu.
    // In words, or the arrow that a phone has
    const [column, item] = way.length > 1 ? way : [null, null];
    await game.press(column ? /^(Back|Menu|button back)$/ : /^(Main menu|Menu|button back)$/);
    await game.at('title');
    if (column) {
      await game.sees(item);
      expect(await game.shows(column)).toBe(false);
      // the pointer is still where the screen's Back was, on a link of the bar at the foot, whose note may lie over the column's Back
      await game.pointAt(900, 300);
      await game.press('Back');
    }
    await game.sees('Play game');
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
  await game.page.getByRole('button', { name: 'Close' }).click();
  await game.press('Share');
  await expect(game.page.getByRole('img', { name: 'QR code of https://uncivil.zaptillion.net/' })).toBeVisible();
  await expect(game.page.getByRole('dialog', { name: 'Share' }).getByText('uncivil.zaptillion.net', { exact: true })).toBeVisible();
  await game.page.keyboard.press('Escape');
  await expect(game.page.getByRole('dialog', { name: 'Share' })).toHaveCount(0);
  await game.sees('Share');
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
    await expect(box.getByRole('button')).toHaveText(['Use random name', 'Play']);
    await box.getByRole('button', { name: 'Use random name' }).click();
    await expect(box.getByRole('textbox')).not.toHaveValue('Player 1');
    await box.getByRole('textbox').fill('');
    await box.getByRole('button', { name: 'Play' }).click();
    await expect(box).toContainText('A profile needs a name.');
    await box.getByRole('textbox').fill('Ann');
    await box.getByRole('button', { name: 'Play' }).click();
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
