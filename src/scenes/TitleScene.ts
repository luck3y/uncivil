import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { canSpeak, onVoicesChanged } from '../audio/speech';
import { getCampaign, nextBattle } from '../campaign';
import { TUTORIAL } from '../scenario/index';
import { addAudioControls, addToggle, BTN_W } from '../ui/musicToggle';
import { openSaveMenu, takeRequest } from '../ui/saveMenu';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import type { Unit, UnitType, Side } from '../engine/types';
import { makeUnitCounter } from '../ui/draw';
import { loadEffects } from '../ui/effects';
import { loadSoldiers } from '../ui/figures';
import { loadPortraits } from '../ui/portraits';
import { loadMedals } from '../ui/medal';
import { loadMoments } from '../ui/storyScene';
import { loadMapTiles } from '../ui/mapart';
import { addHistoricalCheckbox, drawBackdrop, drawTitle, loadBackdrop } from '../ui/menu';
import { getDialogVoice, getUnitStyle, setDialogVoice, setUnitStyle, type DialogVoice, type UnitStyle } from '../ui/settings';
import { loadInterface, makeButton, panel, stretched } from '../ui/widgets';
import { openBugReport, VERSION_LABEL } from '../ui/bugReport';
import { resumeBattle, startBattle, waitingBattle } from './resume';

const sampleVoice = () => sfx.speak('Form line of battle! Skirmishers, forward!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 });

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  preload() {
    loadMapTiles(this);
    loadSoldiers(this);
    loadEffects(this);
    loadMoments(this);
    loadMedals(this);
    loadPortraits(this);
    loadBackdrop(this);
    loadInterface(this);
  }

  create() {
    drawBackdrop(this);

    drawTitle(this, 96, 4);
    const waiting = waitingBattle(this)?.progress;
    if (waiting) {
      makeButton(this, 850, 124, 324, 64, `Resume battle\n${waiting.title}, ${waiting.turn}`, () => {
        music.unlock();
        resumeBattle(this);
      }, { fontSize: 18, look: 'gold' });
    }
    this.add
      .text(612, 128, 'Battles of the\nAmerican Civil War', { ...lettering(28), color: '#efe3c2', lineSpacing: 2 })
      .setOrigin(0, 0.5)
      .setStroke('#1b1712', 5);

    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, sampleVoice);
    addToggle(this, GAME_W - 134 - 2 * (BTN_W + 8), 50, null, () => 'Save / Load', () => openSaveMenu(this));
    addToggle(this, GAME_W - 134 - (BTN_W + 8), 50, null, () => 'Report a bug', () => {
      // the box is a web page form over the game; the game takes no clicks or keys while it is open
      this.input.enabled = false;
      this.input.keyboard?.disableGlobalCapture();
      openBugReport(() => {
        this.input.enabled = true;
        this.input.keyboard?.enableGlobalCapture();
      });
    });
    // a battle's Save button brings the battle here to be saved
    if (takeRequest()) openSaveMenu(this);
    this.add
      .text(GAME_W - 16, 86, 'Click anywhere to start the sound', { ...lettering(12), color: '#fff8e0' })
      .setOrigin(1, 0)
      .setStroke('#1b1712', 3)
      .setName('musicHint');
    this.input.once('pointerdown', () => this.children.getByName('musicHint')?.destroy());

    const start = (scene: string) => {
      music.unlock();
      this.scene.start(scene);
    };
    const c = getCampaign();
    const next = c && nextBattle(c);
    const progress = c ? `\n${c.side ? SIDE_COLORS[c.side].name : 'Computer'} campaign: ${next ? `next is ${next.title}.` : 'complete.'}` : '';
    this.addCard(0, 'Tutorial', 'New here? Defend Fort Sumter and learn to move, fight and use artillery.', 'Start the tutorial', () => {
      music.unlock();
      startBattle(this, { battle: TUTORIAL.id, mode: 'union' });
    });
    this.addCard(1, 'Campaign', `Lead one side through the war, or watch the computer play both.${progress}`, c ? 'Continue campaign' : 'Start a campaign', () => start('campaign'));
    this.addCard(2, 'Select battle', 'Fight any battle from either side, play a friend on the same screen, or watch the computer.', 'Choose a battle', () => start('select'));

    addHistoricalCheckbox(this, GAME_W / 2, 466);
    this.buildStyleToggle();
    this.buildVoiceToggle();
    makeButton(this, 934, 494, 240, 50, 'Gallery', () => start('gallery'), { fontSize: 19 });
    makeButton(this, 934, 554, 240, 50, 'Achievements', () => start('achievements'), { fontSize: 19 });
    makeButton(this, 934, 614, 240, 50, 'Units', () => start('units'), { fontSize: 19 });

    this.add.rectangle(0, GAME_H - 36, GAME_W, 28, 0x1b1712, 0.7).setOrigin(0);
    this.add
      .text(
        GAME_W / 2,
        GAME_H - 22,
        'Leaders and units are historical; dialog is dramatized. Maps, soldiers and portraits made with PixelLab. Newspaper pictures from Wikimedia Commons.',
        { ...lettering(14), color: '#fff8e0' },
      )
      .setOrigin(0.5);
    this.add.text(GAME_W - 14, GAME_H - 22, VERSION_LABEL, { ...lettering(13), color: '#cfc3a4' }).setOrigin(1, 0.5);
  }

  /** One of the three ways to play. */
  private addCard(i: number, title: string, text: string, button: string, go: () => void) {
    const w = 340;
    const h = 236;
    const x = (GAME_W - w) / 2 + (i - 1) * (w + 24);
    const y = 206;
    panel(this, x, y, w, h);
    this.add.text(x + w / 2, y + 34, title, { ...lettering(28, 'bold'), color: INK }).setOrigin(0.5);
    this.add
      .text(x + w / 2, y + 62, text, { ...lettering(16), color: INK, align: 'center', lineSpacing: 3 })
      .setOrigin(0.5, 0)
      .setWordWrapWidth(w - 44);
    makeButton(this, x + 24, y + h - 72, w - 48, 50, button, go, { fontSize: 19 });
  }

  /** Modern / Traditional unit style switch with a live preview of all six units. */
  private buildStyleToggle() {
    const y = 496;
    const w = 540;
    const x = (GAME_W - w) / 2;
    panel(this, x, y, w, 128, 0.92);
    this.add.text(x + 22, y + 18, 'Unit style', { ...lettering(17, 'bold'), color: INK });

    let preview: Phaser.GameObjects.Container | null = null;
    const caption = this.add.text(x + 22, y + 42, '', { ...lettering(13), color: '#6b5d42' });

    const render = () => {
      const cur = getUnitStyle();
      caption.setText(cur === 'modern' ? 'Soldiers, horsemen and guns.' : 'NATO-style wargame counters.');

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
    const y = 630;
    const w = 540;
    const h = 48; // 8 pixels between the switch and the plate's edge, above and below
    const x = (GAME_W - w) / 2;
    const box = this.add.container(0, 0);
    box.add([panel(this, x, y, w, h, 0.92), this.add.text(x + 22, y + h / 2, 'Dialog voices', { ...lettering(17, 'bold'), color: INK }).setOrigin(0, 0.5)]);
    const redraw = this.addChoice<DialogVoice>(x + w - 22, y + 8, [['mumble', 'Mumbling'], ['speech', 'Speech']], getDialogVoice, (id) => {
      setDialogVoice(id);
      sampleVoice();
    }, box);
    // Only where the browser has a voice to speak with; the list of voices may arrive after the screen is up.
    const show = () => {
      const on = canSpeak();
      box.setVisible(on);
      for (const o of box.list) if (o.input) o.input.enabled = on;
      redraw();
    };
    show();
    const stop = onVoicesChanged(show);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stop();
      sfx.hush();
    });
  }

  /** A two-way switch whose right edge is at `right`, put in `into` if given. Returns a way to redraw it. */
  private addChoice<T extends string>(right: number, y: number, options: [T, string][], current: () => T, choose: (id: T) => void, into?: Phaser.GameObjects.Container): () => void {
    const segW = 130;
    const segH = 32;
    const x = right - segW * 2;
    const g = this.add.graphics();
    const art = options.map((_o, i) => [stretched(this, 'cream', x + segW * i, y, segW, segH), stretched(this, 'brown', x + segW * i, y, segW, segH)]);
    const labels = options.map(([, label], i) =>
      this.add
        .text(x + segW * i + segW / 2, y + segH / 2, label, { ...lettering(15, 'bold'), color: INK })
        .setOrigin(0.5),
    );
    const draw = () => {
      g.clear();
      options.forEach(([id], i) => {
        const on = id === current();
        art[i][0]?.setVisible(!on);
        art[i][1]?.setVisible(on);
        if (!art[i][0]) g.fillStyle(on ? 0x2b2419 : 0xefe3c2, 1).fillRoundedRect(x + segW * i, y, segW, segH, i === 0 ? { tl: 6, bl: 6, tr: 0, br: 0 } : { tl: 0, bl: 0, tr: 6, br: 6 });
        labels[i].setColor(on ? '#efe3c2' : INK);
      });
      if (!art[0][0]) g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(x, y, segW * 2, segH, 6);
    };
    const zones = options.map(([id], i) => {
      const zone = this.add.zone(x + segW * i + segW / 2, y + segH / 2, segW, segH).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        music.unlock();
        choose(id);
        draw();
      });
      return zone;
    });
    into?.add([g, ...art.flat().filter((a) => !!a), ...labels, ...zones]);
    draw();
    return draw;
  }
}
