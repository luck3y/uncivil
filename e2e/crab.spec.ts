// A giant crab rises, and the general who has something to say about it does so with a flapping chin.

import { expect, test } from './game';

type Private = { crabsCalled: number; summonCrab(): Promise<void>; hurryDialog(): void; dialogLayer: Phaser.GameObjects.Container; events: Phaser.Events.EventEmitter };

test('a general speaks about the crab, and his chin flaps', async ({ game }) => {
  await game.option('Skip dialog');
  await game.start(/First Bull Run/, 'Command the Union');
  await game.press('To battle');
  await game.ready();
  await game.option('Skip dialog'); // back on, or the general would be cut off
  await game.battle((b) => {
    const s = b as unknown as Private;
    const seen = new Set<number>();
    s.events.on('update', () => {
      const jaw = s.dialogLayer.list.flatMap((o) => (o as Phaser.GameObjects.Container).list ?? []).find((o) => o.name === 'jaw') as Phaser.GameObjects.Image | undefined;
      if (jaw) seen.add(jaw.y);
      else if (!seen.size && s.dialogLayer.visible) s.hurryDialog(); // the crab has a lot to say first
      document.body.dataset.chin = String(seen.size);
    });
    s.crabsCalled = 1;
    void s.summonCrab();
  });
  await expect.poll(() => game.page.evaluate(() => Number(document.body.dataset.chin)), { message: 'his chin has been in several places', timeout: 60_000 }).toBeGreaterThan(2);
});
