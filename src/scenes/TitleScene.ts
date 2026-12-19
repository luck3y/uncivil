import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { BULL_RUN } from '../scenario/bullrun';
import { addMusicControls } from '../ui/musicToggle';
import { FONT, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, panel } from '../ui/widgets';

export type PlayMode = 'union' | 'confederate' | 'hotseat' | 'watch';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const g = this.add.graphics();
    // backdrop: dusky sky over rolling fields
    g.fillGradientStyle(0x3a2f24, 0x3a2f24, 0x8a6a3e, 0x8a6a3e, 1);
    g.fillRect(0, 0, GAME_W, GAME_H * 0.62);
    g.fillStyle(0x5d6a33, 1).fillRect(0, GAME_H * 0.62, GAME_W, GAME_H * 0.38);
    g.fillStyle(0x4b5729, 1);
    for (let i = 0; i < 7; i++) g.fillEllipse(120 + i * 190, GAME_H * 0.63, 340, 70);
    g.fillStyle(0x2f3a1a, 1);
    for (let i = 0; i < 26; i++) g.fillCircle(30 + i * 50, GAME_H * 0.6 - (i % 3) * 6, 18 + (i % 4) * 3);

    this.add
      .text(GAME_W / 2, 92, 'UNCIVIL', { fontFamily: FONT, fontSize: '84px', color: '#efe3c2', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 8);
    this.add
      .text(GAME_W / 2, 160, `${BULL_RUN.title}  ·  ${BULL_RUN.date}`, { fontFamily: FONT, fontSize: '28px', color: '#efe3c2', fontStyle: 'italic' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 5);

    panel(this, GAME_W / 2 - 430, 210, 860, 120);
    this.add
      .text(GAME_W / 2, 270, BULL_RUN.blurb, { fontFamily: FONT, fontSize: '17px', color: INK, align: 'center', lineSpacing: 4 })
      .setOrigin(0.5)
      .setWordWrapWidth(810);

    music.play('title');
    addMusicControls(this, GAME_W - 134, 14, 16, GAME_H - 64);
    this.add
      .text(GAME_W - 16, 50, 'Click anywhere to start the music', { fontFamily: FONT, fontSize: '12px', color: '#cdbf98', fontStyle: 'italic' })
      .setOrigin(1, 0)
      .setName('musicHint');
    this.input.once('pointerdown', () => this.children.getByName('musicHint')?.destroy());

    const start = (mode: PlayMode) => {
      music.unlock();
      this.scene.start('battle', { mode });
    };
    const bw = 300;
    const bx = GAME_W / 2 - bw - 12;
    makeButton(this, bx, 370, bw, 64, 'Command the Union', () => start('union'), {
      fill: SIDE_COLORS.union.light,
      fontSize: 22,
    });
    makeButton(this, GAME_W / 2 + 12, 370, bw, 64, 'Command the Confederacy', () => start('confederate'), {
      fill: SIDE_COLORS.confederate.light,
      fontSize: 22,
    });
    makeButton(this, bx, 452, bw, 46, 'Two players (same screen)', () => start('hotseat'));
    makeButton(this, GAME_W / 2 + 12, 452, bw, 46, 'Watch the computer play', () => start('watch'));

    this.add
      .text(
        GAME_W / 2,
        GAME_H - 34,
        'A turn-based tactics game. Leaders and units are historical; dialog is dramatized. All art is drawn in code.',
        { fontFamily: FONT, fontSize: '14px', color: '#efe3c2' },
      )
      .setOrigin(0.5)
      .setStroke('#1b1712', 4);
  }
}
