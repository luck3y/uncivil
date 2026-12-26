import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import {
  DIALOG_SECONDS,
  DIFFICULTIES,
  difficultyName,
  getAdvanced,
  getAnnihilation,
  getAutoDialog,
  getDialogSeconds,
  getDialogVoice,
  voiceChoices,
  getDifficulty,
  getHistorical,
  getSkipDialog,
  getSkipNotes,
  getBalanceTest,
  getScreenShake,
  getSideLetters,
  getTurnSpeed,
  getTimeFormat,
  setScreenShake,
  setSideLetters,
  setTurnSpeed,
  setTimeFormat,
  type TurnSpeed,
  type TimeFormat,
  setBalanceTest,
  getCrabby,
  canDespawn,
  despawnCrab,
  getTypeDialog,
  getTerrainStyle,
  getUnitStyle,
  getVolume,
  setAutoDialog,
  setDialogSeconds,
  setDialogVoice,
  setDifficulty,
  setHistorical,
  setRule,
  setAnnihilation,
  setSkipDialog,
  setSkipNotes,
  setTypeDialog,
  setPhoneLayout,
  setVolume,
  type Difficulty,
  type VolumeKind,
} from './settings';
import { addColorChoice } from './colorChoice';
import { openLabelBox, type LabelKinds } from './labelBox';
import { labelKinds } from './labelKinds';
import { ADVANCED_RULES, CAMPAIGN_RULES, LOOSE_RULES, type AdvancedRule } from '../engine/rules';
import { STYLE_NAMES } from './armySets';
import { openArmyStyle } from './armyStyle';
import { openTerrainStyle } from './terrainStyle';
import { TERRAIN_NAMES } from './terrainStyles';
import { VERSION_LABEL } from './bugReport';
import { makeHelp } from './help';
import { appleTouch, hasTouch, inWords } from './touch';
import { wanted as phoneLayout } from './phoneSize';
import { PHONE_H } from './phoneMenu';
import { GAME_H, GAME_W, lettering, INK, PAPER, PAPER_DARK } from './theme';
import { dialogPanel, drawPlate, icon, LOOKS, makeButton, makeSlider, plaque } from './widgets';
import { ACTIONS } from './actions';
import { onAction } from './controls';
import { openControlsBox } from './controlsBox';

export const BTN_W = 118;
const BTN_H = 28;
const SMALL: { w: number; h: number; font: number; depth?: number } = { w: BTN_W, h: BTN_H, font: 14 };
/** The Options button of a menu's screen on a desktop: as large as its Main menu button, over the right end of the page, and under a page that opens over the screen. */
export const MENU_OPTIONS = { x: GAME_W - 192, y: 18, w: 160, h: 44, font: 17, depth: 1 };
/** Above the dialog box (100), so the controls work while someone is talking. */
const DEPTH = 110;

/** A small button, optionally bound to an action with a key. Returns a redraw function. */
export function addToggle(scene: Phaser.Scene, x: number, y: number, hotkey: string | null, text: () => string, toggle: () => void, { w, h, font, depth = DEPTH } = SMALL): () => void {
  const g = scene.add.graphics().setDepth(depth);
  const label = scene.add
    .text(x + w / 2, y + h / 2, '', { ...lettering(font, 'bold'), color: INK })
    .setOrigin(0.5)
    .setDepth(depth + 1);
  const draw = (hover = false) => {
    const { fill, lip, over } = LOOKS.cream;
    drawPlate(g.clear(), x, y, w, h, { fill: hover ? over : fill, lip });
    label.setText(text());
  };
  draw();
  const zone = scene.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true }).setDepth(depth + 2);
  zone.on('pointerover', () => draw(true));
  zone.on('pointerout', () => draw(false));
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    music.unlock();
    toggle();
    draw(true);
  });
  if (hotkey) {
    onAction(scene, hotkey, () => {
      toggle();
      draw();
    });
  }
  return draw;
}

/**
 * The "Options" button, with its right edge at x + BTN_W, plus a caption that briefly names each tune as it
 * starts. Music and sounds are turned on and off in the options, or with their keys.
 * `sampleSpeech` lets the player hear a new speech volume. In a battle, `battle` gives the advanced rules it
 * started with (the options show those, locked) and redraws it when the look changes; `fixed` locks the rules the
 * same way elsewhere, for a campaign under way. Returns whether the options
 * panel is open, with `toggle` to open or close it from a button of the scene's own; `button: false` leaves out
 * the small Options button for such a scene.
 * Cleans up its listener when the scene shuts down.
 */
export function addAudioControls(
  scene: Phaser.Scene,
  x: number,
  y: number,
  captionX: number,
  captionY: number,
  sampleSpeech: () => void,
  battle?: BattleHooks,
  opts: { button?: boolean; size?: typeof SMALL; fixed?: FixedRules } = {},
): (() => boolean) & { toggle(right: number, top: number): void } {
  let options: ReturnType<typeof openOptions> | null = null;
  const closeOptions = () => {
    options?.layer.destroy();
    options = null;
  };
  /** Open the panel with its right edge at `right` and its top at `top`, or close it. */
  const toggle = (right: number, top: number) => {
    if (options) return closeOptions();
    options = phoneLayout()
      ? openPhoneOptions(scene, sampleSpeech, closeOptions, battle, battle ?? opts.fixed, phonePage)
      : openOptions(scene, right, top, sampleSpeech, battle, battle ?? opts.fixed, closeOptions);
  };
  if (opts.button !== false) addToggle(scene, x, y, null, () => 'Options', () => toggle(x + (opts.size ?? SMALL).w, y + (opts.size ?? SMALL).h + 22), opts.size);
  onAction(scene, 'music', () => music.toggle()); // the options redraw when the music changes
  onAction(scene, 'sounds', () => {
    sfx.toggle();
    options?.refresh();
  });
  // a click anywhere else closes the panel
  scene.input.on('pointerdown', closeOptions);
  // Browsers only allow audio after a user gesture.
  scene.input.on('pointerdown', () => music.unlock());
  scene.input.keyboard?.on('keydown', () => music.unlock());

  const caption = scene.add
    .text(captionX, captionY, '', { ...lettering(14), color: '#fff8e0' })
    .setOrigin(captionX > GAME_W / 2 ? 1 : 0, 0) // on the right it ends there, beside the Options button
    .setStroke('#101c44', 4)
    .setDepth(95)
    .setVisible(!phoneLayout()) // there is no room to spare on a phone
    .setAlpha(0);
  const show = (title: string | null) => {
    options?.refresh();
    if (!title) return;
    caption.setText(`♪ ${title}`).setAlpha(0);
    scene.tweens.killTweensOf(caption);
    scene.tweens.add({ targets: caption, alpha: 1, duration: 600, yoyo: true, hold: 3200 });
  };
  const off = music.onChange(show);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  return Object.assign(() => options !== null, { toggle });
}

const REPO_URL = 'https://github.com/luck3y/uncivil';

const TURN_CHOICES: [TurnSpeed, string][] = [['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']];

const TIME_CHOICES: [TimeFormat, string][] = [['24', '24H'], ['12', '12H']];

/** Whether dialog is typed out, and what that is called. */
const DIALOG_STYLES: [boolean, string][] = [[true, 'Typewriter'], [false, 'Instant']];

/** An iPhone mutes a page's spoken voice with its ringer, and nothing else of the game's: said where Speech is chosen, or it looks broken. */
const RINGER = 'On an iPhone or iPad, Speech is heard only with the ringer on. With Silent Mode on, or the switch on its side set to silent, the phone mutes it. Music, sounds and mumbling play either way.';
let toldRinger = false;

/** What each option does, shown when the pointer is over its (i) icon. */
const LETTERS = 'Label units with Union(U) or Confederate(C)';
const HELP: Record<string, string> = {
  Music: 'Tick to play music (or press {music}), and slide to set how loud it plays.',
  Sounds: 'Tick to hear gunfire, cannon and other battle sounds (or press {sounds}), and slide to set how loud they are.',
  Speech: 'How loud the spoken dialog and shouted orders are.',
  'Dialog voices': 'Mumbling: each character speaks a made-up language. Speech: the browser reads the real line aloud. Off: the lines are only shown. Press {voices} in a battle to switch.' + (appleTouch ? ` ${RINGER}` : ''),
  'Army style': 'How the units of both armies look: the original figures, eleven other sets from realistic to comical, or wargame counters with NATO-style symbols. Click to see every unit in each of them.',
  'Terrain style': 'How the ground looks: the original, or one of fourteen others, most of them made to go with an army style. Click to see a small map in each of them.',
  'Auto dialog': 'Dialog moves on by itself, without a click. A bar under the dialog box shows when the next line comes.',
  'Dialog speed': 'How long each line of dialog stays up when Auto dialog is on: 3 to 7 seconds.',
  'Dialog style': 'Typewriter: each line appears one letter at a time, and a click shows the rest of it. Instant: the whole line appears at once.',
  'Skip dialog': 'Leaves out the conversations between commanders. Orders, turn banners and the battle log still appear.',
  'Historical mode': 'Click one of your units to see a gold line to where it really went next, with a note on what it was doing.',
  'Skip historical notes': 'In historical mode, keeps the gold lines but leaves out the notes that explain them.',
  'Phone layout': 'Shows the menus and battles in the way made for phones: large buttons, a map that fills the screen, to drag and pinch, and details that slide up from the bottom. Off shows everything as on a computer.',
  'Color filter': 'For colorblind players: changes the colors of the whole game so that they are easier to tell apart, the two sides above all. Try them out with the list open. If a filter is too much, lower its strength. Videos of replays are made without it.',
  Controls: 'Your own keys for everything that has one.',
  [LETTERS]: 'Puts a letter on every unit, flagpole and badge: U for the Union, C for the Confederacy. It helps if you find the two sides hard to tell apart.',
  'Label colors': 'Your own colors for the labels that tell units apart: the badge of the side, and the flags of the corps, for your units and for the enemy.',
  Difficulty: 'How hard the units hit. Easy: the computer\'s do 5% less damage and yours 2% more. Normal: all do the same. Hard: the computer\'s do 3% more. On Normal and Hard the computer also has its units attack together, and thinks of what you could do next. It counts from the next hit, and not in the tutorial, with two players or when the computer plays itself.',
  'Computer turns': 'How fast the computer\'s units move and fight. Fast: three times as fast. Instant: at once and without a sound; the battle log tells what they did. What is said still waits for you, and the tutorial and replays are not changed.',
  'Time format': 'How times of day are shown, everywhere in the game. 24H: 17:30. 12H: 5:30 PM.',
  'Screen shake': 'Cannon fire, explosions and giant crabs shake the screen. Turn it off if that bothers you.',
  Computer: 'How well the computer plays against you.',
  'Despawn crab': 'Sends one giant crab back into the ground each time it is pressed, the newest first, or calls off one that is on its way. A crab on the field goes on the crabs\' own turn, at the end of the side\'s turn, instead of acting. Once the last is gone the battle goes on where it stopped, though it still does not count.',
  'End battle': 'Gives this battle up, without a result, and goes back to where you chose it: the campaign, or the list of battles.',
  'Giant enemy crab': 'For fun. A giant enemy crab bursts out of the ground somewhere on the map, hostile to everyone. Until it is dead the two armies cannot fight each other and must fight it, objectives cannot be taken, and the turn limit waits; then the battle goes on where it stopped. A battle the crab came up in does not count: no medal or campaign credit for a win, and no harm done by a defeat. Press it in a battle and the crab comes at once, cutting off any dialog, even while the computer moves. Press again for more, up to three at once; when one dies, another can be called. On the title screen it just says hello.',
  'Balance test': 'For testing how even a battle is. Battles run with no dialog, music or screen shake, the computer moves as fast as it can, and each battle starts again as soon as it ends. A count of the results shows at the top left. Not for campaigns or the tutorial. Takes effect in the next battle, and lasts until the page is closed.',
  'Advanced rules': 'Optional extra rules, Annihilation, and rules for campaigns only. Choose which ones a new battle or campaign uses. A battle or campaign keeps the ones it began with.',
};

/** A tick box centred on (cx, cy), in `layer`. Clicking it calls `toggle`, unless it is locked (greyed out). `reach` is how much of what lies from the box to its right counts as the box. */
function tickBox(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, cx: number, cy: number, get: () => boolean, toggle: () => void, locked = false, reach = { w: 28, h: 28 }) {
  const plain = scene.add.graphics();
  const box = icon(scene, 'box', cx, cy);
  const ticked = icon(scene, 'ticked', cx, cy);
  const parts = [plain, ...(box && ticked ? [box, ticked] : [])];
  const draw = () => {
    const on = get();
    ticked?.setVisible(on);
    plain.clear();
    if (box) return;
    plain.fillStyle(PAPER, 1).fillRect(cx - 9, cy - 9, 18, 18).lineStyle(1.5, 0x101c44, 1).strokeRect(cx - 9, cy - 9, 18, 18);
    if (on) plain.fillStyle(0x2f6fe0, 1).fillRect(cx - 5, cy - 5, 10, 10);
  };
  draw();
  layer.add(parts);
  if (locked) {
    parts.forEach((p) => p.setAlpha(0.45));
    return { draw };
  }
  const zone = scene.add.zone(cx + (reach.w - Math.min(reach.w, 44)) / 2, cy, reach.w, reach.h).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    sfx.play((s, t) => s.beep(t));
    toggle();
    draw();
  });
  layer.add(zone);
  return { draw };
}

const ANNIHILATION_HELP =
  "Win only by destroying every enemy unit: no objectives, turn limit or routs. Once the battle's usual turn limit has passed, computer units stop guarding places and come after you.";

/** The rows of the advanced rules list: each rule, then Annihilation. `fixed` gives the values that can't change. */
interface RuleRow {
  name: string;
  help: string;
  on: () => boolean;
  set: (v: boolean) => void;
  /** Can be changed even when the others are locked. */
  loose?: boolean;
}

/** The rules in the list, then under a heading those for campaigns only. */
function ruleSections(fixed?: FixedRules): { rows: RuleRow[]; campaign: RuleRow[] } {
  const row = (rule: (typeof ADVANCED_RULES)[number]): RuleRow => ({
    name: rule.name,
    help: rule.help,
    on: () => (fixed && !LOOSE_RULES.includes(rule.id) ? fixed.rules() : getAdvanced()).includes(rule.id),
    loose: LOOSE_RULES.includes(rule.id) || !!fixed?.open?.rules.includes(rule.id),
    set: (v: boolean) => (fixed?.open?.rules.includes(rule.id) ? fixed.open.set(rule.id, v) : setRule(rule.id, v)),
  });
  return {
    rows: [
      ...ADVANCED_RULES.filter((r) => !CAMPAIGN_RULES.includes(r.id)).map(row),
      { name: 'Annihilation', help: ANNIHILATION_HELP, on: () => (fixed ? fixed.annihilation() : getAnnihilation()), set: setAnnihilation },
    ],
    campaign: ADVANCED_RULES.filter((r) => CAMPAIGN_RULES.includes(r.id)).map(row),
  };
}

/** Last in the list, though not a rule: for testing the game rather than playing it. It is never locked, for it counts from the next battle. */
const balanceRow = (): RuleRow => ({ name: 'Balance test', help: HELP['Balance test'], on: getBalanceTest, set: setBalanceTest, loose: true });

/** Every rule in the list, for the summary in the options. */
const ruleRows = (fixed?: FixedRules): RuleRow[] => {
  const { rows, campaign } = ruleSections(fixed);
  return [...rows, ...campaign];
};

/**
 * The list of advanced rules, each with a tick box and an (i), with its top right corner at (right, y). A battle or a
 * campaign keeps the rules it began with, so with `fixed` the list only shows them, locked. `changed` is called
 * after a rule is ticked.
 */
function openRules(scene: Phaser.Scene, right: number, y: number, changed: () => void, fixed?: FixedRules) {
  const locked = !!fixed;
  const { rows, campaign } = ruleSections(fixed);
  const w = 300;
  const headH = 34;
  // the groups after the first have a line and a heading above them
  const groups = [{ head: '', list: rows }, { head: 'Campaign only', list: campaign }, { head: 'Testing', list: [balanceRow()] }].filter((g) => g.list.length);
  const count = groups.reduce((n, g) => n + g.list.length, 0);
  const rest = 64 + (groups.length - 1) * headH + (locked ? 40 : 0);
  // closer together when there are too many for the screen
  const rowH = Math.min(40, Math.floor((GAME_H - 6 - y - rest) / count));
  const h = rest + count * rowH;
  const { layer, x } = sidePanel(scene, right, y, w, h, 'Advanced rules');
  const help = makeHelp(scene, layer);
  let cy = y + 50;
  const addRow = (row: RuleRow, cy: number) => {
    const stuck = locked && !row.loose;
    const name = scene.add.text(x + 28, cy, row.name, { ...lettering(15, 'bold'), color: INK }).setOrigin(0, 0.5).setAlpha(stuck ? 0.45 : 1);
    name.setScale(Math.min(1, (w - 120) / name.width));
    layer.add(name);
    tickBox(scene, layer, x + w - 41, cy, row.on, () => {
      row.set(!row.on());
      changed();
    }, stuck);
    help.info(x + w - 76, cy, row.help, 'left', w - 66);
  };
  for (const { head, list } of groups) {
    if (head) {
      const hy = cy - 4;
      layer.add(scene.add.graphics().lineStyle(1.5, 0x8a97bd, 1).lineBetween(x + 24, hy - 12, x + w - 24, hy - 12));
      layer.add(scene.add.text(x + 28, hy + 6, head, { ...lettering(14, 'bold'), color: '#55607f' }).setOrigin(0, 0.5));
      cy += headH;
    }
    for (const row of list) {
      addRow(row, cy);
      cy += rowH;
    }
  }
  if (locked) {
    layer.add(scene.add.text(x + w / 2, y + h - 38, fixed.why, { ...lettering(13), color: '#55607f', align: 'center' }).setOrigin(0.5));
  }
  help.raise();
  return layer;
}

/** Advanced rules that can no longer change: those of the battle being fought, or of the campaign under way. */
export interface FixedRules {
  rules: () => readonly AdvancedRule[];
  annihilation: () => boolean;
  /** Why they are locked, shown under the list. */
  why: string;
  /** Rules that can be changed all the same, and what changes them. */
  open?: { rules: readonly AdvancedRule[]; set: (rule: AdvancedRule, on: boolean) => void };
}

/** In a battle: the rules it started with, and a way to redraw it after the look of things changed. */
export interface BattleHooks extends FixedRules {
  refresh: () => void;
  /** Ends the battle, once the player has said so again. */
  end: () => void;
  /** The labels on its units, for the player to choose colors for. */
  labels: () => LabelKinds;
}

/** Words to pick one of, in a row from x, each `segW` wide and centred on cy. Returns a redraw function. */
function pickWords<T>(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, x: number, cy: number, segW: number, options: [T, string][], get: () => T, set: (v: T) => void, reach = 28) {
  const pick = scene.add.graphics();
  const words = options.map(([v, name], i) => {
    const cx = x + segW * i + segW / 2;
    const t = scene.add.text(cx, cy, name, { ...lettering(14, 'bold'), color: INK }).setOrigin(0.5);
    const zone = scene.add.zone(cx, cy, segW - 2, reach).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      sfx.play((s, tm) => s.beep(tm));
      set(v);
      draw();
    });
    return { v, t, cx, zone };
  });
  const draw = () => {
    pick.clear();
    for (const { v, t, cx } of words) {
      const on = get() === v;
      if (on) {
        pick.fillStyle(0x2f6fe0, 1).fillRoundedRect(cx - segW / 2 + 2, cy - 11, segW - 4, 22, 6);
        pick.lineStyle(1.5, 0x101c44, 1).strokeRoundedRect(cx - segW / 2 + 2, cy - 11, segW - 4, 22, 6);
      }
      t.setColor(on ? '#fff8e0' : INK);
    }
  };
  draw();
  layer.add([pick, ...words.map((k) => k.t), ...words.map((k) => k.zone)]);
  return draw;
}

/** A panel beside the options, with its top right corner at (right, y). */
function sidePanel(scene: Phaser.Scene, right: number, y: number, w: number, h: number, title: string) {
  const x = right - w;
  const layer = scene.add.container(0, 0);
  const backing = scene.add.rectangle(x, y, w, h, 0x000000, 0).setOrigin(0).setInteractive();
  backing.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  layer.add([backing, dialogPanel(scene, x, y, w, h), plaque(scene, x + w / 2, y, title, 'brown', { centred: true })]);
  return { layer, x };
}

/** Where the controls of a panel of options start, and the column of (i) icons, between them and the labels. */
const SLIDER_X = 228;
const INFO_X = 212;

/** The kinds of row in the options and their submenus, for a panel `w` wide whose left edge is at x. */
function optionRows(scene: Phaser.Scene, layer: Phaser.GameObjects.Container, help: ReturnType<typeof makeHelp>, x: number, w: number) {
  const right = x + w;
  const label = (cy: number, text: string) => {
    if (HELP[text]) help.info(x + INFO_X, cy, HELP[text], 'left', INFO_X + 10);
    const t = scene.add.text(x + 28, cy, text, { ...lettering(15, 'bold'), color: INK }).setOrigin(0, 0.5);
    if (t.width > INFO_X - 38) t.setFontSize(13).setWordWrapWidth(INFO_X - 38); // on two lines
    return t;
  };
  const valueText = (cy: number) => scene.add.text(right - 28, cy, '', { ...lettering(14), color: INK }).setOrigin(1, 0.5);

  // words to pick one of, filling the space between the (i) icons and the right edge
  const pickRow = <T,>(cy: number, name: string, options: [T, string][], get: () => T, set: (v: T) => void) => {
    layer.add(label(cy, name));
    const left = x + SLIDER_X - 6;
    pickWords(scene, layer, left, cy, Math.floor((right - 26 - left) / options.length), options, get, set);
  };

  /** A labelled on/off switch. */
  const addSwitch = (py: number, name: string, get: () => boolean, set: (on: boolean) => void) => {
    const px = x + SLIDER_X;
    const state = valueText(py);
    const pill = scene.add.graphics();
    const box = icon(scene, 'box', px + 13, py);
    const ticked = icon(scene, 'ticked', px + 13, py);
    const draw = () => {
      const on = get();
      pill.clear();
      ticked?.setVisible(on);
      state.setText(on ? 'on' : 'off');
      if (box) return;
      pill.fillStyle(on ? 0x2f6fe0 : PAPER_DARK, 1).fillRoundedRect(px, py - 10, 42, 20, 10);
      pill.lineStyle(1.5, 0x101c44, 1).strokeRoundedRect(px, py - 10, 42, 20, 10);
      pill.fillStyle(PAPER, 1).fillCircle(px + (on ? 32 : 10), py, 8);
      pill.lineStyle(1.5, 0x101c44, 1).strokeCircle(px + (on ? 32 : 10), py, 8);
    };
    draw();
    const parts = [label(py, name), pill, ...(box && ticked ? [box, ticked] : []), state];
    const zone = scene.add.zone(x + w / 2, py, w - 52, 30).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      sfx.play((s, t) => s.beep(t));
      set(!get());
      draw();
    });
    layer.add([...parts, zone]);
  };

  /** A row whose switch is a button as wide as the column. */
  const buttonRow = (cy: number, name: string, text: string, press: () => void) => layer.add([label(cy, name), makeButton(scene, x + SLIDER_X, cy - 13, w - SLIDER_X - 28, 26, text, press, { fontSize: 13 })]);

  return { label, valueText, pickRow, addSwitch, buttonRow };
}

/** The options panel: sounds, dialog, history and how the game plays, with its top right corner at (right, y). */
function openOptions(scene: Phaser.Scene, right: number, y: number, sampleSpeech: () => void, battle?: BattleHooks, fixed?: FixedRules, close?: () => void) {
  // the frame is 18 pixels wide: keep everything at least 26 from the edges
  const w = 428;
  const sliderX = SLIDER_X;
  const sliderW = 118;
  const x = right - w;

  // the rows top to bottom; '-' starts a new group, with a line above it
  const crabs = canDespawn(); // Despawn crab shows only while there is one
  const phone = hasTouch || phoneLayout(); // no use to a computer with a mouse
  const order = ['music', 'sounds', 'speech', '-', 'dialog', 'history', 'colors', '-', 'style', 'terrain', 'time', 'shake', 'controls', ...(phone ? ['phone'] : []), 'computer', 'turns', 'rules', '-', 'crabby', ...(crabs ? ['despawn'] : [])];
  const at: Record<string, number> = {};
  const lines: number[] = [];
  // rows close enough together that the whole panel, link and all, fits on the screen
  const count = order.filter((r) => r !== '-').length;
  const foot = battle ? 59 : 25; // from the last row to the line above the link, with End battle between them in a battle
  const FOOTER = 66; // the link and the version, under that line
  const breaks = (order.length - count) * 8 + 10;
  const ROW = Math.min(32, Math.floor((GAME_H - 6 - y - 42 - breaks - foot - FOOTER) / (count - 1)));
  let cy = y + 42;
  order.forEach((r, i) => {
    if (r === '-') {
      // the last line carries the word Crabs, so it gets a little more room
      const roomy = order.indexOf('-', i + 1) < 0;
      lines.push(cy - (roomy ? 9 : 12));
      cy += roomy ? 18 : 8;
      return;
    }
    at[r] = cy;
    cy += ROW;
  });
  const endY = cy - ROW + 35; // End battle, in a battle, under the last of the rows
  const fy = cy - ROW + foot; // the line above the link
  const h = fy + FOOTER - y;

  const layer = scene.add.container(0, 0).setDepth(DEPTH + 10);
  const backing = scene.add.rectangle(x, y, w, h, 0x000000, 0).setOrigin(0).setInteractive();
  backing.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  layer.add([backing, dialogPanel(scene, x, y, w, h), plaque(scene, x + w / 2, y, 'Options', 'brown', { centred: true })]);
  for (const ly of lines) layer.add(scene.add.rectangle(x + 26, ly, w - 52, 1, 0x8a97bd).setOrigin(0));
  const crabHead = scene.add.text(x + w / 2, lines[lines.length - 1], ' Crabs ', { ...lettering(12, 'bold'), color: '#55607f', backgroundColor: '#fffdf0' }).setOrigin(0.5);
  layer.add(crabHead);

  const help = makeHelp(scene, layer);
  const { label, valueText, pickRow, addSwitch, buttonRow } = optionRows(scene, layer, help, x, w);

  const isOn = (kind: VolumeKind) => (kind === 'music' ? music.isEnabled : sfx.isEnabled);
  const rows: [VolumeKind, string, number, () => void][] = [
    ['music', 'Music', at.music, () => {}],
    ['sfx', 'Sounds', at.sounds, () => sfx.play((s, t) => s.strike(t, 'infantry', 0.5))],
    ['speech', 'Speech', at.speech, sampleSpeech],
  ];
  const redraws = rows.map(([kind, name, cy, sample]) => {
    const percent = valueText(cy);
    const write = () => percent.setText(isOn(kind) ? `${Math.round(getVolume(kind) * 100)}%` : 'off');
    // the volume sliders sit after a tick box for turning that sound on and off (speech follows sounds)
    const slider = makeSlider(scene, x + sliderX + 34, cy, sliderW - 34, {
      get: () => getVolume(kind),
      set: (v) => {
        setVolume(kind, v);
        // moving a muted slider up turns that sound back on
        if (v > 0 && !isOn(kind)) {
          if (kind === 'music') music.setEnabled(true);
          else sfx.setEnabled(true);
          refresh();
        }
        if (kind === 'music') music.applyVolume();
        else sfx.applyVolume();
        write();
      },
      dimmed: () => !isOn(kind) || (kind === 'speech' && getDialogVoice() === 'off'),
      onRelease: sample,
    });
    layer.add([label(cy, name), percent, slider]);
    let drawTick = () => {};
    if (kind !== 'speech') {
      const tick = tickBox(scene, layer, x + sliderX + 13, cy, () => isOn(kind), () => {
        music.unlock();
        if (kind === 'music') music.toggle();
        else sfx.toggle();
        refresh();
      });
      drawTick = tick.draw;
    }
    write();
    drawTick();
    return () => {
      slider.refresh();
      write();
      drawTick();
    };
  });
  const refresh = () => redraws.forEach((r) => r());
  const letters = (on: boolean) => {
    setSideLetters(on);
    battle?.refresh();
  };

  addSwitch(at.shake, 'Screen shake', getScreenShake, setScreenShake);
  if (phone) addSwitch(at.phone, 'Phone layout', phoneLayout, setPhoneLayout);
  // buttons, not switches: they call a crab, or send one away, each time. The panel gets out of the way, so it can be seen
  buttonRow(at.crabby, 'Giant enemy crab', 'Get crabby', () => {
    close?.();
    getCrabby();
  });
  if (crabs)
    buttonRow(at.despawn, 'Despawn crab', 'Send it back', () => {
      close?.();
      despawnCrab();
    });

  // the submenus and the advanced rules each open a panel beside this one; one at a time
  let side: { name: string; layer: Phaser.GameObjects.Container } | null = null;
  const toggleSide = (name: string, open: () => Phaser.GameObjects.Container) => {
    const was = side?.name;
    side?.layer.destroy();
    side = null;
    if (was === name) return;
    side = { name, layer: open() };
    layer.add(side.layer);
    help.raise(); // this panel's own descriptions still show on top
  };
  /** A button across the panel for a submenu of `count` rows, which `fill` puts in: `row` is the height of each. */
  const submenu = (cy: number, name: string, count: number, fill: (rows: ReturnType<typeof optionRows>, row: (i: number) => number, sub: Phaser.GameObjects.Container, subX: number) => void) =>
    layer.add(
      makeButton(scene, x + 28, cy - 14, w - 56, 25, name, () =>
        toggleSide(name, () => {
          const { layer: sub, x: subX } = sidePanel(scene, x - 10, y, w, 88 + (count - 1) * 32, name);
          const subHelp = makeHelp(scene, sub);
          fill(optionRows(scene, sub, subHelp, subX, w), (i) => y + 42 + i * 32, sub, subX);
          subHelp.raise();
          return sub;
        }), { fontSize: 14 }),
    );

  submenu(at.dialog, 'Dialog', 5, (rows, row, sub, subX) => {
    const seconds = rows.valueText(row(1));
    const writeSeconds = () => seconds.setText(`${getDialogSeconds()}s`);
    const range = DIALOG_SECONDS.max - DIALOG_SECONDS.min;
    const speed = makeSlider(scene, subX + sliderX, row(1), sliderW, {
      get: () => (getDialogSeconds() - DIALOG_SECONDS.min) / range,
      set: (v) => {
        setDialogSeconds(DIALOG_SECONDS.min + v * range);
        writeSeconds();
      },
      dimmed: () => !getAutoDialog(),
    });
    writeSeconds();
    rows.addSwitch(row(0), 'Auto dialog', getAutoDialog, (on) => {
      setAutoDialog(on);
      speed.refresh();
    });
    sub.add([rows.label(row(1), 'Dialog speed'), seconds, speed]);
    rows.pickRow(row(2), 'Dialog style', DIALOG_STYLES, getTypeDialog, setTypeDialog);
    rows.addSwitch(row(3), 'Skip dialog', getSkipDialog, setSkipDialog);
    rows.pickRow(row(4), 'Dialog voices', voiceChoices(), getDialogVoice, (v) => {
      setDialogVoice(v);
      refresh();
      sampleSpeech();
      battle?.refresh();
    });
  });
  submenu(at.history, 'Historical', 2, (rows, row) => {
    rows.addSwitch(row(0), 'Historical mode', getHistorical, setHistorical);
    rows.addSwitch(row(1), 'Skip historical notes', getSkipNotes, setSkipNotes);
  });
  submenu(at.colors, 'Colors and UI assistance', 3, (rows, row, sub, subX) => {
    rows.addSwitch(row(1), LETTERS, getSideLetters, letters);
    rows.buttonRow(row(2), 'Label colors', 'Choose colors', () => openLabelBox(battle?.labels() ?? labelKinds(), () => battle?.refresh()));
    sub.add(rows.label(row(0), 'Color filter'));
    addColorChoice(scene, sub, subX + sliderX, row(0) - 13, w - sliderX - 28, 26); // its list lies over the rest
  });

  const retime = (f: TimeFormat) => {
    setTimeFormat(f);
    battle?.refresh();
  };
  const chooseButton = (cy: number, fn: () => void) => makeButton(scene, x + sliderX, cy - 13, 80, 26, 'Choose', fn, { fontSize: 13 });

  const styleValue = valueText(at.style);
  const writeStyle = () => styleValue.setText(STYLE_NAMES[getUnitStyle()]);
  writeStyle();
  const chooseStyle = () => {
    openArmyStyle(scene, layer, GAME_H, () => {
      writeStyle();
      battle?.refresh();
    });
  };
  layer.add([label(at.style, 'Army style'), styleValue, chooseButton(at.style, chooseStyle)]);

  const terrainValue = valueText(at.terrain);
  const writeTerrain = () => terrainValue.setText(TERRAIN_NAMES[getTerrainStyle()]);
  writeTerrain();
  layer.add([label(at.terrain, 'Terrain style'), terrainValue, chooseButton(at.terrain, () => openTerrainStyle(scene, layer, GAME_H, writeTerrain))]);

  // this opens a window of its own
  buttonRow(at.controls, 'Controls', 'Choose keys', () => openControlsBox(ACTIONS, () => battle?.refresh()));

  pickRow(at.computer, 'Difficulty', DIFFICULTIES.map((d) => [d, difficultyName(d)] as [Difficulty, string]), getDifficulty, setDifficulty);

  pickRow(at.turns, 'Computer turns', TURN_CHOICES, getTurnSpeed, setTurnSpeed);
  pickRow(at.time, 'Time format', TIME_CHOICES, getTimeFormat, retime);

  // the advanced rules: a list of them beside the panel, each with its own tick box
  const rulesValue = valueText(at.rules);
  const writeRules = () => {
    const rows = ruleRows(fixed);
    const n = rows.filter((r) => r.on()).length;
    rulesValue.setText(n ? `${n} of ${rows.length} on` : 'off');
  };
  writeRules();
  layer.add([label(at.rules, 'Advanced rules'), rulesValue, chooseButton(at.rules, () => toggleSide('rules', () => openRules(scene, x - 10, y, writeRules, fixed)))]);

  if (battle) {
    layer.add(
      makeButton(scene, x + 28, endY - 15, w - 56, 32, 'End battle', () => {
        close?.();
        battle.end();
      }, { fontSize: 15 }),
    );
  }

  // where the game lives, and which version this is
  layer.add(scene.add.rectangle(x + 26, fy, w - 52, 1, 0x8a97bd).setOrigin(0));
  const link = scene.add
    .text(x + w / 2, fy + 18, 'github.com/luck3y/uncivil', { ...lettering(15, 'bold'), color: '#2f4e8c' })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });
  const underline = scene.add.rectangle(link.x, link.y + 10, link.width, 1.5, 0x2f6fe0);
  link.on('pointerover', () => (link.setColor('#8b2a1f'), underline.setFillStyle(0x8b2a1f)));
  link.on('pointerout', () => (link.setColor('#2f4e8c'), underline.setFillStyle(0x2f6fe0)));
  link.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    window.open(REPO_URL, '_blank', 'noopener');
  });
  const version = scene.add.text(x + w / 2, fy + 37, VERSION_LABEL, { ...lettering(13), color: '#55607f' }).setOrigin(0.5);
  layer.add([link, underline, version]);
  // the (i) icons sit inside the switches' rows: put them on top, so they get the pointer first
  help.raise();
  return { layer, refresh };
}

/**
 * The options for a phone: the same ones, large, a few at a time on pages chosen from the signs on top. The window is no larger than what is on the page.
 */
function openPhoneOptions(scene: Phaser.Scene, sampleSpeech: () => void, close: () => void, battle?: BattleHooks, fixed?: FixedRules, first: PhonePage = 'Sound') {
  const y = 88;
  /** The height of the screen: a menu's goes by the phone, a battle draws this as the desktop would. */
  const H = PHONE_H;
  const ROW = Math.min(76, Math.floor((H - y - 62) / 7));
  /** The rules of every battle in two columns, and those for campaigns in a third, with the test under them. */
  const ruleLists = (): (RuleRow | null)[][] => {
    const { rows, campaign } = ruleSections(fixed);
    const half = Math.ceil(rows.length / 2);
    return [rows.slice(0, half), rows.slice(half), [...campaign, ...(campaign.length ? [null] : []), balanceRow()]];
  };
  const ruleCount = () => Math.max(...ruleLists().map((list) => list.length));
  /** From one rule to the next: closer together once there are too many for the page. */
  const ruleStep = () => Math.min(ROW, Math.floor((H - y - 62 - (fixed ? 0.9 : 0.4) * ROW) / ruleCount()));
  // of the page: the rules have two columns
  let left = 0;
  let right = 0;
  let control = 0;
  const layer = scene.add.container(0, 0).setDepth(DEPTH + 10);
  const stop = (o: Phaser.GameObjects.GameObject) => o.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  const shade = scene.add.rectangle(-400, -400, 2080, 1700, 0x000000, 0.45).setOrigin(0).setInteractive();
  stop(shade);
  layer.add(shade);
  let page = scene.add.container(0, 0);
  layer.add(page);
  let redraws: (() => void)[] = [];
  const refresh = () => redraws.forEach((r) => r());

  /** What an option does, over everything, until the next tap. */
  const explain = (name: string, text: string) => {
    const box = scene.add.container(0, 0);
    const cover = scene.add.rectangle(-400, -400, 2080, 1700, 0x000000, 0.6).setOrigin(0).setInteractive();
    stop(cover);
    cover.on('pointerdown', () => box.destroy());
    const words = scene.add.text(200, 0, inWords(text), { ...lettering(22), color: INK, lineSpacing: 4 }).setWordWrapWidth(880);
    const bh = words.height + 90;
    const by = (H - bh) / 2 + 10;
    words.setY(by + 48);
    box.add([cover, dialogPanel(scene, 160, by, 960, bh), plaque(scene, 640, by, name, 'brown', { size: 24, centred: true }), words]);
    layer.add(box);
  };

  /** A name on the left of a row, with the (i) after it. */
  const label = (cy: number, name: string, text = HELP[name], from = left, max = 290, alpha = 1) => {
    const t = scene.add.text(from, cy, name, { ...lettering(23, 'bold'), color: INK }).setOrigin(0, 0.5).setAlpha(alpha);
    if (t.width > max * 1.4) {
      // on two lines, as large as they can be
      t.setWordWrapWidth(max).setLineSpacing(-3);
      for (const size of [26, 25, 24, 23, 22, 21, 20]) if (t.setFontSize(size).getWrappedText().length <= 2) break;
    }
    t.setScale(Math.min(1, max / t.width));
    page.add(t);
    if (!text) return;
    const ix = from + t.displayWidth + 34;
    const zone = scene.add.zone(ix, cy, 72, 72).setInteractive();
    stop(zone);
    zone.on('pointerdown', () => explain(name, text));
    page.add([
      scene.add.circle(ix, cy, 17, 0x2f4f9e).setStrokeStyle(2, 0x101c44),
      scene.add.text(ix, cy, 'i', { ...lettering(20, 'bold'), color: '#fff8e0' }).setOrigin(0.5),
      zone,
    ]);
  };
  const place = (px: number, cy: number, k: number) => {
    const c = scene.add.container(px, cy).setScale(k);
    page.add(c);
    return c;
  };
  const K = 1.7;
  const value = (cy: number) => {
    const t = scene.add.text(right, cy, '', { ...lettering(22), color: INK }).setOrigin(1, 0.5);
    page.add(t);
    return t;
  };
  const words = <T,>(cy: number, name: string, options: [T, string][], get: () => T, set: (v: T) => void) => {
    label(cy, name);
    pickWords(scene, place(control - 20, cy, K), 0, 0, Math.floor((right - control + 20) / K / options.length), options, get, set, 44);
  };
  const flip = (cy: number, name: string, get: () => boolean, set: (on: boolean) => void) => {
    label(cy, name);
    const state = value(cy);
    const write = () => state.setText(get() ? 'on' : 'off');
    write();
    // the whole of the row's right half is the switch
    const tick = tickBox(scene, place(control + 22, cy, K), 0, 0, get, () => {
      set(!get());
      write();
    }, false, { w: (right - control + 44) / K, h: 44 });
    redraws.push(() => (tick.draw(), write()));
  };

  const isOn = (kind: VolumeKind) => (kind === 'music' ? music.isEnabled : sfx.isEnabled);
  const volume = (cy: number, kind: VolumeKind, name: string, sample?: () => void) => {
    label(cy, name);
    const percent = value(cy);
    const write = () => percent.setText(isOn(kind) ? `${Math.round(getVolume(kind) * 100)}%` : 'off');
    write();
    const slider = makeSlider(scene, 0, 0, (right - control - 170) / K, {
      get: () => getVolume(kind),
      set: (v) => {
        setVolume(kind, v);
        if (v > 0 && !isOn(kind)) {
          if (kind === 'music') music.setEnabled(true);
          else sfx.setEnabled(true);
          refresh();
        }
        if (kind === 'music') music.applyVolume();
        else sfx.applyVolume();
        write();
      },
      dimmed: () => !isOn(kind) || (kind === 'speech' && getDialogVoice() === 'off'),
      onRelease: sample,
      reach: 46,
    });
    place(control + 76, cy, K).add(slider);
    redraws.push(() => (slider.refresh(), write()));
    if (kind === 'speech') return;
    const tick = tickBox(scene, place(control + 14, cy, K), 0, 0, () => isOn(kind), () => {
      music.unlock();
      if (kind === 'music') music.toggle();
      else sfx.toggle();
      refresh();
    }, false, { w: 44, h: 44 });
    redraws.push(tick.draw);
  };

  const row = (i: number) => y + 62 + i * ROW;
  const pages: Record<PhonePage, () => void> = {
    Sound: () => {
      volume(row(0), 'music', 'Music');
      volume(row(1), 'sfx', 'Sounds', () => sfx.play((s, t) => s.strike(t, 'infantry', 0.5)));
      volume(row(2), 'speech', 'Speech', sampleSpeech);
      words(row(3), 'Dialog voices', voiceChoices(), getDialogVoice, (v) => {
        setDialogVoice(v);
        refresh();
        sampleSpeech();
        battle?.refresh();
        // once: whoever hears nothing now should know why
        if (v === 'speech' && appleTouch && !toldRinger) explain('Speech on an iPhone', RINGER);
        toldRinger ||= v === 'speech';
      });
    },
    Dialog: () => {
      flip(row(0), 'Auto dialog', getAutoDialog, (on) => {
        setAutoDialog(on);
        speed.refresh();
      });
      label(row(1), 'Dialog speed');
      const seconds = value(row(1));
      const range = DIALOG_SECONDS.max - DIALOG_SECONDS.min;
      const write = () => seconds.setText(`${getDialogSeconds()}s`);
      const speed = makeSlider(scene, 0, 0, (right - control - 110) / K, {
        get: () => (getDialogSeconds() - DIALOG_SECONDS.min) / range,
        set: (v) => {
          setDialogSeconds(DIALOG_SECONDS.min + v * range);
          write();
        },
        dimmed: () => !getAutoDialog(),
        reach: 46,
      });
      place(control + 16, row(1), K).add(speed);
      write();
      words(row(2), 'Dialog style', DIALOG_STYLES, getTypeDialog, setTypeDialog);
      flip(row(3), 'Skip dialog', getSkipDialog, setSkipDialog);
      flip(row(4), 'Historical mode', getHistorical, setHistorical);
      flip(row(5), 'Skip historical notes', getSkipNotes, setSkipNotes);
    },
    Game: () => {
      words(row(0), 'Difficulty', DIFFICULTIES.map((d) => [d, difficultyName(d)] as [Difficulty, string]), getDifficulty, setDifficulty);
      words(row(1), 'Computer turns', TURN_CHOICES, getTurnSpeed, setTurnSpeed);
      label(row(2), 'Army style');
      const chooseStyle = () => {
        const box = openArmyStyle(scene, layer, H, () => {
          show('Game'); // with the new name on its button, under the window
          layer.bringToTop(box);
          battle?.refresh();
        });
      };
      page.add(makeButton(scene, control, row(2) - 28, right - control, 56, STYLE_NAMES[getUnitStyle()], chooseStyle, { fontSize: 19 }));
      label(row(3), 'Terrain style');
      const chooseTerrain = () => {
        const box = openTerrainStyle(scene, layer, H, () => {
          show('Game');
          layer.bringToTop(box);
        });
      };
      page.add(makeButton(scene, control, row(3) - 28, right - control, 56, TERRAIN_NAMES[getTerrainStyle()], chooseTerrain, { fontSize: 19 }));
      words(row(4), 'Time format', TIME_CHOICES, getTimeFormat, (f) => {
        setTimeFormat(f);
        battle?.refresh();
      });
      flip(row(5), 'Phone layout', phoneLayout, (on) => {
        // these options go with the layout they are made for, once this tap is done with them
        window.setTimeout(() => {
          close();
          setPhoneLayout(on);
        });
      });
    },
    // and what helps with telling things apart: "Colors and UI assistance" on a computer
    Colors: () => {
      label(row(0), 'Color filter');
      flip(row(1), LETTERS, getSideLetters, (on) => {
        setSideLetters(on);
        battle?.refresh();
      });
      label(row(2), 'Label colors');
      page.add(makeButton(scene, control, row(2) - 28, right - control, 56, 'Choose', () => openLabelBox(battle?.labels() ?? labelKinds(), () => battle?.refresh()), { fontSize: 19 }));
      flip(row(3), 'Screen shake', getScreenShake, setScreenShake);
      addColorChoice(scene, page, control, row(0) - 28, right - control, 56, 1.45); // last, for its list lies over the rest
    },
    Rules: () => {
      const { campaign } = ruleSections(fixed);
      const wide = (right - left - 2 * 34) / 3;
      const step = ruleStep();
      const head = (n: number, text: string) => page.add(scene.add.text(left + n * (wide + 34), y + 40, text, { ...lettering(20, 'bold'), color: '#55607f' }).setOrigin(0, 0.5));
      head(0, 'Every battle');
      if (campaign.length) head(2, 'Campaign only');
      const testing = campaign.length ? campaign.length + 1 : 0; // under its own heading, below those for campaigns
      page.add(scene.add.text(left + 2 * (wide + 34), testing ? y + 92 + (testing - 0.8) * step : y + 40, 'Testing', { ...lettering(20, 'bold'), color: '#55607f' }).setOrigin(0, 0.5));
      ruleLists().forEach((list, n) =>
        list.forEach((r, i) => {
          if (!r) return;
          const from = left + n * (wide + 34);
          const cy = y + 92 + i * step;
          const stuck = !!fixed && !r.loose;
          label(cy, r.name, r.help, from, wide - 126, stuck ? 0.45 : 1);
          tickBox(scene, place(from + wide - 26, cy, K), 0, 0, r.on, () => r.set(!r.on()), stuck, { w: 44, h: Math.min(48, Math.floor(step / K)) });
        }),
      );
      if (fixed) page.add(scene.add.text((left + right) / 2, y + 92 + ruleCount() * step - 14, fixed.why.replace('\n', ' '), { ...lettering(18), color: '#55607f' }).setOrigin(0.5));
    },
    Extras: () => {
      const press = (cy: number, name: string, act: () => void) => {
        label(cy, name);
        page.add(
          makeButton(scene, control, cy - 32, right - control, 64, name, () => {
            close(); // out of the way, so that the crab or the question can be seen
            act();
          }, { fontSize: 22 }),
        );
      };
      press(row(0), 'Get crabby', getCrabby);
      if (canDespawn()) press(row(1), 'Despawn crab', despawnCrab);
      // last of all, away from the others
      if (battle) press(row(2), 'End battle', battle.end);
      const foot = row(battle ? 3 : 2);
      page.add(makeButton(scene, left, foot - 32, 500, 64, 'github.com/luck3y/uncivil', () => window.open(REPO_URL, '_blank', 'noopener'), { fontSize: 22 }));
      page.add(scene.add.text(right, foot, VERSION_LABEL, { ...lettering(20), color: '#55607f' }).setOrigin(1, 0.5));
    },
  };

  const rowsOn: Record<PhonePage, () => number> = {
    Sound: () => 4,
    Dialog: () => 6,
    Game: () => 6,
    Colors: () => 4,
    Rules: () => (ruleCount() * ruleStep()) / ROW + (fixed ? 0.9 : 0.4),
    Extras: () => (battle ? 4 : 3),
  };
  const tabs = scene.add.container(0, 0);
  layer.add(tabs);
  const names = Object.keys(pages) as PhonePage[];
  const show = (which: PhonePage) => {
    phonePage = which;
    page.destroy();
    redraws = [];
    const w = which === 'Rules' ? 1260 : 900;
    left = 640 - w / 2 + 34;
    right = 640 + w / 2 - 34;
    control = left + 372;
    const h = rowsOn[which]() * ROW + 50;
    page = scene.add.container(0, 0, [dialogPanel(scene, 640 - w / 2, y, w, h)]);
    layer.add(page);
    pages[which]();
    tabs.removeAll(true);
    names.forEach((n, i) => tabs.add(makeButton(scene, 90 + i * 152, 9, 144, 68, n, () => show(n), { look: n === which ? 'gold' : 'cream', fontSize: 23 })));
    tabs.add(makeButton(scene, 1010, 9, 180, 68, 'Close', close, { look: 'blue', fontSize: 23, picture: 'back' }));
  };
  show(first);
  return { layer, refresh };
}

/** The pages of a phone's options, and the one that was open last. */
type PhonePage = 'Sound' | 'Dialog' | 'Game' | 'Colors' | 'Rules' | 'Extras';
let phonePage: PhonePage = 'Sound';
