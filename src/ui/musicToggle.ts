import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { getVolume, setVolume, type VolumeKind } from './settings';
import { FONT, INK } from './theme';
import { makeSlider, panel } from './widgets';

const BTN_W = 118;
const BTN_H = 28;
/** Above the dialog box (100), so the controls work while someone is talking. */
const DEPTH = 110;

/** A small button, optionally bound to a key. Returns a redraw function. */
function addToggle(scene: Phaser.Scene, x: number, y: number, hotkey: string | null, text: () => string, toggle: () => void): () => void {
  const g = scene.add.graphics().setDepth(DEPTH);
  const label = scene.add
    .text(x + BTN_W / 2, y + BTN_H / 2, '', { fontFamily: FONT, fontSize: '14px', color: '#efe3c2', fontStyle: 'bold' })
    .setOrigin(0.5)
    .setDepth(DEPTH + 1);
  const draw = (hover = false) => {
    g.clear();
    g.fillStyle(hover ? 0x5a4a34 : 0x3d3226, 1).fillRoundedRect(x, y, BTN_W, BTN_H, 6);
    g.lineStyle(1.5, 0xcdbf98, 0.8).strokeRoundedRect(x, y, BTN_W, BTN_H, 6);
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
 * "Volume", "Sounds" (S key) and "Music" (M key) buttons, side by side with the
 * music button at x, plus a caption that briefly names each tune as it starts.
 * `sampleSpeech` lets the player hear a new speech volume.
 * Cleans up its listener when the scene shuts down.
 */
export function addAudioControls(scene: Phaser.Scene, x: number, y: number, captionX: number, captionY: number, sampleSpeech: () => void) {
  let volume: ReturnType<typeof openVolume> | null = null;
  const closeVolume = () => {
    volume?.layer.destroy();
    volume = null;
  };
  const drawSounds = addToggle(scene, x - BTN_W - 8, y, 'S', () => (sfx.isEnabled ? 'Sounds: on' : 'Sounds: off'), () => {
    sfx.toggle();
    volume?.refresh();
  });
  const draw = addToggle(scene, x, y, 'M', () => (music.isEnabled ? '♪ Music: on' : '♪ Music: off'), () => music.toggle());
  addToggle(scene, x - 2 * (BTN_W + 8), y, null, () => 'Volume', () => {
    if (volume) return closeVolume();
    volume = openVolume(scene, x + BTN_W, y + BTN_H + 8, sampleSpeech, drawSounds);
  });
  // a click anywhere else closes the sliders
  scene.input.on('pointerdown', closeVolume);
  // Browsers only allow audio after a user gesture.
  scene.input.on('pointerdown', () => music.unlock());
  scene.input.keyboard?.on('keydown', () => music.unlock());

  const caption = scene.add
    .text(captionX, captionY, '', { fontFamily: FONT, fontSize: '14px', color: '#fff8e0', fontStyle: 'italic' })
    .setStroke('#2b2419', 4)
    .setDepth(95)
    .setAlpha(0);
  const show = (title: string | null) => {
    draw();
    volume?.refresh();
    if (!title) return;
    caption.setText(`♪ ${title}`).setAlpha(0);
    scene.tweens.killTweensOf(caption);
    scene.tweens.add({ targets: caption, alpha: 1, duration: 600, yoyo: true, hold: 3200 });
  };
  const off = music.onChange(show);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
}

/** The volume sliders, with their top right corner at (right, y). */
function openVolume(scene: Phaser.Scene, right: number, y: number, sampleSpeech: () => void, drawSounds: () => void) {
  const w = 284;
  const h = 142;
  const x = right - w;
  const layer = scene.add.container(0, 0).setDepth(DEPTH + 10);
  const backing = scene.add.rectangle(x, y, w, h, 0x000000, 0).setOrigin(0).setInteractive();
  backing.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  layer.add([backing, panel(scene, x, y, w, h)]);

  const isOn = (kind: VolumeKind) => (kind === 'music' ? music.isEnabled : sfx.isEnabled);
  const rows: [VolumeKind, string, () => void][] = [
    ['music', 'Music', () => {}],
    ['sfx', 'Sounds', () => sfx.play((s, t) => s.strike(t, 'infantry', 0.5))],
    ['speech', 'Speech', sampleSpeech],
  ];
  const redraws = rows.map(([kind, name, sample], i) => {
    const cy = y + 31 + i * 40;
    const percent = scene.add.text(right - 16, cy, '', { fontFamily: FONT, fontSize: '14px', color: INK }).setOrigin(1, 0.5);
    const write = () => percent.setText(isOn(kind) ? `${Math.round(getVolume(kind) * 100)}%` : 'off');
    const slider = makeSlider(scene, x + 84, cy, 128, {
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
    layer.add([scene.add.text(x + 16, cy, name, { fontFamily: FONT, fontSize: '15px', color: INK, fontStyle: 'bold' }).setOrigin(0, 0.5), percent, slider]);
    write();
    return () => {
      slider.refresh();
      write();
    };
  });
  const refresh = () => redraws.forEach((r) => r());
  return { layer, refresh };
}
