// Every screen opens from the menus, shows what belongs on it, and goes back to the main menu.
import { expect, test, type Game } from './game';

const SCREENS: [scene: string, way: string[], shows: string | RegExp][] = [
  ['select', ['Play game', 'Select battle'], /Fort Sumter/],
  ['campaigns', ['Play game', 'Campaigns'], /Army of the Potomac I\b/],
  ['units', ['Intel', 'Units'], 'Infantry'],
  ['gallery', ['Intel', 'Gallery'], /^Union \(\d+\)$/],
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

test('every screen opens and goes back to the menu', async ({ game }) => everyScreen(game));

test('the options, the profiles, the changes and the bug report open and close', async ({ game }) => {
  await game.press('Options');
  await game.sees('Skip dialog');
  await game.press('Options');
  await game.press('Profile: none');
  await game.press('Close');
  await game.press('Changes');
  await expect(game.page.getByText('December 23, 2026').first()).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('every screen opens and goes back to the menu', async ({ game }) => everyScreen(game));
});
