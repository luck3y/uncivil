// A battle on a phone, held sideways: the map fills the screen, and a bar on top stands in for the side panel.
import { expect, test } from './game';

test.use({ phone: true, viewport: { width: 844, height: 390 } });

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
