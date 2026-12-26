// The map of a battle, brought closer with the mouse wheel.

import { expect, test } from './game';

type Zoom = { zoom: { on: boolean; onScreen(x: number, y: number): { x: number; y: number; w: number; h: number } }; selected: { id: string } | null };

test('the wheel brings the map closer, a click still finds its unit, and a drag moves the map', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'second-bull-run-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const unit = () => game.battle((b) => {
    const s = b as unknown as Zoom;
    const u = b.state.units.find((x) => x.id === 'u_koltes')!;
    const at = s.zoom.onScreen(u.x, u.y);
    return { x: at.x + at.w / 2, y: at.y + at.h / 2, w: at.w };
  });
  const before = await unit();
  await game.pointAt(before.x, before.y);
  for (let i = 0; i < 6; i++) {
    await game.page.mouse.wheel(0, -100);
    await game.frames(2);
  }
  await game.sees('Whole map');
  expect((await unit()).w).toBe(before.w * 2);
  let at = await unit();
  await game.clickAt(at.x, at.y);
  await expect.poll(() => game.battle((b) => (b as unknown as Zoom).selected?.id)).toBe('u_koltes');

  await game.page.mouse.down();
  await game.pointAt(at.x - 90, at.y - 60);
  await game.page.mouse.up();
  await expect.poll(async () => Math.round((await unit()).x - at.x)).toBe(-90);
  expect(await game.battle((b) => (b as unknown as Zoom).selected?.id)).toBe('u_koltes'); // a drag is no order

  await game.press('Whole map');
  await expect.poll(() => game.battle((b) => (b as unknown as Zoom).zoom.on)).toBe(false);
  at = await unit();
  expect(at).toEqual(before);
});
