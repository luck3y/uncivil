import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { BULL_RUN } from '../scenario/bullrun';
import { addAudioControls } from '../ui/musicToggle';
import { FONT, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import type { Unit, UnitType, Side } from '../engine/types';
import { makeUnitCounter } from '../ui/draw';
import { getDialogVoice, getHistorical, getUnitStyle, setDialogVoice, setHistorical, setUnitStyle, type DialogVoice, type UnitStyle } from '../ui/settings';
import { makeButton, panel } from '../ui/widgets';

export type PlayMode = 'union' | 'confederate' | 'hotseat' | 'watch';

const sampleVoice = () => sfx.speak('Form line of battle! Skirmishers, forward!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 });

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    const g = this.add.graphics();
    // backdrop: morning sky over rolling fields
    g.fillGradientStyle(0x3f8fd6, 0x3f8fd6, 0xfbe6b4, 0xfbe6b4, 1);
    g.fillRect(0, 0, GAME_W, GAME_H * 0.62);
    g.fillStyle(0x7fbd4c, 1).fillRect(0, GAME_H * 0.62, GAME_W, GAME_H * 0.38);
    g.fillStyle(0x93cb5c, 1);
    for (let i = 0; i < 7; i++) g.fillEllipse(120 + i * 190, GAME_H * 0.63, 340, 70);
    for (let i = 0; i < 26; i++) {
      const x = 30 + i * 50;
      const y = GAME_H * 0.6 - (i % 3) * 6;
      const r = 18 + (i % 4) * 3;
      g.fillStyle(0x235a2c, 1).fillCircle(x, y, r);
      g.fillStyle(0x3f9440, 1).fillCircle(x - 1, y - 2, r - 3);
      g.fillStyle(0x77c65a, 1).fillCircle(x - r * 0.3, y - r * 0.4, r * 0.4);
    }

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
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, sampleVoice);
    this.add
      .text(GAME_W - 16, 50, 'Click anywhere to start the sound', { fontFamily: FONT, fontSize: '12px', color: '#fff8e0', fontStyle: 'italic' })
      .setOrigin(1, 0)
      .setStroke('#1b1712', 3)
      .setName('musicHint');
    this.input.once('pointerdown', () => this.children.getByName('musicHint')?.destroy());

    const start = (mode: PlayMode) => {
      music.unlock();
      this.scene.start('battle', { mode });
    };
    const bw = 360;
    const bx = GAME_W / 2 - bw - 12;
    makeButton(this, bx, 342, bw, 60, 'Command the Union', () => start('union'), {
      fill: SIDE_COLORS.union.light,
      fontSize: 20,
    });
    makeButton(this, GAME_W / 2 + 12, 342, bw, 60, 'Command the Confederacy', () => start('confederate'), {
      fill: SIDE_COLORS.confederate.light,
      fontSize: 20,
    });
    makeButton(this, bx, 412, bw, 44, 'Two players (same screen)', () => start('hotseat'));
    makeButton(this, GAME_W / 2 + 12, 412, bw, 44, 'Watch the computer play', () => start('watch'));

    this.buildHistoricalCheckbox();
    this.buildStyleToggle();
    this.buildVoiceToggle();

    this.add
      .text(
        GAME_W / 2,
        GAME_H - 22,
        'A turn-based tactics game. Leaders and units are historical; dialog is dramatized. All art is drawn in code.',
        { fontFamily: FONT, fontSize: '14px', color: INK },
      )
      .setOrigin(0.5);
  }

  private buildHistoricalCheckbox() {
    const y = 478;
    const size = 20;
    const gap = 10;
    const label = this.add
      .text(GAME_W / 2 + (size + gap) / 2, y, 'Historical mode: click one of your units to see what it really did next', {
        fontFamily: FONT,
        fontSize: '17px',
        color: INK,
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(1);
    const w = size + gap + label.width;
    const x = (GAME_W - w) / 2;
    panel(this, x - 16, y - 16, w + 32, 32, 0.92);
    const g = this.add.graphics();
    const draw = () => {
      g.clear();
      g.fillStyle(0xefe3c2, 1).fillRoundedRect(x, y - size / 2, size, size, 4);
      g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(x, y - size / 2, size, size, 4);
      if (getHistorical()) g.lineStyle(3.5, 0x2f4e8c, 1).lineBetween(x + 4, y, x + 9, y + 5).lineBetween(x + 8, y + 5, x + 16, y - 5);
    };
    draw();
    const zone = this.add.zone(GAME_W / 2, y, w + 12, 30).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      music.unlock();
      sfx.play((s, t) => s.beep(t));
      setHistorical(!getHistorical());
      draw();
    });
  }

  /** Modern / Traditional unit style switch with a live preview of all six units. */
  private buildStyleToggle() {
    const y = 500;
    const w = 540;
    const x = (GAME_W - w) / 2;
    panel(this, x, y, w, 128, 0.92);
    this.add.text(x + 22, y + 18, 'Unit style', { fontFamily: FONT, fontSize: '17px', color: INK, fontStyle: 'bold' });

    let preview: Phaser.GameObjects.Container | null = null;
    const caption = this.add.text(x + 22, y + 42, '', { fontFamily: FONT, fontSize: '13px', color: '#6b5d42', fontStyle: 'italic' });

    const render = () => {
      const cur = getUnitStyle();
      caption.setText(cur === 'modern' ? 'Illustrated soldiers, horsemen and guns.' : 'Classic wargame counters with NATO-style symbols.');

      preview?.destroy();
      preview = this.add.container(0, 0);
      const types: UnitType[] = ['infantry', 'cavalry', 'artillery'];
      const sides: Side[] = ['union', 'confederate'];
      let i = 0;
      for (const side of sides) {
        for (const type of types) {
          const fake = { id: `p${i}`, side, type, x: 0, y: 0, hp: 100, acted: false } as Unit;
          const v = makeUnitCounter(this, fake);
          v.setPosition(x + 60 + i * 84 + (side === 'confederate' ? 12 : 0), y + 88);
          preview.add(v);
          i++;
        }
      }
    };
    this.addChoice<UnitStyle>(x + w - 22, y + 14, [['modern', 'Modern'], ['traditional', 'Traditional']], getUnitStyle, (id) => {
      sfx.play((s, t) => s.beep(t));
      setUnitStyle(id);
      render();
    });
    render();
  }

  /** Mumbling / Speech switch for dialog. Choosing one plays a sample. */
  private buildVoiceToggle() {
    const y = 634;
    const w = 540;
    const x = (GAME_W - w) / 2;
    panel(this, x, y, w, 42, 0.92);
    this.add.text(x + 22, y + 21, 'Dialog voices', { fontFamily: FONT, fontSize: '17px', color: INK, fontStyle: 'bold' }).setOrigin(0, 0.5);
    this.addChoice<DialogVoice>(x + w - 22, y + 5, [['mumble', 'Mumbling'], ['speech', 'Speech']], getDialogVoice, (id) => {
      setDialogVoice(id);
      sampleVoice();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
  }

  /** A two-way switch whose right edge is at `right`. */
  private addChoice<T extends string>(right: number, y: number, options: [T, string][], current: () => T, choose: (id: T) => void) {
    const segW = 130;
    const segH = 32;
    const x = right - segW * 2;
    const g = this.add.graphics();
    const labels = options.map(([, label], i) =>
      this.add
        .text(x + segW * i + segW / 2, y + segH / 2, label, { fontFamily: FONT, fontSize: '15px', color: INK, fontStyle: 'bold' })
        .setOrigin(0.5),
    );
    const draw = () => {
      g.clear();
      options.forEach(([id], i) => {
        const on = id === current();
        g.fillStyle(on ? 0x2b2419 : 0xefe3c2, 1).fillRoundedRect(x + segW * i, y, segW, segH, i === 0 ? { tl: 6, bl: 6, tr: 0, br: 0 } : { tl: 0, bl: 0, tr: 6, br: 6 });
        labels[i].setColor(on ? '#efe3c2' : INK);
      });
      g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(x, y, segW * 2, segH, 6);
    };
    options.forEach(([id], i) => {
      const zone = this.add.zone(x + segW * i + segW / 2, y + segH / 2, segW, segH).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        music.unlock();
        choose(id);
        draw();
      });
    });
    draw();
  }
}
