// How often the Union wins each battle when the computer plays both sides, many battles at a time, with a report on the way.
//   npm run balance                       -> 200 games of every battle in a campaign on offer (src/scenario/openPlans.ts)
//   npm run balance -- 200 all            -> of every battle in the game
//   npm run balance -- 60 shiloh,corinth  -> 60 games of these, by the start of their ids
//   --jobs=3      processes at a time, at low priority
//   --every=120   seconds between two reports of how far it has got
//   --seed=5000   other luck than the usual (1000)
//   --check       fail if a battle is not fair, for GitHub (.github/workflows/nightly-balance.yml), with a table for the run's page

import { fork } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { constants, setPriority } from 'node:os';
import { fileURLToPath } from 'node:url';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { createGame, endTurn, fireEvents, STANDARD_RULES } from '../src/engine/rules';
import { withClimate } from '../src/scenario/climate';
import { battlesIn } from '../src/scenario/campaigns';
import { BATTLES } from '../src/scenario/index';
import { OFFERED } from '../src/scenario/openPlans';
import { ruledVersion } from '../src/scenario/ruleBalance';

const CHUNK = 20;
/** Fair is a battle that the Union wins this often, in percent. */
const FAIR = [30, 70];
/** Meant to be easy for the Union: the first battle of its campaign, with rain that keeps the fort from burning (luck3y). */
const EASY = ['fort-sumter-1861'];
const fair = (pct: number, battle: string) => pct >= FAIR[0] && (pct <= FAIR[1] || EASY.includes(battle));
interface Job { battle: string; from: number; games: number }
interface Done { battle: string; games: number; union: number }

function play({ battle, from, games }: Job): Done {
  const b = withClimate(ruledVersion({ ...BATTLES.find((x) => x.id === battle)!, advanced: [...STANDARD_RULES] }));
  let union = 0;
  for (let g = 0; g < games; g++) {
    const s = createGame(b, from + g);
    fireEvents(s, 'start');
    for (let n = 0; !s.result && n < 5000; n++) {
      const a = nextAIAction(s);
      if (a) performAction(s, a);
      else endTurn(s);
    }
    if (s.result?.winner === 'union') union++;
  }
  return { battle, games, union };
}

function lead() {
  const args = process.argv.slice(2);
  const plain = args.filter((a) => !a.startsWith('--'));
  const option = (name: string, or: number) => Number(args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? or);
  const games = Number(plain[0] ?? 200);
  const names = (plain[1] ?? OFFERED.only?.flatMap((p) => battlesIn(p).map((b) => b.id)).join(',') ?? 'all').replace(/^all$/, '').split(',');
  const wrong = names.find((n) => !BATTLES.some((b) => b.id.startsWith(n)));
  if (wrong !== undefined) throw new Error(`No battle called ${wrong}. Try: ${BATTLES.map((b) => b.id).join(', ')}`);
  const list = BATTLES.filter((b) => names.some((n) => b.id.startsWith(n)));
  const seed = option('seed', 1000);
  const jobs: Job[] = list.flatMap((b) => Array.from({ length: Math.ceil(games / CHUNK) }, (_, i) => ({ battle: b.id, from: seed + i * CHUNK, games: Math.min(CHUNK, games - i * CHUNK) })));
  const total = list.length * games;
  const so = new Map(list.map((b) => [b.id, { games: 0, union: 0 }]));
  const start = Date.now();
  let [done, battles, next, failed] = [0, 0, 0, false];

  const report = () => {
    const minutes = done ? Math.ceil(((Date.now() - start) * (total - done)) / done / 60000) : null;
    console.log(`-- ${battles} of ${list.length} battles done, ${total - done} games left${minutes === null ? '' : `, about ${minutes} min to go`}`);
  };
  const timer = setInterval(report, option('every', 120) * 1000);
  const workers = Array.from({ length: Math.min(option('jobs', 3), jobs.length) }, () => fork(fileURLToPath(import.meta.url), ['--worker']));
  let busy = workers.length;
  for (const w of workers) {
    const give = () => (next < jobs.length ? w.send(jobs[next++]) : w.disconnect());
    w.on('message', (m: Done) => {
      const at = so.get(m.battle)!;
      at.games += m.games;
      at.union += m.union;
      done += m.games;
      if (at.games === games) {
        battles++;
        const pct = (100 * at.union) / games;
        console.log(`${m.battle} ${pct.toFixed(1)}${fair(pct, m.battle) ? '' : '  <- not fair'}`);
      }
      give();
    });
    w.on('exit', (code) => {
      if (code) {
        failed = true;
        console.log(`-- a process stopped with code ${code}; its games are missing`);
      }
      if (--busy) return;
      clearInterval(timer);
      report();
      if (args.includes('--check')) {
        const rows = list.map((b) => ({ id: b.id, name: b.title, pct: (100 * so.get(b.id)!.union) / Math.max(1, so.get(b.id)!.games) }));
        const off = rows.filter((r) => !fair(r.pct, r.id));
        console.log(off.length ? `-- not fair: ${off.map((r) => `${r.name} ${r.pct.toFixed(1)}`).join(', ')}` : '-- every battle is fair');
        // a note on the run as well, which can be read without signing in, unlike the log and the table
        if (process.env.GITHUB_ACTIONS && off.length) console.log(`::error title=Not fair::${off.map((r) => `${r.name}: the Union wins ${r.pct.toFixed(1)}%25`).join('%0A')}`);
        if (process.env.GITHUB_ACTIONS && failed) console.log('::error title=Games are missing::A process stopped before its games were done.');
        if (process.env.GITHUB_STEP_SUMMARY) {
          const head = `${off.length ? `❌ ${off.length} of ${rows.length} battles are not fair` : `✅ All ${rows.length} battles are fair`}: the Union should win ${FAIR[0]} to ${FAIR[1]}% of ${games} games, the computer against itself on Normal with the standard rules.`;
          appendFileSync(process.env.GITHUB_STEP_SUMMARY, `# Balance\n\n${head}\n\n| | Battle | Union wins |\n|---|---|---:|\n${rows.map((r) => `| ${fair(r.pct, r.id) ? '✅' : '❌'} | ${r.name} | ${r.pct.toFixed(1)}% |`).join('\n')}\n`);
        }
        if (off.length) process.exitCode = 1;
      }
      if (failed) process.exitCode = 1;
    });
    give();
  }
}

if (process.argv.includes('--worker')) {
  setPriority(constants.priority.PRIORITY_LOW);
  process.on('message', (j: Job) => process.send!(play(j)));
} else lead();
