// Engineers are given a line of trenches to dig, by dragging over the map.
import { expect, test, type Game } from './game';

type Unit = { id: string; x: number; y: number; side: string; type: string; acted: boolean; line?: { kind: string; tiles: { x: number; y: number }[] } };
type Field = { terrain: string[][]; units: Unit[] };

/** Makes engineers of the Union unit farthest from the enemy with three places to dig in a row, and returns those, its own first. */
const makeEngineers = (game: Game) =>
  game.battle((b) => {
    const s = b as unknown as { state: Field; rebuildUnits(): void };
    const { units, terrain } = s.state;
    const foes = units.filter((u) => u.side !== 'union');
    const far = (u: Unit) => Math.min(...foes.map((f) => Math.abs(f.x - u.x) + Math.abs(f.y - u.y)));
    for (const u of units.filter((v) => v.side === 'union').sort((p, q) => far(q) - far(p)))
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const row = [0, 1, 2].map((i) => [u.x + dx * i, u.y + dy * i] as const);
        if (!row.every(([x, y], i) => ['plain', 'woods', 'road'].includes(terrain[y]?.[x]) && (!i || !units.some((v) => v.x === x && v.y === y)))) continue;
        u.type = 'engineer';
        s.rebuildUnits();
        return { id: u.id, row };
      }
    throw new Error('no room to dig');
  });

const ground = (game: Game, row: readonly (readonly [number, number])[]) => game.battle((b) => (b.state as unknown as Field).terrain).then((t) => row.map(([x, y]) => t[y][x] === 'works'));
const line = async (game: Game, id: string) => ((await game.unit(id)) as Unit | undefined)?.line;

async function begin(game: Game) {
  await game.start(/Shiloh/, 'Command the Union');
  await game.press('To battle');
  await game.listen();
  const crew = await makeEngineers(game);
  await game.clickTile(...crew.row[0]);
  await game.clickTile(...crew.row[0]);
  await game.press('Dig in');
  return crew;
}

test('engineers dig a line that is dragged over the map, turn after turn', async ({ game }) => {
  const { id, row } = await begin(game);
  await game.dragTiles(row);
  await game.listen();
  expect(await ground(game, row)).toEqual([true, false, false]); // the first place at once
  expect((await line(game, id))?.tiles).toHaveLength(3);

  await game.page.keyboard.press('u');
  await game.press('Undo');
  await game.listen();
  expect(await ground(game, row)).toEqual([false, false, false]);
  expect(await line(game, id)).toBeUndefined();

  await game.clickTile(...row[0]);
  await game.clickTile(...row[0]);
  await game.press('Dig in');
  await game.dragTiles(row);
  await game.listen();
  for (const turn of [2, 3]) {
    await game.press('End Turn');
    await game.press(/^End turn anyway/); // others can still act
    await expect.poll(() => game.battle((b) => b.state.turn), { message: `turn ${turn} has come`, timeout: 60_000 }).toBe(turn);
    await game.listen();
  }
  expect(await ground(game, row)).toEqual([true, true, false]); // the second at the end of turn 2
});

test('a drag that goes back is a shorter line, and a click still digs in one place', async ({ game }) => {
  const { id, row } = await begin(game);
  const at = [...row, row[1]] as const;
  await game.dragTiles(at); // back over the last place: that one is left out
  await game.listen();
  expect((await line(game, id))?.tiles).toHaveLength(2);
  await game.page.keyboard.press('u');
  await game.press('Undo');
  await game.listen();
  await game.clickTile(...row[0]);
  await game.clickTile(...row[0]);
  await game.press('Dig in');
  await game.clickTile(...row[1]);
  await game.listen();
  expect(await ground(game, row)).toEqual([false, true, false]);
  expect(await line(game, id)).toBeUndefined();
});

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });

  test('a finger draws the line instead of moving the map', async ({ game }) => {
    const { id, row } = await begin(game);
    await game.dragTiles(row);
    await game.listen();
    expect(await ground(game, row)).toEqual([true, false, false]);
    expect((await line(game, id))?.tiles).toHaveLength(3);
  });
});

test('earthworks dug in the yard of Fort Sumter are seen on the map', async ({ page, game }) => {
  await game.start(/^Fort Sumter/, 'Command the Union');
  await game.press('To battle');
  await game.listen();
  /** The newest drawing of the map, cut down to one tile. */
  const picture = (x: number, y: number) =>
    page.evaluate(([i, j]) => {
      const { textures } = window.__game!;
      const name = textures.getTextureKeys().filter((k) => k.startsWith('map-fort-sumter')).pop()!;
      const map = textures.get(name).getSourceImage() as HTMLCanvasElement;
      const size = map.width / 22;
      const cut = document.createElement('canvas');
      cut.width = cut.height = size;
      cut.getContext('2d')!.drawImage(map, -i * size, -j * size);
      return cut.toDataURL();
    }, [x, y]);
  const at = await game.battle((b) => {
    const u = (b.state as unknown as Field).units.find((v) => v.side === 'union' && v.type === 'engineer')!;
    return [u.x, u.y] as const;
  });
  const before = await picture(...at);
  await game.clickTile(...at);
  await game.clickTile(...at);
  await game.press('Dig in');
  await game.clickTile(...at);
  await game.listen();
  expect(await ground(game, [at])).toEqual([true]);
  expect(await picture(...at)).not.toBe(before);
});
