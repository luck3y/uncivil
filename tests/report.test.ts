// The table of test results on GitHub (scripts/test-report.ts).
import { describe, expect, it } from 'vitest';
import { change, fromPlaywright, report, timesOf, usual, type Results } from '../scripts/test-report';

const run = (ms: number, status = 'passed'): Results => ({
  success: status === 'passed',
  testResults: [{
    name: 'C:\\somewhere\\tests\\a.test.ts', status, message: '', startTime: 1000, endTime: 1000 + ms,
    assertionResults: [{ ancestorTitles: ['group'], title: 'one | two', status, duration: ms, failureMessages: status === 'failed' ? ['Error: <b>no</b>\n  at x'] : [] }],
  }],
});

describe('the test report', () => {
  it('points up for slower and down for faster, with the seconds', () => {
    expect(change(3, 1.5)).toBe('▲ +1.50 s');
    expect(change(1, 1.25)).toBe('▼ −0.25 s');
    expect(change(1, 1.02)).toBe('=');
    expect(change(1, undefined)).toBe('new');
  });

  it('compares with the middle one of the last five runs', () => {
    expect(usual('a', [{ a: 100 }, { a: 1 }, { a: 2 }, { a: 90 }, { a: 3 }, { a: 4 }])).toBe(3);
    expect(usual('a', [{ a: 1 }, { b: 5 }, { a: 2 }])).toBe(1.5);
    expect(usual('a', [{ b: 5 }])).toBeUndefined();
  });

  it('shows the change after the time, for the file, the test and all together', () => {
    const text = report(run(2500), [timesOf(run(1000))]);
    expect(text).toContain('| ✅ tests/a.test.ts | 1 | 0 | 0 | 2.50 s | ▲ +1.50 s |');
    expect(text).toContain('| ✅ group &gt; one &#124; two | 2.50 s | ▲ +1.50 s |');
    expect(text).toContain('| **2.50 s** | **▲ +1.50 s** |');
  });

  it('says so when there is nothing to compare with', () => {
    expect(report(run(1000), [])).toContain('No earlier times');
  });

  it('opens a file with a failed test and gives the first line of why', () => {
    const text = report(run(1000, 'failed'), []);
    expect(text).toContain('<details open>');
    expect(text).toContain('<code>Error: &lt;b&gt;no&lt;/b&gt;</code>');
    expect(text).toContain('❌ **0 passed, 1 failed');
  });

  it('counts a file that could not run as a failure', () => {
    const r = run(0, 'failed');
    r.testResults[0].assertionResults = [];
    r.testResults[0].message = 'Cannot find module';
    const text = report(r, []);
    expect(text).toContain('❌ **0 passed, 0 failed, 0 skipped**, and 1 file could not run');
    expect(text).toContain('Cannot find module');
  });
});

describe('the report of the tests of the screens', () => {
  const e = { message: '\u001b[31mError: "Continue" is on the screen\u001b[39m\n  more', stack: 'Error: no\n    at Game.press (C:\\x\\e2e\\game.ts:56:3)\n    at C:\\x\\e2e\\a.spec.ts:7:14' };
  const test = (title: string, status: string, ...results: { duration: number; error?: typeof e }[]) => ({ title, tests: [{ status, results }] });
  const made = fromPlaywright(
    { suites: [{ title: 'a.spec.ts', file: 'a.spec.ts', specs: [test('one', 'expected', { duration: 2000 }), test('two', 'unexpected', { duration: 900, error: e })], suites: [{ title: 'on a phone', file: 'a.spec.ts', specs: [test('three', 'flaky', { duration: 9000, error: e }, { duration: 1500 })] }] }] },
    () => "  await game.press('Continue');",
  );

  it('has the same table, with the group of a test and the time of its last try', () => {
    const text = report(made, []);
    expect(text).toContain('| ❌ e2e/a.spec.ts | 2 | 1 | 0 | 4.40 s |');
    expect(text).toContain('| ✅ one | 2.00 s |');
    expect(text).toContain('| ✅ on a phone &gt; three<br>⚠️ passed only the second time');
    expect(made.success).toBe(false);
  });

  it('says why a test failed and at which step', () => {
    expect(report(made, [])).toContain(`❌ two<br><code>Error: "Continue" is on the screen (a.spec.ts, line 7: await game.press('Continue');)</code>`);
  });

  it('counts a game that did not start as a failure', () => {
    const r = fromPlaywright({ suites: [], errors: [{ message: 'Error: no server' }] });
    expect(r.success).toBe(false);
    expect(report(r, [])).toContain('no server');
  });
});
