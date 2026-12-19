import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { FONT } from './theme';

/**
 * Small "Music on/off" button plus a caption that briefly names each tune as
 * it starts. Also binds the M key. Cleans up its listener when the scene shuts down.
 */
export function addMusicControls(scene: Phaser.Scene, x: number, y: number, captionX: number, captionY: number) {
  const w = 118;
  const h = 28;
  const g = scene.add.graphics().setDepth(90);
  const label = scene.add
    .text(x + w / 2, y + h / 2, '', { fontFamily: FONT, fontSize: '14px', color: '#efe3c2', fontStyle: 'bold' })
    .setOrigin(0.5)
    .setDepth(91);
  const draw = (hover = false) => {
    g.clear();
    g.fillStyle(hover ? 0x5a4a34 : 0x3d3226, 1).fillRoundedRect(x, y, w, h, 6);
    g.lineStyle(1.5, 0xcdbf98, 0.8).strokeRoundedRect(x, y, w, h, 6);
    label.setText(music.isEnabled ? '♪ Music: on' : '♪ Music: off');
  };
  draw();
  const zone = scene.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true }).setDepth(92);
  zone.on('pointerover', () => draw(true));
  zone.on('pointerout', () => draw(false));
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    music.toggle();
    draw(true);
  });
  scene.input.keyboard?.on('keydown-M', () => {
    music.toggle();
    draw();
  });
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
