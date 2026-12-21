import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { DIALOG_SECONDS, DIFFICULTIES, difficultyName, getDifficulty, setDifficulty, getAdvanced, getAutoDialog, getDialogSeconds, getHistorical, getSkipDialog, getSkipNotes, getTypeDialog, getVolume, setAdvanced, setAutoDialog, setDialogSeconds, setHistorical, setSkipDialog, setSkipNotes, setTypeDialog, setVolume, type VolumeKind } from './settings';
import { VERSION_LABEL } from './bugReport';
import { lettering, INK, PAPER, PAPER_DARK } from './theme';
import { dialogPanel, icon, makeSlider, plaque, stretched } from './widgets';

export const BTN_W = 118;
const BTN_H = 28;
/** Above the dialog box (100), so the controls work while someone is talking. */
const DEPTH = 110;

/** A small button, optionally bound to a key. Returns a redraw function. */
export function addToggle(scene: Phaser.Scene, x: number, y: number, hotkey: string | null, text: () => string, toggle: () => void): () => void {
  const g = scene.add.graphics().setDepth(DEPTH);
  const art = stretched(scene, 'brown', x, y, BTN_W, BTN_H)?.setDepth(DEPTH);
  const label = scene.add
    .text(x + BTN_W / 2, y + BTN_H / 2, '', { ...lettering(14, 'bold'), color: '#efe3c2' })
    .setOrigin(0.5)
    .setDepth(DEPTH + 1);
  const draw = (hover = false) => {
    g.clear();
    label.setColor(hover ? '#ffd84a' : '#efe3c2');
    if (!art) {
      g.fillStyle(hover ? 0x5a4a34 : 0x3d3226, 1).fillRoundedRect(x, y, BTN_W, BTN_H, 6);
      g.lineStyle(1.5, 0xcdbf98, 0.8).strokeRoundedRect(x, y, BTN_W, BTN_H, 6);
    }
    label.setText(text());
  };
  draw();
  const zone = scene.add.zone(x + BTN_W / 2, y + BTN_H / 2, BTN_W, BTN_H).setInteractive({ useHandCursor: true }).setDepth(DEPTH + 2);
  zone.on('pointerover', () => draw(true));
  zone.on('pointerout', () => draw(false));
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    music.unlock();
    toggle();
    draw(true);
  });
  if (hotkey) {
    scene.input.keyboard?.on(`keydown-${hotkey}`, () => {
      toggle();
      draw();
    });
  }
  return draw;
}

/**
 * "Options", "Sounds" (S key) and "Music" (M key) buttons, side by side with the
 * music button at x, plus a caption that briefly names each tune as it starts.
 * `sampleSpeech` lets the player hear a new speech volume. Returns whether the
 * options panel is open.
 * Cleans up its listener when the scene shuts down.
 */
export function addAudioControls(scene: Phaser.Scene, x: number, y: number, captionX: number, captionY: number, sampleSpeech: () => void): () => boolean {
  let options: ReturnType<typeof openOptions> | null = null;
  const closeOptions = () => {
    options?.layer.destroy();
    options = null;
  };
  const drawSounds = addToggle(scene, x - BTN_W - 8, y, 'S', () => (sfx.isEnabled ? 'Sounds: on' : 'Sounds: off'), () => {
    sfx.toggle();
    options?.refresh();
  });
  const draw = addToggle(scene, x, y, 'M', () => (music.isEnabled ? '♪ Music: on' : '♪ Music: off'), () => music.toggle());
  addToggle(scene, x - 2 * (BTN_W + 8), y, null, () => 'Options', () => {
    if (options) return closeOptions();
    options = openOptions(scene, x + BTN_W, y + BTN_H + 24, sampleSpeech, drawSounds);
  });
  // a click anywhere else closes the panel
  scene.input.on('pointerdown', closeOptions);
  // Browsers only allow audio after a user gesture.
  scene.input.on('pointerdown', () => music.unlock());
  scene.input.keyboard?.on('keydown', () => music.unlock());

  const caption = scene.add
    .text(captionX, captionY, '', { ...lettering(14), color: '#fff8e0' })
    .setStroke('#2b2419', 4)
    .setDepth(95)
    .setAlpha(0);
  const show = (title: string | null) => {
    draw();
    options?.refresh();
    if (!title) return;
    caption.setText(`♪ ${title}`).setAlpha(0);
    scene.tweens.killTweensOf(caption);
    scene.tweens.add({ targets: caption, alpha: 1, duration: 600, yoyo: true, hold: 3200 });
  };
  const off = music.onChange(show);
  // the main menu has its own switches: show their state again when a battle is resumed
  const redraw = () => {
    draw();
    drawSounds();
  };
  scene.events.on(Phaser.Scenes.Events.WAKE, redraw);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    off();
    scene.events.off(Phaser.Scenes.Events.WAKE, redraw);
  });
  return () => options !== null;
}

const REPO_URL = 'https://github.com/luck3y/uncivil';

/** What each option does, shown when the pointer is over its (i) icon. */
const HELP: Record<string, string> = {
  Music: 'How loud the music plays. Slide it to zero to turn the music off.',
  Sounds: 'How loud the gunfire, cannon and other battle sounds are.',
  Speech: 'How loud the spoken dialog and shouted orders are.',
  'Auto dialog': 'Dialog moves on by itself, without a click. A bar under the dialog box shows when the next line comes.',
  'Dialog speed': 'How long each line of dialog stays up when Auto dialog is on: 3 to 7 seconds.',
  'Type out dialog': 'Shows dialog one letter at a time. Off shows each line at once.',
  'Skip dialog': 'Leaves out the conversations between commanders. Orders, turn banners and the battle log still appear.',
  'Historical mode': 'Click one of your units to see a gold line to where it really went next, with a note on what it was doing.',
  'Skip historical notes': 'In historical mode, keeps the gold lines but leaves out the notes that explain them.',
  Computer: 'How well the computer plays against you.',
  'Advanced rules':
    'Zones of control: a unit must stop when it steps next to an enemy. Flanking: each extra friend next to the target adds 10% damage. Set it before a battle or campaign; it is locked during a battle.',
};

/** The options panel: volume sliders, auto dialog and what to skip, with its top right corner at (right, y). */
function openOptions(scene: Phaser.Scene, right: number, y: number, sampleSpeech: () => void, drawSounds: () => void) {
  // the walnut frame is 18 pixels wide: keep everything at least 26 from the edges
  const w = 428;
  const h = 580;
  const sliderX = 228;
  const infoX = 212; // the column of (i) icons, between the labels and the controls
  const sliderW = 118;
  const x = right - w;
  const layer = scene.add.container(0, 0).setDepth(DEPTH + 10);
  const backing = scene.add.rectangle(x, y, w, h, 0x000000, 0).setOrigin(0).setInteractive();
  backing.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  layer.add([backing, dialogPanel(scene, x, y, w, h), plaque(scene, x + w / 2, y, 'Options', 'brown', { centred: true })]);

  const isOn = (kind: VolumeKind) => (kind === 'music' ? music.isEnabled : sfx.isEnabled);
  const rows: [VolumeKind, string, () => void][] = [
    ['music', 'Music', () => {}],
    ['sfx', 'Sounds', () => sfx.play((s, t) => s.strike(t, 'infantry', 0.5))],
    ['speech', 'Speech', sampleSpeech],
  ];
  const rowY = (i: number) => y + 46 + i * 40 + (i > 2 ? 10 : 0) + (i > 6 ? 10 : 0) + (i > 8 ? 10 : 0); // gaps before the dialog options, history and how the game plays
  // the description box beside the panel, for whichever (i) the pointer is over
  const tipW = 250;
  const tipBox = scene.add.graphics();
  const tipText = scene.add.text(0, 0, '', { ...lettering(14), color: INK, lineSpacing: 2 }).setWordWrapWidth(tipW - 24);
  const tip = scene.add.container(0, 0, [tipBox, tipText]).setVisible(false);
  const showTip = (cy: number, text: string) => {
    tipText.setText(text).setPosition(12, 10);
    const th = tipText.height + 20;
    tipBox.clear();
    tipBox.fillStyle(0x000000, 0.35).fillRoundedRect(4, 4, tipW, th, 6);
    tipBox.fillStyle(PAPER, 1).fillRoundedRect(0, 0, tipW, th, 6);
    tipBox.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(0, 0, tipW, th, 6);
    tip.setPosition(x - tipW - 10, Math.max(8, Math.min(cy - th / 2, scene.scale.height - th - 8))).setVisible(true);
  };
  const infoZones: Phaser.GameObjects.Zone[] = [];
  const info = (cy: number, text: string) => {
    const cx = x + infoX;
    const dot = scene.add.graphics();
    dot.fillStyle(0x2f4e8c, 1).fillCircle(cx, cy, 7.5);
    dot.lineStyle(1.5, 0x2b2419, 1).strokeCircle(cx, cy, 7.5);
    const i = scene.add.text(cx, cy, 'i', { ...lettering(13, 'bold'), color: '#fff8e0' }).setOrigin(0.5);
    const zone = scene.add.zone(cx, cy, 22, 22).setInteractive({ cursor: 'help' });
    zone.on('pointerover', () => showTip(cy, text));
    zone.on('pointerout', () => tip.setVisible(false));
    // on a touch screen there is no hover: a tap shows the description instead
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      showTip(cy, text);
    });
    layer.add([dot, i, zone]);
    infoZones.push(zone);
  };
  const label = (cy: number, text: string) => {
    if (HELP[text]) info(cy, HELP[text]);
    return scene.add.text(x + 28, cy, text, { ...lettering(15, 'bold'), color: INK }).setOrigin(0, 0.5);
  };
  const valueText = (cy: number) => scene.add.text(right - 28, cy, '', { ...lettering(14), color: INK }).setOrigin(1, 0.5);
  const redraws = rows.map(([kind, name, sample], i) => {
    const cy = rowY(i);
    const percent = valueText(cy);
    const write = () => percent.setText(isOn(kind) ? `${Math.round(getVolume(kind) * 100)}%` : 'off');
    const slider = makeSlider(scene, x + sliderX, cy, sliderW, {
      get: () => getVolume(kind),
      set: (v) => {
        setVolume(kind, v);
        // moving a muted slider up turns that sound back on
        if (v > 0 && !isOn(kind)) {
          if (kind === 'music') music.setEnabled(true);
          else sfx.setEnabled(true);
          drawSounds();
          refresh();
        }
        if (kind === 'music') music.applyVolume();
        else sfx.applyVolume();
        write();
      },
      dimmed: () => !isOn(kind),
      onRelease: sample,
    });
    layer.add([label(cy, name), percent, slider]);
    write();
    return () => {
      slider.refresh();
      write();
    };
  });
  const refresh = () => redraws.forEach((r) => r());

  layer.add(scene.add.rectangle(x + 26, rowY(3) - 25, w - 52, 1, 0x8b7d5a).setOrigin(0));
  const seconds = valueText(rowY(4));
  const writeSeconds = () => seconds.setText(`${getDialogSeconds()}s`);
  const range = DIALOG_SECONDS.max - DIALOG_SECONDS.min;
  const speed = makeSlider(scene, x + sliderX, rowY(4), sliderW, {
    get: () => (getDialogSeconds() - DIALOG_SECONDS.min) / range,
    set: (v) => {
      setDialogSeconds(DIALOG_SECONDS.min + v * range);
      writeSeconds();
    },
    dimmed: () => !getAutoDialog(),
  });
  writeSeconds();

  /** A labelled on/off switch. A locked one is greyed out and takes no clicks. */
  const addSwitch = (row: number, name: string, get: () => boolean, set: (on: boolean) => void, locked = false) => {
    const px = x + sliderX;
    const py = rowY(row);
    const state = valueText(py);
    const pill = scene.add.graphics();
    const box = icon(scene, 'box', px + 13, py);
    const ticked = icon(scene, 'ticked', px + 13, py);
    const draw = () => {
      const on = get();
      pill.clear();
      ticked?.setVisible(on);
      state.setText(locked ? 'locked' : on ? 'on' : 'off');
      if (box) return;
      pill.fillStyle(on ? 0x2f4e8c : PAPER_DARK, 1).fillRoundedRect(px, py - 10, 42, 20, 10);
      pill.lineStyle(1.5, 0x2b2419, 1).strokeRoundedRect(px, py - 10, 42, 20, 10);
      pill.fillStyle(PAPER, 1).fillCircle(px + (on ? 32 : 10), py, 8);
      pill.lineStyle(1.5, 0x2b2419, 1).strokeCircle(px + (on ? 32 : 10), py, 8);
    };
    draw();
    const parts = [label(py, name), pill, ...(box && ticked ? [box, ticked] : []), state];
    if (locked) {
      parts.forEach((p) => p.setAlpha(0.45));
      layer.add(parts);
      return;
    }
    const zone = scene.add.zone(x + w / 2, py, w - 52, 30).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      sfx.play((s, t) => s.beep(t));
      set(!get());
      draw();
    });
    layer.add([...parts, zone]);
  };
  addSwitch(3, 'Auto dialog', getAutoDialog, (on) => {
    setAutoDialog(on);
    speed.refresh();
  });
  layer.add([label(rowY(4), 'Dialog speed'), seconds, speed]);
  addSwitch(5, 'Type out dialog', getTypeDialog, setTypeDialog);
  addSwitch(6, 'Skip dialog', getSkipDialog, setSkipDialog);
  // history: the one place to turn historical mode on and off
  layer.add(scene.add.rectangle(x + 26, rowY(7) - 25, w - 52, 1, 0x8b7d5a).setOrigin(0));
  addSwitch(7, 'Historical mode', getHistorical, setHistorical);
  addSwitch(8, 'Skip historical notes', getSkipNotes, setSkipNotes);

  // how hard the computer plays: three words to pick from
  layer.add(scene.add.rectangle(x + 26, rowY(9) - 25, w - 52, 1, 0x8b7d5a).setOrigin(0));
  const dy = rowY(9);
  const pick = scene.add.graphics();
  const words = DIFFICULTIES.map((d, i) => {
    const cx = x + sliderX - 6 + i * 58 + 26;
    const t = scene.add.text(cx, dy, difficultyName(d), { ...lettering(14, 'bold'), color: INK }).setOrigin(0.5);
    const zone = scene.add.zone(cx, dy, 56, 28).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      sfx.play((s, tm) => s.beep(tm));
      setDifficulty(d);
      drawPick();
    });
    layer.add(zone);
    return { d, t, cx };
  });
  const drawPick = () => {
    pick.clear();
    for (const { d, t, cx } of words) {
      const on = getDifficulty() === d;
      if (on) {
        pick.fillStyle(0x2f4e8c, 1).fillRoundedRect(cx - 27, dy - 11, 54, 22, 6);
        pick.lineStyle(1.5, 0x2b2419, 1).strokeRoundedRect(cx - 27, dy - 11, 54, 22, 6);
      }
      t.setColor(on ? '#fff8e0' : INK);
    }
  };
  drawPick();
  layer.add([label(dy, 'Computer'), pick, ...words.map((k) => k.t)]);
  // a battle keeps the rules it started with, and a campaign the rules it was begun with
  addSwitch(10, 'Advanced rules', getAdvanced, setAdvanced, scene.scene.key === 'battle');

  // where the game lives, and which version this is
  const fy = rowY(10) + 25;
  layer.add(scene.add.rectangle(x + 26, fy, w - 52, 1, 0x8b7d5a).setOrigin(0));
  const link = scene.add
    .text(x + w / 2, fy + 24, 'github.com/luck3y/uncivil', { ...lettering(15, 'bold'), color: '#2f4e8c' })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });
  const underline = scene.add.rectangle(link.x, link.y + 10, link.width, 1.5, 0x2f4e8c);
  link.on('pointerover', () => (link.setColor('#8b2a1f'), underline.setFillStyle(0x8b2a1f)));
  link.on('pointerout', () => (link.setColor('#2f4e8c'), underline.setFillStyle(0x2f4e8c)));
  link.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    window.open(REPO_URL, '_blank', 'noopener');
  });
  const version = scene.add.text(x + w / 2, fy + 48, VERSION_LABEL, { ...lettering(13), color: '#6b5d42' }).setOrigin(0.5);
  layer.add([link, underline, version]);
  // the (i) icons sit inside the switches' rows: put them on top, so they get the pointer first
  for (const z of infoZones) layer.remove(z).add(z);
  layer.add(tip);
  return { layer, refresh };
}
