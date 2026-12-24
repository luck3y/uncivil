import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CRAB_HP } from '../src/engine/crab';
import { FACTS, TABLES } from './rulebook';

// RULES.md is where the rules are changed (see its end): when one of these fails, the code follows the file, unless it was the code that was meant to change
const RULES = readFileSync('RULES.md', 'utf8').replace(/\r\n/g, '\n');

/** The first table under a heading, a line for each row, however its columns are padded. */
function tableUnder(heading: string): string[] {
  const from = RULES.search(new RegExp(`^#+ (\\d+\\. )?${heading}$`, 'm'));
  expect(from, `the heading "${heading}"`).toBeGreaterThan(-1);
  const lines = RULES.slice(from).split('\n');
  const start = lines.findIndex((l) => l.startsWith('|'));
  const rows = lines.slice(start);
  const end = rows.findIndex((l) => !l.startsWith('|'));
  return tidy(end < 0 ? rows : rows.slice(0, end));
}
const tidy = (rows: string[]) => rows.map((r) => r.trim().split('|').slice(1, -1).map((c) => c.trim().replace(/^:?-+:?$/, '---')).join(' | '));

/** Without the marks for good and poor, which follow from the numbers: a changed number then shows as that alone. */
const unmarked = (row: string) => row.replace(/🟢\+|🔴-/gu, '');

describe('RULES.md and the game', () => {
  it('marks who is good and poor against each unit in the damage table', () => {
    expect(tableUnder('Damage table')).toEqual(tidy(TABLES['Damage table']().split('\n')));
  });

  it.each(Object.keys(TABLES))('agree on the table: %s', (heading) => {
    const code = tidy(TABLES[heading]().split('\n')).map(unmarked);
    const book = tableUnder(heading).map(unmarked);
    // the rows that differ, with both versions of each
    const rows = [...new Set([...book, ...code])].filter((r) => !book.includes(r) || !code.includes(r));
    expect(rows.map((r) => `${book.includes(r) ? 'RULES.md' : 'the code'}: ${r}`)).toEqual([]);
    expect(book).toEqual(code);
  });

  it.each([...FACTS, `It has ${CRAB_HP} health`])('agree that: %s', (fact) => {
    expect(RULES.includes(fact), `RULES.md no longer says "${fact}", which is what the code does`).toBe(true);
  });
});
