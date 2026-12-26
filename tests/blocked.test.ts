import { expect, test } from 'vitest';
import { blockedShots, createGame, inTheWay, targetsFrom } from '../src/engine/rules';
import { MALVERN_HILL } from '../src/scenario/malvernhill';

const battle = () => {
  const s = createGame(MALVERN_HILL, 1);
  const put = (id: string, x: number, y: number) => Object.assign(s.units.find((u) => u.id === id)!, { x, y });
  s.units = s.units.filter((u) => ['u_tyler', 'u_howe', 'u_aroostook', 'c_gordon', 'c_tew'].includes(u.id));
  return { s, put };
};

test('a gun behind the crest is told which enemies the hill keeps it from hitting, and where the hill is', () => {
  const { s, put } = battle();
  const guns = put('u_tyler', 4, 10); // hills at 4,9 and 4,8 in front of it
  const near = put('c_gordon', 4, 7);
  put('c_tew', 12, 1); // out of range
  expect(targetsFrom(s, guns, guns)).toEqual([]);
  expect(blockedShots(s, guns, guns)).toEqual([{ target: near, by: [{ x: 4, y: 9 }] }]);
});

test('nothing is blocked with a clear shot, for a gun that has moved, for infantry, or for the ships', () => {
  const { s, put } = battle();
  const guns = put('u_tyler', 4, 8); // on the front edge of the hill
  const enemy = put('c_gordon', 4, 6);
  expect(targetsFrom(s, guns, guns)).toEqual([enemy]);
  expect(blockedShots(s, guns, guns)).toEqual([]);
  put('u_tyler', 4, 10);
  put('c_gordon', 4, 7);
  expect(blockedShots(s, { ...guns, moved: true }, guns)).toEqual([]);
  for (const id of ['u_howe', 'u_aroostook']) {
    const u = s.units.find((v) => v.id === id)!;
    expect(blockedShots(s, u, u), id).toEqual([]);
  }
});

test('round a corner, the cover on each way there is named', () => {
  const { s } = battle();
  expect(inTheWay(s, { x: 10, y: 10 }, { x: 9, y: 7 })).toEqual([{ x: 10, y: 9 }, { x: 9, y: 10 }]); // the one straight ahead first
  expect(inTheWay(s, { x: 11, y: 5 }, { x: 11, y: 3 })).toEqual([]); // up the road
});
