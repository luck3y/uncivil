import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const lines = readFileSync('CHANGES.md', 'utf8').split(/\r?\n/);
const versions = lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3));
const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
const number = (v: string) => v.split('.').reduce((n, part) => n * 1000 + Number(part), 0);

it('CHANGES.md goes by version, the latest first, and none is newer than the game', () => {
  expect(versions.filter((v) => !/^\d+\.\d+\.\d+$/.test(v))).toEqual([]);
  expect(versions).toEqual([...new Set(versions)].sort((a, b) => number(b) - number(a)));
  expect(number(versions[0])).toBeLessThanOrEqual(number(version));
});

it('every version in CHANGES.md has a change under it', () => {
  const empty = versions.filter((v) => !lines.slice(lines.indexOf(`## ${v}`) + 1).find((l) => l !== '')?.startsWith('- '));
  expect(empty).toEqual([]);
});
