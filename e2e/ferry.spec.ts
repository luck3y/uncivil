// The ferry of Williamsport, as a player uses it, and the engineers' buttons there.
import { expect, test } from './game';

const D = process.env.LOOK;

test('a bridge dragged over the river is built turn by turn', async ({ game }) => {
  const p = game.page;
  await p.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'williamsport-1863', mode: 'confederate' }));
  await game.press('To battle');
  await game.listen();
  const crew = await game.unit('c_engineers');
  expect(crew).toMatchObject({ x: 6, y: 11 });
  await game.clickTile(6, 11);
  await game.clickTile(6, 11);
  await game.press('Lay bridge');
  await game.dragTiles([5, 4, 3, 2, 1].map((x) => [x, 11] as const));
  await game.listen();
  const laid = () => game.battle((b) => (b.state as unknown as { terrain: string[][] }).terrain[11].slice(1, 6));
  expect(await laid()).toEqual(['water', 'water', 'water', 'water', 'bridge']);
  expect(((await game.unit('c_engineers')) as unknown as { line: { kind: string; tiles: unknown[] } }).line).toMatchObject({ kind: 'bridge', tiles: { length: 5 } });
  await game.clickTile(6, 11);
  if (D) await p.screenshot({ path: `${D}/b1.png` });
});

test('the engineers build the landing, their buttons are all one size, and a wagon takes the ferry', async ({ game }) => {
  const p = game.page;
  await p.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'williamsport-1863', mode: 'confederate' }));
  await game.sees(/FIRST: build the landing to the ferry/);
  if (D) await p.screenshot({ path: `${D}/g0.png` });
  await game.press('To battle');
  await game.listen();
  await game.sees(/First bridge the way to the ferry/);
  await game.clickTile(7, 3);
  await game.clickTile(7, 3);
  await game.sees('Spiked Logs');
  const sizes = await p.evaluate(() => {
    type Thing = Phaser.GameObjects.Text & { list?: Thing[] };
    const menu = (window.__game!.scene.getScene('battle') as unknown as { menu: { list: Thing[] } }).menu;
    return menu.list.flatMap((b) => (b.list ?? []).filter((t) => t.type === 'Text' && t.text.length > 2).map((t) => [t.text, t.scaleX]));
  });
  expect(sizes.length).toBeGreaterThan(3);
  expect(sizes.filter(([, scale]) => scale !== 1)).toEqual([]);
  if (D) await p.screenshot({ path: `${D}/g1.png` });
  await game.press('Cancel');

  // the landing as it is on turn 4, with the wagon at its foot
  await p.evaluate(() => {
    const b = window.__game!.scene.getScene('battle') as unknown as { state: { terrain: string[][]; units: { id: string; x: number; y: number }[] }; repaintMap(): void; rebuildUnits(): void; refreshPanel(): void };
    b.state.terrain[3][5] = b.state.terrain[3][6] = 'bridge';
    Object.assign(b.state.units.find((u) => u.id === 'c_wounded')!, { x: 6, y: 3 });
    b.repaintMap();
    b.rebuildUnits();
    b.refreshPanel();
  });
  await game.sees(/Any with a star, by the ferry/);
  await game.clickTile(6, 3);
  await game.clickTile(5, 3);
  await game.sees('Take ferry');
  if (D) await p.screenshot({ path: `${D}/g2.png` });
  await game.press('Take ferry');
  await game.listen();
  await expect.poll(() => p.evaluate(() => (window.__game!.scene.getScene('battle') as unknown as { state: { escaped: string[] } }).state.escaped)).toEqual(['c_wounded']);
  if (D) await p.screenshot({ path: `${D}/g3.png` });
});
