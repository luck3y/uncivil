import { expect, test } from 'vitest';
import { WORK_LABEL } from '../src/engine/works';
import { menuCells, menuOrder } from '../src/ui/orderMenu';

const sorted = (...labels: string[]) => menuOrder(labels.map((label) => ({ label }))).map((d) => d.label);

test('Wait is first and Guard second for every kind of unit, whatever work it can do', () => {
  for (const work of Object.values(WORK_LABEL)) expect(sorted(work, 'Wait', 'Guard', 'Go via here', 'Cancel')).toEqual(['Wait', 'Guard', work, 'Go via here', 'Cancel']);
});

test('only an enemy to hit or a place to take comes before them', () => {
  expect(sorted('Cancel', 'Dismount', 'Guard', 'Wait', 'Capture', 'Crab (900)', 'Attack')).toEqual(['Attack', 'Crab (900)', 'Capture', 'Wait', 'Guard', 'Dismount', 'Cancel']);
  expect(sorted('Go via here', 'Dismount', 'March', 'Strike crab', 'Cancel')).toEqual(['Strike crab', 'March', 'Dismount', 'Go via here', 'Cancel']);
});

test('two crabs keep the order they came in', () => {
  expect(sorted('Crab (900)', 'Crab (100)', 'Attack')).toEqual(['Attack', 'Crab (900)', 'Crab (100)']);
});

test('on a phone Wait, Guard, Cancel and Go via here keep their places at the bottom, whatever else there is', () => {
  const always = ['Wait', 'Guard', 'Go via here', 'Cancel'];
  for (const more of [[], ['Dismount'], ['Attack'], ['Attack', 'Dig in'], ['Attack', 'Capture', 'Dig in'], ['Lay bridge', 'Dig in', 'Spiked Logs', 'Clear logs']]) {
    const cells = menuCells([...more, ...always].map((label) => ({ label })));
    const last = Math.max(...cells.map((c) => c.row));
    const at = (label: string) => {
      const { row, col, wide } = cells.find((c) => c.item.label === label)!;
      return [last - row, col, wide];
    };
    expect(always.map(at), more.join()).toEqual([[1, 0, false], [1, 1, false], [0, 1, false], [0, 0, false]]);
    expect(last + 1).toBe(2 + Math.ceil(more.length / 2));
    expect(new Set(cells.map((c) => `${c.row},${c.col}`)).size).toBe(cells.length);
    if (more.length % 2) expect(cells[0]).toMatchObject({ item: { label: more[0] }, row: 0, wide: true });
  }
});

test('without a place to go by way of, Cancel stays at the left', () => {
  expect(menuCells([{ label: 'Cancel' }, { label: 'Wait' }, { label: 'Guard' }]).map((c) => [c.item.label, c.row, c.col])).toEqual([['Wait', 0, 0], ['Guard', 0, 1], ['Cancel', 1, 0]]);
});
