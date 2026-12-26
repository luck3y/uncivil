// A battle on a phone, held sideways: the map fills the screen, and a bar on top stands in for the side panel.
import { expect, test } from './game';

test.use({ phone: true, viewport: { width: 844, height: 390 } });

/** Too far for Kerber's infantry to reach in one turn. */
const FAR = [12, 1] as const;

/** Kerber's infantry can reach the enemy on the first turn. */
const KERBER = { id: 'u_kerber', from: [12, 6], to: [9, 6] } as const;

test('a battle is played on a phone: orders to a unit, and the end of the turn', { tag: '@smoke' }, async ({ game }) => {
  await game.start(/Glorieta/, 'Command the Union');
  await game.press('To battle');
  await game.listen();
  await game.sees(/^Turn 1 of 13 · Union to move/);
  await game.sees(/Hold out: you win in 13\/13 turns/);

  await game.clickTile(...KERBER.from);
  await game.clickTile(...KERBER.to);
  await game.press('Attack');
  const enemy = await game.battle((b) => (b as unknown as { targets: { id: string; x: number; y: number; hp: number }[] }).targets.map(({ id, x, y, hp }) => ({ id, x, y, hp }))[0]);
  await game.clickTile(enemy.x, enemy.y);
  if ((await game.battle((b) => b.mode)) === 'targeting') await game.clickTile(enemy.x, enemy.y); // the first tap shows the forecast
  await game.listen();
  expect(await game.unit(KERBER.id)).toMatchObject({ x: KERBER.to[0], y: KERBER.to[1], acted: true });
  expect((await game.unit(enemy.id))?.hp ?? 0).toBeLessThan(enemy.hp);

  await game.press('End Turn');
  await game.press(/^End turn/); // units can still act
  await game.listen(); // the enemy's turn, and what people say in it
  await game.sees(/^Turn 2 of 13 · Union to move/);
  await game.sees(/you win in 12\/13 turns/);
});

test("a tap on an enemy in range takes aim at it while the unit's orders are up", async ({ game }) => {
  await game.start(/Glorieta/, 'Command the Union');
  await game.press('To battle');
  await game.listen();
  await game.clickTile(...KERBER.from);
  await game.clickTile(...KERBER.to);
  await game.sees('Attack');
  const enemy = await game.battle((b) => (b as unknown as { menuTargets: () => { id: string; x: number; y: number; hp: number }[] }).menuTargets().map(({ id, x, y, hp }) => ({ id, x, y, hp }))[0]);
  await game.clickTile(enemy.x, enemy.y);
  expect(await game.battle((b) => b.mode)).toBe('targeting');
  await game.sees(/^Damage: /m); // its forecast, before anything is done
  expect((await game.unit(enemy.id))?.hp).toBe(enemy.hp);
  await game.press('Attack');
  await game.listen();
  expect(await game.unit(KERBER.id)).toMatchObject({ x: KERBER.to[0], y: KERBER.to[1], acted: true });
  expect((await game.unit(enemy.id))?.hp ?? 0).toBeLessThan(enemy.hp);
});

test('the way of a march is shown before it is ordered', async ({ game }) => {
  await game.start(/Glorieta/, 'Command the Union');
  await game.press('To battle');
  await game.listen();
  const labels = () => game.battle((b) => (b as unknown as { marchLabels: Phaser.GameObjects.Container }).marchLabels.length);
  await game.clickTile(...KERBER.from);
  expect(await labels()).toBe(0);
  await game.clickTile(...FAR);
  await game.sees('March');
  expect(await labels()).toBeGreaterThan(0); // the turn on which it gets there
  await game.press('Cancel');
});

test('a corps chosen beside the objectives has its flag on its units', async ({ game }) => {
  await game.start(/Antietam/, 'Command the Union');
  await game.press('To battle');
  await game.listen();
  const flagged = () => game.battle((b) => {
    const s = b as unknown as { markLayer: { list: { getByName(n: string): { visible: boolean } | null }[] } };
    return s.markLayer.list.filter((m) => m.getByName('corps')?.visible).length;
  });
  const goals = async () => {
    await game.battle((b) => void ((b as unknown as { phone: { showGoals: boolean } }).phone.showGoals = true));
    await game.frames(3); // the buttons are made as the game draws
  };
  expect(await flagged()).toBe(0);
  await goals();
  await game.press('IX (Burnside)');
  await expect.poll(flagged).toBeGreaterThan(0);
  await goals();
  await game.press('IX (Burnside)');
  await expect.poll(flagged).toBe(0);
});

test('the battle log has a page of its own in the menu', async ({ game }) => {
  await game.start(/Glorieta/, 'Command the Union');
  await game.press('To battle');
  await game.listen();
  await game.battle((b) => void b.state.log.push('A shot is heard.'));
  await game.press('Menu');
  await game.press('Battle log');
  await game.sees('A shot is heard.');
  await game.press('Close');
  await game.sees(/^Turn 1 of 13 · Union to move/);
});

test('the units of a battle are shown one army at a time', async ({ game }) => {
  await game.start(/Glorieta/, 'Command the Union');
  await game.press('Units');
  await game.press(/^Confederate: \d+ units$/);
  await game.sees('4th Texas, Center');
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true });

  test("tapping an army's bar says when it breaks, in the part of the map in view", async ({ game }) => {
    await game.start(/Glorieta/, 'Command the Union');
    await game.press('To battle');
    await game.listen();
    await game.press('Menu');
    await game.press('Objectives');
    const bar = () => game.page.evaluate(() => {
      const b = window.__game!.scene.getScene('battle') as unknown as Phaser.Scene & { phone: { cards: { goals: { camera: Phaser.Cameras.Scene2D.Camera; up: number } } } };
      const z = b.children.getByName('breaks confederate') as Phaser.GameObjects.Zone;
      const { camera: c, up } = b.phone.cards.goals;
      const r = b.game.canvas.getBoundingClientRect();
      const k = r.width / b.scale.width;
      return { up, x: r.x + (c.x + (z.x + z.width / 2 - c.worldView.x) * c.zoom) * k, y: r.y + (c.y + (z.y + z.height / 2 - c.worldView.y) * c.zoom) * k };
    });
    await expect.poll(async () => (await bar()).up).toBe(1); // the card has slid in
    const at = await bar();
    await game.page.touchscreen.tap(at.x, at.y);
    await game.sees(/^Will break or rout below 20% /);
    const inView = await game.battle((b) => {
      const tip = (b.children.getByName('break tip') as Phaser.GameObjects.Container).getBounds();
      const view = b.cameras.main.worldView;
      return tip.width > 0 && tip.left >= view.left && tip.right <= view.right && tip.top >= view.top && tip.bottom <= view.bottom;
    });
    expect(inView).toBe(true);
  });
});

test('New Changes can be closed on a phone, however much there is to tell', async ({ game }) => {
  await game.page.evaluate(() => {
    localStorage.setItem('uncivil.honors@t', '{"before":true}'); // somebody who has played before
    localStorage.removeItem('uncivil.told@t');
  });
  await game.page.reload();
  const ok = game.page.locator('#rule-news .yes');
  await expect(ok).toBeInViewport({ ratio: 1 });
  await ok.click();
  await expect(game.page.locator('#rule-news')).toHaveCount(0);
});
