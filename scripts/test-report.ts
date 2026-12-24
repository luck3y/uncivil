// Writes the table of test results on a GitHub run's summary page (.github/workflows/tests.yml), with how much longer or
// shorter each file and test took than usual.
//
//   npx vitest run --reporter=json --outputFile.json=test-results.json
//   npx tsx scripts/test-report.ts test-results.json test-times.json > report.md
//
// The second file holds the times of the last few runs. This run is added to it when every test has passed.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** The part of Vitest's JSON results used here. Times are in milliseconds. */
export interface Results {
  success: boolean;
  testResults: {
    name: string;
    status: string;
    message: string;
    startTime: number;
    endTime: number;
    assertionResults: { ancestorTitles: string[]; title: string; status: string; duration?: number | null; failureMessages?: string[] | null }[];
  }[];
}

/** The times of one run, in seconds, by file and by "file > test". */
export type Times = Record<string, number>;

/** Runs to compare with. The middle one of a few is steadier than the last one alone: GitHub's machines are not all equally fast. */
const RUNS = 5;
/** Seconds. A smaller change is no change. */
const SAME = 0.05;

const fileOf = (name: string) => name.replace(/\\/g, '/').replace(/^.*\/(?=tests\/)/, '');
const titleOf = (t: { ancestorTitles: string[]; title: string }) => [...t.ancestorTitles, t.title].join(' > ');
const seconds = (n: number) => `${n.toFixed(2)} s`;
const text = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\|/g, '&#124;').replace(/\s+/g, ' ');

export function timesOf(results: Results): Times {
  const times: Times = {};
  for (const f of results.testResults) {
    times[fileOf(f.name)] = (f.endTime - f.startTime) / 1000;
    for (const t of f.assertionResults) times[`${fileOf(f.name)} > ${titleOf(t)}`] = (t.duration ?? 0) / 1000;
  }
  return times;
}

/** The middle time of the earlier runs that had it. */
export function usual(key: string, before: Times[]): number | undefined {
  const all = before.slice(-RUNS).map((r) => r[key]).filter((n) => n !== undefined).sort((a, b) => a - b);
  if (!all.length) return undefined;
  const mid = all.length >> 1;
  return all.length % 2 ? all[mid] : (all[mid - 1] + all[mid]) / 2;
}

/** An arrow and the difference in seconds: up is slower, down is faster. */
export function change(now: number, was: number | undefined): string {
  if (was === undefined) return 'new';
  const d = now - was;
  if (Math.abs(d) < SAME) return '=';
  return d > 0 ? `▲ +${seconds(d)}` : `▼ −${seconds(-d)}`;
}

export function report(results: Results, before: Times[]): string {
  const times = timesOf(results);
  const row = (key: string) => `${seconds(times[key])} | ${change(times[key], usual(key, before))}`;
  const files = [...results.testResults].sort((a, b) => fileOf(a.name).localeCompare(fileOf(b.name)));
  const count = (tests: { status: string }[], status: string) => tests.filter((t) => t.status === status).length;
  const all = files.flatMap((f) => f.assertionResults);
  const broken = files.filter((f) => f.status === 'failed' && !f.assertionResults.some((t) => t.status === 'failed'));
  const failed = count(all, 'failed');
  const passed = count(all, 'passed');
  const total = files.reduce((n, f) => n + times[fileOf(f.name)], 0);
  // only the files that have been timed before, or a new one would look like a slower run
  const known = files.map((f) => fileOf(f.name)).filter((f) => usual(f, before) !== undefined);
  const sum = (of: (f: string) => number) => known.reduce((n, f) => n + of(f), 0);
  const trend = change(sum((f) => times[f]), known.length ? sum((f) => usual(f, before)!) : undefined);

  const out = ['# Test results', ''];
  out.push(`${failed || broken.length ? '❌' : '✅'} **${passed} passed, ${failed} failed, ${all.length - passed - failed} skipped**`
    + (broken.length ? `, and ${broken.length} ${broken.length === 1 ? 'file' : 'files'} could not run` : ''), '');
  out.push(before.length
    ? `Change: ▲ slower or ▼ faster than ${before.length === 1 ? 'the run before' : `usual, the middle one of the last ${Math.min(before.length, RUNS)} runs`}. = is less than ${SAME} s either way.`
    : 'No earlier times to compare with yet: the next run will show the change.', '');
  out.push('| File | Passed | Failed | Skipped | Time | Change |', '|:--|--:|--:|--:|--:|:--|');
  for (const f of files) {
    const p = count(f.assertionResults, 'passed'), x = count(f.assertionResults, 'failed');
    out.push(`| ${f.status === 'failed' ? '❌' : '✅'} ${text(fileOf(f.name))} | ${p} | ${x} | ${f.assertionResults.length - p - x} | ${row(fileOf(f.name))} |`);
  }
  out.push(`| **All files, added up** | **${passed}** | **${failed}** | **${all.length - passed - failed}** | **${seconds(total)}** | ${trend === 'new' ? trend : `**${trend}**`} |`, '');

  for (const f of files) {
    const bad = f.status === 'failed';
    out.push(`<details${bad ? ' open' : ''}><summary>${bad ? '❌' : '✅'} ${text(fileOf(f.name))}</summary>`, '');
    if (broken.includes(f)) out.push(`<pre>${text(f.message).slice(0, 2000)}</pre>`, '');
    if (f.assertionResults.length) out.push('| Test | Time | Change |', '|:--|--:|:--|');
    for (const t of f.assertionResults) {
      const mark = t.status === 'passed' ? '✅' : t.status === 'failed' ? '❌' : '⏭️ skipped:';
      const why = t.status === 'failed' ? `<br><code>${text((t.failureMessages ?? []).join(' ').split('\n')[0]).slice(0, 500)}</code>` : '';
      out.push(`| ${mark} ${text(titleOf(t))}${why} | ${row(`${fileOf(f.name)} > ${titleOf(t)}`)} |`);
    }
    out.push('', '</details>', '');
  }
  return out.join('\n');
}

/** The earlier times, or none if the file is missing or can't be read. */
function read(path: string): Times[] {
  try {
    const runs: unknown = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : [];
    return Array.isArray(runs) ? runs : [];
  } catch {
    return [];
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [resultsPath, timesPath] = process.argv.slice(2);
  const results: Results = JSON.parse(readFileSync(resultsPath, 'utf8'));
  const before = read(timesPath);
  console.log(report(results, before));
  if (results.success) writeFileSync(timesPath, JSON.stringify([...before, timesOf(results)].slice(-RUNS)));
}
