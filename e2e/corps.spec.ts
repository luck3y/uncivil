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

test('pointing at a corps in the key shows its units on the map, on either side', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'gaines-mill-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const flashing = () => game.battle((b) => (b as unknown as { pointed: { side: string; id: string }[] }).pointed.map((u) => u.side));
  for (const [corps, side] of [['V (Porter)', 'union'], ['Longstreet', 'confederate']]) {
    const at = await game.whereIs(corps);
    await game.pointAt(at.x, at.y);
    await expect.poll(async () => (await flashing()).length, { message: `the units of ${corps} flash` }).toBeGreaterThan(3);
    expect(new Set(await flashing())).toEqual(new Set([side]));
  }
  // a click lists a corps, or behind a flag the whole army, and a second one the player's own again
  const listed = () => game.battle((b) => {
    const s = b as unknown as { listedNow(): object; listOf(l: object): { side: string }[] };
    return s.listOf(s.listedNow()).map((u) => u.side);
  });
  const army = (side: string) => game.battle((b) => b.state.units.map((u) => u.side)).then((l) => l.filter((x) => x === side));
  expect(await listed()).toEqual(await army('union'));
  await game.press('Longstreet');
  await expect.poll(async () => new Set(await listed())).toEqual(new Set(['confederate']));
  expect((await listed()).length).toBeLessThan((await army('confederate')).length);
  await game.press('Confederate');
  await expect.poll(listed).toEqual(await army('confederate'));
  await game.press('Confederate');
  await expect.poll(listed).toEqual(await army('union'));
  await game.pointAt(640, 20); // and away from it
  await expect.poll(async () => (await flashing()).length).toBe(0);
});

test('the turns left are among the objectives, for the one who holds out and the one who must hurry', async ({ game }) => {
  await game.option('Skip dialog');
  for (const [mode, goal] of [['confederate', /^★ Hold out: 14\/14 turns remaining$/], ['union', /^★ Time to win: 14\/14 turns remaining$/]] as const) {
    await game.page.evaluate((m) => window.__game!.scene.getScenes(true)[0].scene.start('battle', { battle: 'fredericksburg-1862', mode: m }), mode);
    await game.press('To battle');
    await game.ready();
    await game.sees(goal);
  }
});

test('each objective has the flag of whoever holds it', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'perryville-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const flags = () => game.battle((b) => b.children.list.map((o) => o.name).filter((n) => n.startsWith('held by ')));
  expect((await flags()).sort()).toEqual(['held by confederate', 'held by union']);
  await game.battle((b) => {
    const s = b as unknown as { state: { objectives: { owner: string }[] }; refreshPanel(): void };
    s.state.objectives[0].owner = 'confederate'; // the crossroads falls
    s.refreshPanel();
  });
  expect(await flags()).toEqual(['held by confederate', 'held by confederate']);
});
