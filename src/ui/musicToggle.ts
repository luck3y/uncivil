import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { FONT } from './theme';

const BTN_W = 118;
const BTN_H = 28;

/** A small on/off button, also bound to a key. Returns a redraw function. */
function addToggle(scene: Phaser.Scene, x: number, y: number, hotkey: string, text: () => string, toggle: () => void): () => void {
  const g = scene.add.graphics().setDepth(90);
  const label = scene.add
    .text(x + BTN_W / 2, y + BTN_H / 2, '', { fontFamily: FONT, fontSize: '14px', color: '#efe3c2', fontStyle: 'bold' })
    .setOrigin(0.5)
    .setDepth(91);
  const draw = (hover = false) => {
    g.clear();
    g.fillStyle(hover ? 0x5a4a34 : 0x3d3226, 1).fillRoundedRect(x, y, BTN_W, BTN_H, 6);
    g.lineStyle(1.5, 0xcdbf98, 0.8).strokeRoundedRect(x, y, BTN_W, BTN_H, 6);
    label.setText(text());
  };
  draw();
  const zone = scene.add.zone(x + BTN_W / 2, y + BTN_H / 2, BTN_W, BTN_H).setInteractive({ useHandCursor: true }).setDepth(92);
  zone.on('pointerover', () => draw(true));
  zone.on('pointerout', () => draw(false));
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    music.unlock();
    toggle();
    draw(true);
  });
  scene.input.keyboard?.on(`keydown-${hotkey}`, () => {
    toggle();
    draw();
  });
  return draw;
}

/**
 * "Sounds" (S key) and "Music" (M key) buttons, side by side with the music
 * button at x, plus a caption that briefly names each tune as it starts.
 * Cleans up its listener when the scene shuts down.
 */
export function addAudioControls(scene: Phaser.Scene, x: number, y: number, captionX: number, captionY: number) {
  addToggle(scene, x - BTN_W - 8, y, 'S', () => (sfx.isEnabled ? 'Sounds: on' : 'Sounds: off'), () => sfx.toggle());
  const draw = addToggle(scene, x, y, 'M', () => (music.isEnabled ? '♪ Music: on' : '♪ Music: off'), () => music.toggle());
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
    if (!title) return;
    caption.setText(`♪ ${title}`).setAlpha(0);
    scene.tweens.killTweensOf(caption);
    scene.tweens.add({ targets: caption, alpha: 1, duration: 600, yoyo: true, hold: 3200 });
  };
  const off = music.onChange(show);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
}
