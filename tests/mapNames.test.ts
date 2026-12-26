import { describe, expect, it } from 'vitest';
import { figureBox, placeNames, type Box } from '../src/ui/mapNames';

const name = (x: number, y: number): Box => ({ x, y, w: 70, h: 12 });
const place = (names: Box[], figures: Box[]) => placeNames(names, figures, { x: 0, y: 0, w: 900, h: 600 });
const block = (...at: [number, number][]) => at.map(([dx, dy]) => figureBox(200 + dx * 44, 200 + dy * 44));

describe('the names of places on the map', () => {
  it('stay in their usual place when nobody is there', () => {
    expect(place([name(200, 200)], block([4, 0]))).toEqual([{ x: 200, y: 182 }]);
  });

  it('go under a soldier who stands on the place', () => {
    expect(place([name(200, 200)], block([0, 0]))).toEqual([{ x: 200, y: 231 }]);
  });

  it('go beside the soldiers when there is another one below', () => {
    expect(place([name(200, 200)], block([0, 0], [0, 1]))).toEqual([{ x: 259, y: 200 }]);
    expect(place([name(200, 200)], block([0, 0], [0, 1], [1, 0]))).toEqual([{ x: 141, y: 200 }]);
  });

  it('are left out when there are soldiers on every side', () => {
    const all = [-2, -1, 0, 1, 2].flatMap((x) => [-1, 0, 1].map((y): [number, number] => [x, y]));
    expect(place([name(200, 200)], block(...all))).toEqual([null]);
  });

  it('move apart when two of them would lie over each other with nobody there', () => {
    expect(place([name(200, 200), name(244, 200)], [])).toEqual([{ x: 200, y: 182 }, { x: 244, y: 231 }]);
  });

  it('move in from the left and right edges of the map', () => {
    expect(place([name(20, 200)], [])).toEqual([{ x: 79, y: 200 }]);
  });

  it('do not go over another name, or off the map', () => {
    expect(place([name(200, 200), name(200, 249)], block([0, 0]))).toEqual([{ x: 259, y: 200 }, { x: 200, y: 231 }]);
    expect(place([name(200, 590)], [figureBox(200, 590)])).toEqual([{ x: 259, y: 590 }]);
  });
});
