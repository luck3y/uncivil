# Testing

## The rules

- **Every feature and every fix comes with its tests**, new or updated, in the same commit. A fix gets a test that fails without it.
- A test changes only when the behavior was meant to change, and the commit says so. If something could not be tested, say that too.
- **No flaky tests, and no retries.** One that fails now and then is mended at its cause. A test waits for something to be true in the game, never for a length of time.
- Files in `tests/old` are never made anew: they prove that old saves and replays still work.

## What runs where

| | On the developer's computer | On GitHub |
| --- | --- | --- |
| Types and lint (`npm run typecheck`, `npm run lint`) | Before every push | Every push and pull request |
| Unit tests (`npm test`) | Before every push | Every push and pull request, and every night. The site is only published if they pass |
| Screen smoke tests (`npm run test:smoke`) | Only one that failed on GitHub, by itself | **Off for now** (December 2026). Otherwise every push and pull request, and the site is only published if they pass |
| Nightly Screen Tests (`npm run test:screens`): all of them | Only one that is new, changed or failed, by itself | Every night, or by hand: Actions, Nightly Screen Tests, Run workflow |
| Nightly balance (`npm run balance`): 200 games of every battle in a campaign on offer (the Army of the Potomac's for now; `npm run balance -- 200 all` for every battle) | Only when luck3y asks for a balance check; a push does not wait for it | Every night, or by hand: Actions, Nightly balance, Run workflow. Red when the Union wins fewer than 30% or more than 70% of a battle's games |

The browser tests are slow, about 20 seconds each, so they are left to GitHub. The **smoke tests** are the few that tell whether the game can be played at all: every screen opens, the first visit, orders and undo, saving and resuming, a campaign battle, and a battle on a phone. They are marked `{ tag: '@smoke' }`. Keep them few: a new test belongs to the nightly set unless the game would be unplayable with it broken. What only the nightly set covers can be live for a day before it is noticed, so run a new or changed one here once. To run one:

```
npm run build
npx playwright test --workers=1 -g "part of its name"
```

The first time, `npx playwright install --only-shell chromium` as well. Pictures of what was on the screen are attached to the failed run on GitHub, and in `e2e-results` here. To hunt for one that fails now and then, put `SLOW=4` in front for a browser four times as slow, or add `--repeat-each=5`.

**Keep the load light**: the computer is also used for playing the game. Run one kind of test at a time, never both at once, with few workers (`npx vitest run --maxWorkers=2`), and say so before anything heavier, such as repeated browser tests or `npm run sim` with many battles.

While the smoke tests are off, only the nightly run plays the game in a browser, so a broken screen can be live until then. The line that turns them back on is in `deploy.yml`.

With them on, in an emergency the site can be published without the smoke tests: Actions, Test and deploy, Run workflow, and tick the box.

The workflows are in `.github/workflows`: `deploy.yml` (unit tests, smoke tests, build and publishing), `tests.yml` (the unit tests, also nightly), `screens.yml` (the smoke tests, or all of the browser tests for `nightly-screens.yml`), `nightly-balance.yml`, `security.yml`. Each run's summary page on GitHub has a table of every test, with how much slower (▲) or faster (▼) it was than in the last few runs (`scripts/test-report.ts`).

## Unit tests

In `tests/`, with [Vitest](https://vitest.dev), without a browser.

- `rules.test.ts`: moving, fighting, capturing, winning, engineers, ambulances and undo, on small maps made for each test (`field.ts`).
- `rulebook.test.ts`: the tables and numbers of RULES.md are those of the code (`rulebook.ts` makes them from it).
- `readme.test.ts`: the README lists the battles as the campaigns have them.
- `progress.test.ts`: campaigns, medals, profiles and save files.
- `scenarios.test.ts`: every battle starts each unit on ground it can stand on, on a tile of its own, under every mix of rules.
- `battles-1` to `battles-6`: the computer fights every battle against itself, with the usual rules, with every rule, and as annihilation. Each order is checked, and then the replay of the battle, and the battle taken up from a save made in the middle, must end the same way (`playOut.ts`).
- `colors.test.ts`: whether each color filter for colorblind players sets the game's colors further apart for those it is for.
- `flow.test.ts`: the text around a picture leaves it room and loses no word.
- `places.test.ts`: every place in the Gallery is on the maps it says, with a picture, and no name on a finished campaign's maps is left out.
- `newspapers.test.ts`: every front page is on the Newspapers screen, with the right picture for what really happened.
- `labels.test.ts`: the player's own colors for the labels on units.
- `controls.test.ts`: the keys that the player sets.
- `tunes.test.ts`: every bar of every tune is full, and which tune opens where.
- `crabDream.test.ts`: the crab on the main menu comes nearer all the time, and stays on the picture.
- `bubble.test.ts`: where a speaker's portrait stands on the map.
- `report.test.ts`: the table of test results on GitHub.
- `holdOut.test.ts`: who wins when the turns run out, and how many are left.
- `people.test.ts`: whom a commander's name in the side panel means, for its link to the Gallery.
- `realBattle.test.ts`: the real battle's strength lost and sources in the battle summary.
- `old.test.ts`: a save and a replay from an older version still work. When a format changes, add a new file to `tests/old`, and leave the old ones as they are.

## Browser tests

In `e2e/`, with [Playwright](https://playwright.dev): the built game, played with the mouse in a browser that nobody sees. They open every screen at desktop and phone size, and play an order and its undo, a save taken up again, a battle to its end and its replay, the tutorial, a campaign battle, a battle on a phone and one with a gamepad. `e2e/game.ts` has the helpers: they find things by the words on the screen, and wait for them.

## Lint

`npm run lint` looks for mistakes in the code without running it, most of all a forgotten `await` ([oxlint](https://oxc.rs), set up in `.oxlintrc.json`).
