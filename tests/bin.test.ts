// The scripts in bin/ that start the game: one of each kind for each system, with the line endings it needs.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const read = (f: string) => readFileSync(`bin/${f}`, 'utf8');

it('has a script to play here and one for a phone, for Windows, Mac and Linux', () => {
  expect(readdirSync('bin').sort()).toEqual(['README.md', 'launch.mjs', 'phone.cmd', 'phone.command', 'phone.sh', 'play.cmd', 'play.command', 'play.sh']);
  for (const kind of ['cmd', 'sh']) {
    expect(read(`play.${kind}`)).toMatch(/launch\.mjs"/);
    expect(read(`play.${kind}`)).not.toContain('--phone');
    expect(read(`phone.${kind}`)).toMatch(/launch\.mjs" --phone/);
  }
  for (const name of ['play', 'phone']) expect(read(`${name}.command`)).toContain(`/${name}.sh"`);
});

it('gives the scripts for Mac and Linux plain line ends, or they would not run', () => {
  for (const f of readdirSync('bin').filter((n) => /\.(sh|command)$/.test(n))) {
    expect(read(f), f).toMatch(/^#!\/bin\/sh\n/);
    expect(read(f), f).not.toContain('\r');
  }
});

it('says what is wrong with a port that is none, and starts nothing', () => {
  const run = spawnSync(process.execPath, ['bin/launch.mjs', '--port', 'x'], { encoding: 'utf8' });
  expect(run.status).toBe(1);
  expect(run.stderr).toContain('--port needs a number');
});
