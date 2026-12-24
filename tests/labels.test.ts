// The player's own colors for the labels on units (src/ui/labelColors.ts).
import { beforeEach, describe, expect, it } from 'vitest';
import { BATTLES } from '../src/scenario';
import { createGame } from '../src/engine/rules';
import { chainOver } from '../src/scenario/command';
import { corpsColor, corpsOf } from '../src/ui/corps';
import { chooseColor, chosenColor, GROUPS, inkOn, labelColor, labelVersion, lightness, readLabels, resetLabels, setOwnSide } from '../src/ui/labelColors';

beforeEach(() => {
  resetLabels();
  setOwnSide('rome');
});

describe('the colors of unit labels', () => {
  it('are the standard ones until the player chooses', () => {
    expect(labelColor('rome', 'side', 0x111111)).toBe(0x111111);
    expect(labelColor('gaul', 3, 0x222222)).toBe(0x222222);
  });

  it('go by whose units they are, whichever side the player leads', () => {
    chooseColor('own', 'side', 0xff0000);
    chooseColor('enemy', 0, 0x00ff00);
    expect(labelColor('rome', 'side', 1)).toBe(0xff0000);
    expect(labelColor('gaul', 'side', 1)).toBe(1);
    expect(labelColor('gaul', 0, 1)).toBe(0x00ff00);
    setOwnSide('gaul');
    expect(labelColor('gaul', 'side', 1)).toBe(0xff0000);
    expect(labelColor('rome', 0, 1)).toBe(0x00ff00);
  });

  it('are standard away from a battle, and in a video', () => {
    chooseColor('own', 'side', 0xff0000);
    setOwnSide(null);
    expect(labelColor('rome', 'side', 1)).toBe(1);
  });

  it('can be put back one by one or all together, black included', () => {
    chooseColor('own', 'side', 0);
    chooseColor('own', 1, 5);
    expect(labelColor('rome', 'side', 1)).toBe(0);
    const before = labelVersion();
    chooseColor('own', 'side', null);
    expect(labelVersion()).toBeGreaterThan(before); // so that a battle draws them again
    expect(chosenColor('own', 'side')).toBeUndefined();
    expect(chosenColor('own', 1)).toBe(5);
    resetLabels();
    expect(chosenColor('own', 1)).toBeUndefined();
  });

  it('start again at the first for a side with more groups than colors', () => {
    chooseColor('own', 0, 7);
    expect(labelColor('rome', GROUPS, 1)).toBe(7);
  });

  it('leave out whatever is not a color in what was stored', () => {
    expect(readLabels('{"own.side":255,"enemy.7":0,"own.8":1,"own.side2":1,"enemy.1":"red","enemy.2":-1,"enemy.3":16777216}')).toEqual([['own.side', 255], ['enemy.7', 0]]);
    for (const bad of [null, '', '{', '[]', 'null', '5']) expect(readLabels(bad)).toEqual([]);
  });

  it('have letters that can be read on any color', () => {
    for (let c = 0; c <= 0xffffff; c += 0x0f0f1) {
      const [a, b] = [lightness(c), lightness(parseInt(inkOn(c).slice(1), 16))].sort((x, y) => y - x);
      expect((a + 0.05) / (b + 0.05)).toBeGreaterThan(3.9);
    }
  });

  it("reach the corps of a battle at once, although their list is kept", () => {
    const scenario = BATTLES.find((b) => b.id === 'gettysburg-1863')!;
    const { list } = corpsOf(createGame(scenario));
    const mine = list.filter((e) => e.side === 'union');
    expect(mine.map((e) => e.color)).toEqual(mine.map((_, i) => corpsColor('union', i)));
    setOwnSide('union');
    chooseColor('own', 1, 0x123456);
    expect(mine[1].color).toBe(0x123456);
    expect(mine[0].color).toBe(corpsColor('union', 0));
    setOwnSide('confederate');
    expect(mine[1].color).toBe(corpsColor('union', 1));
  });
});

describe('the corps of a battle', () => {
  it('include that of the unit a campaign brings', () => {
    let brought = 0;
    for (const b of BATTLES) for (const edge of Object.values(b.edge ?? {})) {
      const state = createGame(b, 1, [edge.unit]);
      const { byUnit, list } = corpsOf(state);
      const command = chainOver(state, edge.unit.id).find((c) => c.stars < 4);
      if (!command) continue;
      brought++;
      expect(byUnit.get(edge.unit.id)?.command, `${b.id} ${edge.unit.id}`).toBe(command);
      expect(list.some((e) => e.command === command)).toBe(true);
    }
    expect(brought).toBeGreaterThan(0);
  });
});
