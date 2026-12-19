# Uncivil

A browser-based, turn-based tactics game in the spirit of the classic handheld
war games, set in the American Civil War. The first scenario is **First Bull Run
(July 21, 1861)**. Play either side against the computer, play two players on
one screen, or watch the computer play itself.

Leaders and units are historical. Dialog is dramatized, with a few lines taken from
period accounts. All art is drawn in code, so there are no image assets yet.

## Running it

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev        # opens a local dev server, usually http://localhost:5173
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run build:single` | Build one self-contained `dist-single/index.html` you can open or share |
| `npm run typecheck` | TypeScript check only |
| `npm run sim` | Play 200 computer-vs-computer battles and print win rates (`npm run sim -- 1000` for more, `npm run sim -- 1 -v` for one game with a log) |

> **OneDrive note:** `node_modules/` holds thousands of small files. If this
> folder syncs to OneDrive, consider excluding `node_modules` from sync
> (or keeping the repo outside OneDrive and pushing to GitHub instead).

## How to play

- Click one of your units to see where it can move (blue). Click a blue tile to move, then choose **Attack**, **Capture**, **Wait** or **Cancel**.
- Click an enemy unit to see how far it can move (red). It's a good way to see where you'll be exposed.
- **Right-click** or **Esc** goes back a step. **E** ends your turn. **Space** or a click advances dialog.

### Rules in brief

- **Strength** runs 1–10. Damage depends on unit type, attacker strength, and the defender's terrain (★ stars) multiplied by the defender's strength. Weakened units hit softer and benefit less from cover.
- **Return fire is simultaneous.** Defenders fire back with their strength *before* the hit, so frontal attacks are costly.
- **Artillery** fires at range 2–3 (2–4 from a hill), can't move and fire in the same turn, never takes return fire, and is helpless if enemy infantry or cavalry reach it.
- **Cavalry** is fast and deadly against guns, but weak against infantry in cover.
- **Infantry** is the only arm that can **capture** objectives. Each turn on the tile removes its strength from 20 capture points. Moving off resets the count.
- **Rout:** a side whose strength falls below its rout line (red mark on the strength bars) flees and loses.

### Bull Run victory conditions

- **Union** wins by capturing Henry House Hill or Manassas Junction, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding both objectives through turn 14, or by breaking the Union army (below 35%).
- Confederate reinforcements arrive on turns 2, 5 and 7; one Union brigade arrives on turn 4.

## Project layout

```
src/
  engine/        Pure TypeScript rules (no Phaser). Runs in the browser and in Node.
    types.ts       Core data types
    data.ts        Unit stats, damage table, terrain, global balance knobs
    rules.ts       Movement, combat, capture, turns, victory, scripted events
    actions.ts     One entry point to apply a unit action (UI, AI and sim share it)
    ai.ts          Computer opponent
  scenario/
    bullrun.ts     Map, order of battle, reinforcements, objectives, dialog
  scenes/          Phaser scenes: title screen and battle
  ui/              Procedural drawing, theme, buttons
scripts/
  simulate.ts    Headless AI-vs-AI balance testing
```

### Adding a scenario

Copy `src/scenario/bullrun.ts`. Maps are arrays of strings using this legend:
`.` fields, `=` road, `#` railroad, `f` woods, `h` hill, `~` river, `F` ford,
`B` bridge, `o` farmhouse, `t` village, `*` objective. Units get AI standing orders
(`attack`, `hold`, `defend`, optionally expiring on a turn). Dialog events fire
on game start, at the start of a turn, or after an action, when their condition
is true. Each event fires once.

## Balance notes

The main knobs are in `src/engine/data.ts` (`BASE_DAMAGE`, `DAMAGE_SCALE`,
`SIMULTANEOUS_FIRE`, terrain stars and move costs). Each scenario also sets its
`routThreshold`, `turnLimit`, reinforcement timing, and unit strengths.

With the current settings, 1,000 computer-vs-computer games of Bull Run come out
at roughly **45% Union / 55% Confederate**, averaging about 10 turns. Treat that
as a smoke test for big imbalances only. The AI is simple, and the numbers react
strongly to small changes in how the AI behaves.
