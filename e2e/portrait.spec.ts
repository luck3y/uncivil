// A commander's portrait in the side panel is a button: it opens their page from the People screen over the battle.

import { expect, test, type Game } from './game';

type Panel = { infoPlate: Phaser.GameObjects.Container; leaving: unknown; selected: { id: string } | null; groundLine: { visible: boolean }; time: { paused: boolean } };

async function glorieta(game: Game) {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'glorieta-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
}

/** Click the portrait, wherever the panel has it. */
async function portrait(game: Game) {
  const find = () => game.battle((b) => {
    const zone = (b as unknown as Panel).infoPlate.list.find((o) => o.name === 'portrait button') as Phaser.GameObjects.Zone | undefined;
    return zone ? { x: zone.x, y: zone.y } : null;
  });
  await expect.poll(find, { message: 'there is a portrait in the panel' }).not.toBeNull();
  const at = (await find())!;
  await game.clickAt(at.x, at.y);
}

const open = (game: Game) => game.battle((b) => !!(b as unknown as Panel).leaving);

test('the portrait of a unit\'s commander opens their page over the battle, and the unit stays selected', async ({ game }) => {
  await glorieta(game);
  await game.clickTile(12, 6);
  await portrait(game);
  await game.sees('Samuel F. Tappan');
  await game.sees(/^In (one|\d+) battles?$/);
  await game.at('battle'); // and not on the People screen
  expect(await game.shows('Next')).toBe(false);
  expect(await game.battle((b) => (b as unknown as Panel).time.paused)).toBe(true);
  await game.press('Close');
  await expect.poll(() => open(game)).toBe(false);
  expect(await game.battle((b) => [(b as unknown as Panel).time.paused, (b as unknown as Panel).selected?.id])).toEqual([false, 'u_kerber']);
});

test('an enemy that was clicked stays in the panel, for its commander to be clicked too', async ({ game }) => {
  await glorieta(game);
  const enemy = await game.battle((b) => b.state.units.filter((u) => u.side === 'confederate').map(({ x, y }) => ({ x, y }))[0]);
  await game.clickTile(enemy.x, enemy.y);
  await portrait(game);
  await game.sees('Charles L. Pyron');
  await game.page.keyboard.press('Escape');
  await expect.poll(() => open(game)).toBe(false);
});

test('a line parts the ground under the mouse from the lists below it', async ({ game }) => {
  await glorieta(game);
  const line = () => game.battle((b) => (b as unknown as Panel).groundLine.visible);
  await game.pointAt(1100, 650);
  expect(await line()).toBe(false);
  await game.pointAt(200, 600);
  await game.sees(/Move cost/);
  expect(await line()).toBe(true);
});

test('a commander named in the panel is a link to their page', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'perryville-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const unit = await game.battle((b) => b.state.units.filter((u) => u.id === 'u_starkweather' || u.side === 'union').map(({ x, y }) => ({ x, y }))[0]);
  await game.clickTile(unit.x, unit.y);
  const links = () => game.battle((b) => ((b as unknown as { nameLinks: Phaser.GameObjects.Container | null }).nameLinks?.list ?? []).filter((o) => o.name.startsWith('link to ')).map((o) => ({ id: o.name.slice(8), ...(o as Phaser.GameObjects.Zone).getBounds() })));
  await expect.poll(async () => (await links()).map((l) => l.id), { message: 'McCook is a link' }).toContain('mccook');
  const at = (await links()).find((l) => l.id === 'mccook')!;
  await game.clickAt(at.x + at.width / 2, at.y + at.height / 2);
  await game.sees('Alexander McCook');
  await game.sees(/^In (one|\d+) battles?$/);
  await game.at('battle');
});
