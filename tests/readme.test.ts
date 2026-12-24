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
  const listed = part('The battles').split('\n- **').slice(1).map((s) => ({ name: s.split('**')[0], battles: links(s).map((m) => m[1]) }));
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
