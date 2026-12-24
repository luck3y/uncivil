// The game played with a controller: a made-up one, whose buttons the test presses.
import { expect, test, type Game } from './game';

const BUTTONS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', 'up', 'down', 'left', 'right'];

const plugIn = (game: Game) => game.page.evaluate((n) => {
  const pad = { id: 'Test pad', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: n }, () => ({ pressed: false })) };
  (window as unknown as { __pad: typeof pad }).__pad = pad;
  navigator.getGamepads = () => [pad as unknown as Gamepad];
  window.dispatchEvent(new Event('gamepadconnected'));
}, BUTTONS.length);

/** Press a button and let it go. The controller is read at every picture of the browser, so wait for those. */
const press = async (game: Game, name: string) => {
  await game.frames(2); // only what has been drawn can be clicked
  await game.page.evaluate(async (i) => {
    const { __pad } = window as unknown as { __pad: { buttons: { pressed: boolean }[] } };
    const pictures = async (n: number) => {
      while (n--) await new Promise(requestAnimationFrame);
    };
    __pad.buttons[i].pressed = true;
    await pictures(2);
    __pad.buttons[i].pressed = false;
    await pictures(2);
  }, BUTTONS.indexOf(name));
  await game.frames(2);
};

/** Where the pointer is, in the game's measure. */
const pointer = (game: Game) => game.page.evaluate(() => {
  const g = window.__game!;
  const c = g.canvas.getBoundingClientRect();
  const m = new DOMMatrix(getComputedStyle(document.getElementById('pad-pointer')!).transform);
  const k = c.width / g.scale.width;
  return { x: (m.e - c.x) / k, y: (m.f - c.y) / k };
});

test('a battle is played with a controller: orders, back, and the end of the turn', async ({ game }) => {
  await game.option('Skip dialog');
  await game.start(/Glorieta/, 'Command the Union');
  await game.press('To battle');
  await game.hurry();
  await game.ready();
  await game.clickTile(13, 6); // leaves the mouse there, which is where the controller starts
  await game.page.keyboard.press('Escape');
  await plugIn(game);
  await press(game, 'left');
  expect((await pointer(game)).x).toBeCloseTo(8 + 12.5 * 44, 0);
  await press(game, 'A');
  for (let i = 0; i < 3; i++) await press(game, 'left');
  await press(game, 'A');
  await game.sees('Wait');
  await press(game, 'B');
  await expect.poll(() => game.shows('Wait')).toBe(false);
  await press(game, 'B');
  await game.ready();
  // the texts name its buttons
  await game.sees(/Y: end turn/);
  await press(game, 'Y');
  await game.press('End turn anyway (Y)');
  await expect.poll(() => game.battle((b) => b.state.turn), { timeout: 30_000 }).toBe(2);
});

test('the menus and the controls work with a controller, and its buttons can be changed', async ({ game }) => {
  await plugIn(game);
  // by leaps, from button to button, to the options
  const options = await game.page.evaluate(() => {
    const t = window.__game!.scene.getScene('title').children.list.flatMap(function all(o: Phaser.GameObjects.GameObject): Phaser.GameObjects.GameObject[] {
      return [o, ...((o as Phaser.GameObjects.Container).list ?? []).flatMap(all)];
    });
    return (t.find((o) => (o as Phaser.GameObjects.Text).text === 'Options') as Phaser.GameObjects.Text).getBounds().centerY;
  });
  await press(game, 'left');
  for (let i = 0; i < 8 && Math.abs((await pointer(game)).y - options) > 15; i++) await press(game, (await pointer(game)).y > options ? 'up' : 'down');
  await press(game, 'A');
  await game.sees('Choose keys');
  await game.press('Choose keys');
  const box = game.page.getByRole('dialog', { name: 'Controls' });
  await box.getByLabel('End the turn, controller: Y', { exact: true }).click();
  await press(game, 'X');
  await expect(box.getByRole('status')).toContainText('X was also the key for: Undo');
  await expect(box.getByLabel('End the turn, controller: X', { exact: true })).toBeVisible();
  await press(game, 'B');
  await expect(box).toHaveCount(0);
});
