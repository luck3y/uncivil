import { expect, test } from 'vitest';
import { WORK_LABEL } from '../src/engine/works';
import { menuOrder } from '../src/ui/orderMenu';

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
