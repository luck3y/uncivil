// Battles as they are played: orders with the mouse, undo, a save, and one that runs to its end.
import { expect, test } from './game';

const BATTLE = /Glorieta/;
/** Kerber's infantry can reach the enemy on the first turn. */
const KERBER = { id: 'u_kerber', from: [12, 6], to: [9, 6] } as const;

test('a unit moves and attacks, and undo takes it all back', async ({ game }) => {
  await game.option('Skip dialog');
  await game.start(BATTLE, 'Command the Union');
  await game.press('To battle');
  await game.hurry();
  await game.ready();
  const before = await game.battle((b) => JSON.stringify(b.snapshot!.state));

  await game.clickTile(...KERBER.from);
  await game.clickTile(...KERBER.to);
  await game.press('Attack');
  const enemies = await game.battle((b) => (b as unknown as { targets: { id: string; x: number; y: number; hp: number }[] }).targets.map(({ id, x, y, hp }) => ({ id, x, y, hp })));
  await game.clickTile(enemies[0].x, enemies[0].y);
  await game.ready();
  expect(await game.unit(KERBER.id)).toMatchObject({ x: KERBER.to[0], y: KERBER.to[1], acted: true });
  expect((await game.unit(enemies[0].id))?.hp ?? 0).toBeLessThan(enemies[0].hp);

  await game.page.keyboard.press('u');
  await game.press('Undo');
  await game.ready();
  expect(await game.unit(KERBER.id)).toMatchObject({ x: KERBER.from[0], y: KERBER.from[1], acted: false });
  const units = (s: string) => (JSON.parse(s) as { units: unknown }).units;
  expect(units(await game.battle((b) => JSON.stringify(b.snapshot!.state)))).toEqual(units(before));
});

test('the computer takes its turn, and a saved battle is taken up again after the page is closed', async ({ game }) => {
  await game.option('Skip dialog');
  await game.start(BATTLE, 'Command the Union');
  await game.press('To battle');
  await game.hurry();
  await game.ready();
  await game.page.keyboard.press('e');
  // it asks first, since units can still act
  await game.press(/^End turn/);
  await expect.poll(() => game.battle((b) => b.state.turn), { timeout: 30_000 }).toBe(2);
  await game.ready();
  const before = await game.battle((b) => JSON.stringify(b.snapshot!.state));

  await game.press('Save');
  await game.at('title');
  const saving = game.page.waitForEvent('download');
  await game.press('Save to a file');
  const file = await (await saving).path();

  await game.open();
  await game.press('Profile: none');
  const choosing = game.page.waitForEvent('filechooser');
  await game.press('Load from a file');
  await (await choosing).setFiles(file);
  await game.press('Load it');
  await game.at('battle');
  await game.ready();
  const after = await game.battle((b) => JSON.stringify(b.snapshot!.state));
  // the log says that it was loaded; everything else is as it was
  const same = (s: string) => ({ ...(JSON.parse(s) as object), log: null, crabSerial: null });
  expect(same(after)).toEqual(same(before));
});

test('a battle between two computers ends, and its replay can be watched', async ({ game }) => {
  await game.option('Skip dialog');
  await game.start(BATTLE, 'Watch the computer play');
  await game.hurry();
  await game.press('Continue');
  await game.press('Continue');
  await expect.poll(() => game.battle((b) => !!b.state.result && b.mode), { message: 'the battle is over', timeout: 45_000 }).toBe('over');
  // the newspaper, and then the way back to where the battle was chosen
  await game.sees('Battle summary');
  await game.press('Continue');
  await game.press('Main menu');
  await game.at('title');
  await game.press('Intel');
  await game.press('Replays');
  await game.press('Watch it');
  await game.at('battle');
  await game.hurry();
  await expect.poll(() => game.battle((b) => b.state.turn), { timeout: 30_000 }).toBeGreaterThan(1);
});
