// The table of what a unit can do, in the side panel.
import { expect, test } from './game';

test("a unit's movement, health, range and attack move are in a table, and pointing at a heading says what it means", async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'fort-donelson-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const gun = await game.battle((b) => (b.state.units as unknown as { side: string; type: string; x: number; y: number; hp: number }[]).filter((u) => u.side === 'union' && u.type === 'artillery').map(({ x, y, hp }) => ({ x, y, hp }))[0]);
  await game.clickTile(gun.x, gun.y);
  type Named = Phaser.GameObjects.Text & Phaser.GameObjects.Zone;
  const table = () =>
    game.battle((b) => {
      const layer = b.children.getByName('unit table') as Phaser.GameObjects.Container;
      const all = [...layer.list, ...layer.list.flatMap((o) => (o as Phaser.GameObjects.Container).list ?? [])] as Named[];
      const says = (name: string) => all.find((o) => o.name === name)?.text;
      const shown = (layer.list.at(-1) as Phaser.GameObjects.Container | undefined)?.visible;
      return {
        row: ['move', 'health', 'range', 'both', 'veteran', 'supply'].map((c) => says(`unit ${c}`)),
        mark: all.map((o) => o.name).find((n) => n === 'yes' || n === 'no'),
        clear: !shown || all.find((o) => o.name === 'heading means')!.getBounds().bottom < all.find((o) => o.name === 'unit health')!.getBounds().top,
        means: shown ? says('heading means') : undefined,
        headings: all.filter((o) => o.name.startsWith('heading ') && o.name !== 'heading means').map((o) => ({ x: o.x + o.width / 2, y: o.y + 10 })),
      };
    });
  await expect.poll(async () => (await table()).row).toEqual(['4', `${Math.ceil(gun.hp / 10)}/10`, '2–3', 'N', '', '∞']);
  const { headings, mark } = await table();
  expect(mark).toBe('no'); // the red X
  const meanings = [/^Movement/, /^Health/, /^Range/, /^Attack move/, /^Veterans/, /^Ammunition/];
  expect(headings).toHaveLength(meanings.length);
  for (const [i, meaning] of meanings.entries()) {
    await game.pointAt(headings[i].x, headings[i].y);
    await expect.poll(async () => (await table()).means ?? '').toMatch(meaning);
    expect((await table()).clear, 'the values can still be read').toBe(true);
  }
});

for (const id of ['fort-donelson-1862', 'fort-sumter-1861', 'mobile-bay-1864']) {
  test(`what is said of a unit keeps clear of the casualties and the log: ${id}`, async ({ game }) => {
    await game.option('Skip dialog');
    await game.page.evaluate((battle) => window.__game!.scene.getScene('title').scene.start('battle', { battle, mode: 'union' }), id);
    await game.press('To battle');
    await game.ready();
    const over = await game.battle((b) => {
      const s = b as unknown as { hover: object | null; refreshInfo(): void; infoText: Phaser.GameObjects.Text; lossText: Phaser.GameObjects.Text };
      return b.state.units.filter((u) => {
        s.hover = { x: u.x, y: u.y };
        s.refreshInfo();
        const end = s.infoText.y + s.infoText.height;
        return end > s.lossText.y + (s.lossText.visible ? 0 : 19); // the log is that much lower
      }).map((u) => {
        s.hover = { x: u.x, y: u.y };
        s.refreshInfo();
        return `${u.id} ends at ${Math.round(s.infoText.y + s.infoText.height)}: ${s.infoText.getWrappedText(s.infoText.text).join(' / ')}`;
      });
    });
    expect(over).toEqual([]);
  });
}
