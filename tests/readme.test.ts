// The README lists the battles by campaign, in the order in which they are fought.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { battlesIn, PLANS } from '../src/scenario/campaigns';
import { BATTLES } from '../src/scenario/index';

const text = readFileSync('README.md', 'utf8').replace(/\r\n/g, '\n');
const part = (title: string) => text.split(`\n## ${title}\n`)[1].split('\n## ')[0];
// the Union's campaigns have every battle once between them
const plans = PLANS.filter((p) => p.side === 'union').map((p) => ({ name: p.name, battles: battlesIn(p.id).map((b) => b.title) }));
const links = (s: string) => [...s.matchAll(/\[([^\]]+)\]\(#([^)]+)\)/g)];

it('lists every battle once, by campaign', () => {
  const listed = part('The battles').split('\nThe Confederate campaigns')[0].split('\n- **').slice(1).map((s) => ({ name: s.split('**')[0], battles: links(s).map((m) => m[1]) }));
  expect(listed).toEqual(plans);
  expect(listed.flatMap((p) => p.battles).sort()).toEqual(BATTLES.map((b) => b.title).sort());
  expect(part('The battles')).toContain(`all ${BATTLES.length} battles`);
});

it('says how each battle is won, in the same order, and the links lead there', () => {
  const won = part('Victory conditions').split('\n### ').slice(1);
  expect(won.map((s) => ({ name: s.split('\n')[0], battles: [...s.matchAll(/\n#### (.+)/g)].map((m) => m[1]) }))).toEqual(plans);
  const anchors = [...text.matchAll(/\n#+ (.+)/g)].map((m) => m[1].toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-'));
  for (const [, name, to] of links(part('The battles'))) expect(anchors.filter((a) => a === to), name).toHaveLength(1);
});

it('says what is different in the Confederate campaigns, and is right about it', () => {
  const of = (id: string) => battlesIn(id).map((b) => b.title);
  const without = (id: string, title: string) => of(id).filter((t) => t !== title);
  expect(of('virginia-1')).toEqual(without('potomac-1', 'Fort Sumter'));
  expect(of('virginia-2')).toEqual(of('potomac-2'));
  expect(of('virginia-3')).toEqual(of('potomac-3'));
  expect(of('mississippi-1')).toEqual(['Fort Henry', 'Island No. 10', 'New Orleans', 'Plum Point Bend', 'Memphis']);
  expect(of('mississippi-2')).toEqual(of('tennessee-2'));
  expect(of('confederate-tennessee-1')).toEqual(['Fort Donelson', 'Shiloh', 'Perryville', 'Stones River']);
  expect([of('confederate-tennessee-2')[0], of('confederate-tennessee-2').at(-1)]).toEqual(['Chickamauga', 'Atlanta']);
  expect([of('confederate-tennessee-3')[0], of('confederate-tennessee-3').at(-1)]).toEqual(['Jonesborough', 'Bentonville']);
  expect(of('confederate-coast')).toEqual(['Fort Sumter', ...without('navy', 'New Orleans')]);
  expect(of('confederate-valley')).toEqual(of('valley'));
  expect(of('confederate-far-west')).toEqual(of('far-west'));
  expect(PLANS.filter((p) => p.side === 'confederate')).toHaveLength(11);
});
