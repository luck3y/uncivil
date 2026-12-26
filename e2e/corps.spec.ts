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
  // only the units of the corps that was clicked have its flag on the map
  const flagged = () => game.battle((b) => {
    const s = b as unknown as { markLayer: { list: { getByName(n: string): { visible: boolean } | null }[] } };
    return s.markLayer.list.filter((m) => m.getByName('corps')?.visible).length;
  });
  await expect.poll(flagged).toBe((await listed()).length);
  await game.press('Confederate');
  await expect.poll(listed).toEqual(await army('confederate'));
  await expect.poll(flagged).toBe(0);
  await game.press('Confederate');
  await expect.poll(listed).toEqual(await army('union'));
  await game.pointAt(640, 20); // and away from it
  await expect.poll(async () => (await flashing()).length).toBe(0);
});

for (const [mode, who, goal] of [
  ['confederate', 'the one who holds out', /^★ Hold out: you win in 14\/14 turns$/],
  ['union', 'the one who must hurry', /^★ Confederates win in 14\/14 turns$/],
] as const) {
  test(`the turns left are among the objectives, for ${who}`, async ({ game }) => {
    await game.option('Skip dialog');
    await game.page.evaluate((m) => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'fredericksburg-1862', mode: m }), mode);
    await game.press('To battle');
    await game.ready();
    await game.sees(goal);
  });
}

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

test('a silhouette in the unit list says its kind when pointed at', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'gaines-mill-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const at = await game.battle((b) => {
    const { list } = (b as unknown as { rosterLayer: Phaser.GameObjects.Container }).rosterLayer;
    const images = list.flatMap((o) => [o, ...((o as Phaser.GameObjects.Container).list ?? [])]) as Phaser.GameObjects.Image[];
    const { centerX, centerY } = images.find((o) => o.name === 'artillery')!.getBounds();
    return { x: centerX - 8, y: centerY }; // the picture is narrower than its frame
  });
  await game.pointAt(at.x, at.y);
  await game.sees(/^Artillery \d+ units · \d+ can act$/);

  // a click keeps them flashing with the pointer elsewhere, until the map is clicked
  const kept = () => game.battle((b) => {
    const s = b as unknown as { unitFlash: object | null; keptUnits(): { side: string; type: string }[] };
    return s.unitFlash ? s.keptUnits().map((u) => `${u.side} ${u.type}`) : [];
  });
  const guns = await game.battle((b) => (b.state.units as unknown as { side: string; type: string }[]).filter((u) => u.side === 'union' && u.type === 'artillery').length);
  await game.clickAt(at.x, at.y);
  await game.pointAt(640, 20);
  await expect.poll(kept).toEqual(Array(guns).fill('union artillery'));
  await game.frames(5);
  expect(await kept()).toHaveLength(guns);
  await game.clickTile(0, 0);
  await expect.poll(kept).toEqual([]);
  await game.sees('Union to move');
  expect(await game.shows(/Hover over the map/)).toBe(false);
});

test('the battle log can be scrolled back, and returns to the latest with the next turn', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'perryville-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const say = (from: number, to: number) => game.page.evaluate(([a, z]) => {
    const b = window.__game!.scene.getScene('battle') as unknown as { state: { log: string[] }; refreshPanel(): void };
    for (let i = a; i <= z; i++) b.state.log.push(`Message ${i} of the log.`);
    b.refreshPanel();
  }, [from, to]);
  await say(1, 40);
  const last = await game.whereIs(/Message 40 of/);
  await game.pointAt(last.x, last.y);
  for (let i = 0; i < 10; i++) {
    await game.page.mouse.wheel(0, -100);
    await game.frames(2);
  }
  await game.sees(/Message 30 of/);
  expect(await game.shows(/Message 40 of/)).toBe(false);
  await say(41, 42); // it stays where the player is reading
  await game.sees(/Message 30 of/);
  await game.pointAt(640, 300); // off the log, the wheel does nothing to it
  await game.page.mouse.wheel(0, -100);
  await game.frames(2);
  await game.sees(/Message 30 of/);
  await game.battle((b) => {
    b.state.active = 'confederate';
    (b as unknown as { refreshPanel(): void }).refreshPanel();
  });
  await game.sees(/Message 42 of/);
});

test("pointing at an army's bar says when it breaks", async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'antietam-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const at = await game.battle((b) => (['union', 'confederate'] as const).map((side) => {
    const z = b.children.getByName(`breaks ${side}`) as Phaser.GameObjects.Zone;
    return { x: z.x + z.width / 2, y: z.y + z.height / 2 };
  }));
  await game.pointAt(at[0].x, at[0].y);
  await game.sees(/^Will break or rout below 15% About \d+ more health, or \d+ average units/);
  await game.pointAt(at[1].x, at[1].y);
  await game.sees(/^Will break or rout below 12% /);
  await game.pointAt(640, 300);
  await expect.poll(() => game.shows(/^Will break or rout/)).toBe(false);
});

test('pointing at the chain of hulks says what it is', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'new-orleans-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const at = await game.battle((b) => {
    const { terrain } = b.state as unknown as { terrain: string[][] };
    const y = terrain.findIndex((row) => row.includes('chain'));
    return { x: terrain[y].indexOf('chain'), y };
  });
  await game.clickTile(at.x, at.y);
  await game.sees(/Chain of hulks .*Old ships anchored in a row, holding up a heavy chain/);
});

test('the details say why a shot is blocked, that a unit is stunned, and what a ditch does', async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'gettysburg-1863', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  // horse artillery on open ground, with a wood in front of one enemy and nothing in front of the other
  await game.battle((b) => {
    const { terrain, units } = b.state as unknown as { terrain: string[][]; units: { side: string; type: string; x: number; y: number; hp: number; shaken?: boolean }[] };
    const gun = units.find((u) => u.side === 'union' && u.type === 'horse')!;
    const foes = units.filter((u) => u.side === 'confederate' && u.type === 'infantry');
    b.state.units = [gun, foes[0], foes[1]] as unknown as typeof b.state.units;
    for (let y = 4; y < 10; y++) for (let x = 4; x < 11; x++) terrain[y][x] = 'plain';
    terrain[7][6] = 'woods';
    terrain[9][9] = 'ditch';
    Object.assign(gun, { x: 6, y: 6 });
    Object.assign(foes[0], { x: 8, y: 6, shaken: true });
    Object.assign(foes[1], { x: 6, y: 8 });
    (b as unknown as { rebuildUnits(): void }).rebuildUnits();
  });
  const point = async (x: number, y: number) => game.pointAt(8 + x * 44 + 22, 52 + y * 44 + 22);
  await point(9, 9);
  await game.sees(/^Ditch -.*30% harder from outside/);
  expect(await game.battle((b) => !!b.children.getByName('skulls'))).toBe(true);
  await game.clickTile(6, 6);
  await point(6, 8);
  await game.sees(/Cover in between: .* cannot hit it from here/);
  await point(8, 6);
  await game.sees(/Stunned by artillery: cannot fire back this turn/);
  await game.clickTile(6, 6);
  await game.press('Attack');
  await point(8, 6);
  await game.sees(/No counterattack: it is stunned/);
});
