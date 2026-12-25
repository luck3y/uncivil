// Every picture in a battle's newspapers is there, is loaded by the game, and says whose it is.
import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PAPERS } from '../src/scenario/papers';

it('every newspaper picture has its file and its credit', () => {
  const credits = readFileSync('src/assets/papers/CREDITS.md', 'utf8');
  const loaded = readFileSync('src/ui/newspaper.ts', 'utf8');
  const files = Object.values(PAPERS).flatMap((p) => Object.values(p.pictures).map((x) => x.file));
  expect(files.length).toBeGreaterThan(100);
  const lacking = files.filter((f) => !existsSync(`src/assets/papers/${f}.jpg`) || !existsSync(`src/assets/papers/${f}.txt`) || !credits.includes(`\`${f}.jpg\``) || !loaded.includes(`papers/${f}.jpg`));
  expect(lacking).toEqual([]);
});
