// The key to the corps in the side panel, as reinforcements arrive.

import { expect, test } from './game';

type Shown = { list?: Shown[]; text?: string };
type Private = { rosterLayer: Shown; state: { turn: number; ferried?: number; result: unknown; units: { id: string }[]; scenario: { reinforcements: { units: { id: string }[] }[] } }; hover: null; refreshInfo(): void };

const key = (game: import('./game').Game) => game.battle((b) => {
  const words = (o: Shown): string[] => [...(o.text ? [o.text] : []), ...(o.list ?? []).flatMap(words)];
  return words((b as unknown as Private).rosterLayer).join('\n');
});

test('a corps is in the key as soon as its first units arrive', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'gaines-mill-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  expect(await key(game)).toContain('V (Porter)');
  expect(await key(game)).not.toContain('Franklin');
  // Franklin's men are due on turn 5
  await game.battle((b) => void ((b as unknown as Private).state.turn = 4));
  await game.page.keyboard.press('e');
  await game.press(/^End turn/); // units can still act
  await expect.poll(() => game.battle((b) => b.mode === 'idle' && (b as unknown as Private).state.turn), { message: 'turn 5 has begun', timeout: 60_000 }).toBe(5);
  await expect.poll(() => key(game)).toContain('VI (Franklin)');
  expect(await key(game)).toContain('Jackson');
});

test('the key has room with everybody on the field', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'island-10-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  await game.battle((b) => {
    const s = b as unknown as Private;
    for (const r of s.state.scenario.reinforcements) for (const u of r.units) s.state.units.push({ ...s.state.units[0], ...u });
    s.state.ferried = 1; // they are across the river
    s.hover = null;
    s.refreshInfo();
  });
  const words = (await key(game)).split('\n');
  expect(words).toContain('Union');
  expect(words).toContain('Confederate');
});
