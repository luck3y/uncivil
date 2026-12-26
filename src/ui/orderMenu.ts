// The order of the menu of orders, the same for every kind of unit: whoever learns that Wait is 1 finds it there again.

import { WORK_LABEL } from '../engine/works';

/** What the ground and the enemy allow just now, then what every unit can do, then what only some kinds can. */
const ORDER = ['Attack', 'crab', 'Capture', 'March', 'Take ferry', 'Wait', 'Guard', ...Object.values(WORK_LABEL), 'Go via here', 'Cancel'];

const rank = (label: string) => ORDER.indexOf(/crab/i.test(label) ? 'crab' : label);

export const menuOrder = <T extends { label: string }>(items: T[]): T[] => [...items].sort((a, b) => rank(a.label) - rank(b.label));

interface Cell<T> {
  item: T;
  row: number;
  col: 0 | 1;
  wide: boolean;
}

const between = (label: string, a: string, b: string) => rank(label) >= rank(a) && rank(label) <= rank(b);

/**
 * Where a phone has the buttons, two to a row, from the top. The last two rows never change places: Wait and Guard, then Cancel at the left and
 * Go via here at the right. All else is above them, and an odd one out there is the first, right across.
 */
export function menuCells<T extends { label: string }>(items: T[]): Cell<T>[] {
  const all = menuOrder(items);
  const tail = all.filter((d) => between(d.label, 'Go via here', 'Cancel')).reverse();
  const stay = all.filter((d) => between(d.label, 'March', 'Guard'));
  const rest = all.filter((d) => !tail.includes(d) && !stay.includes(d));
  const rows: T[][] = [];
  if (rest.length % 2) rows.push([rest.shift()!]);
  while (rest.length) rows.push(rest.splice(0, 2));
  if (stay.length) rows.push(stay);
  const cells: Cell<T>[] = rows.flatMap((r, row) => r.map((item, i) => ({ item, row, col: i ? 1 : 0, wide: r.length === 1 })));
  return [...cells, ...tail.map((item): Cell<T> => ({ item, row: rows.length, col: item.label === 'Cancel' ? 0 : 1, wide: false }))];
}
