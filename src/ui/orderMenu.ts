// The order of the menu of orders, the same for every kind of unit: whoever learns that Wait is 1 finds it there again.

import { WORK_LABEL } from '../engine/works';

/** What the ground and the enemy allow just now, then what every unit can do, then what only some kinds can. */
const ORDER = ['Attack', 'crab', 'Capture', 'March', 'Take ferry', 'Wait', 'Guard', ...Object.values(WORK_LABEL), 'Go via here', 'Cancel'];

const rank = (label: string) => ORDER.indexOf(/crab/i.test(label) ? 'crab' : label);

export const menuOrder = <T extends { label: string }>(items: T[]): T[] => [...items].sort((a, b) => rank(a.label) - rank(b.label));
