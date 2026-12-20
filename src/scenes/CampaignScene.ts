import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { campaignEdge, endCampaign, getCampaign, nextBattle, startCampaign, victories, type Campaign } from '../campaign';
import type { Side } from '../engine/types';
import { BATTLES, CAMPAIGN_STORY, PLANNED } from '../scenario/index';
import { addAnnihilationCheckbox, drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { FONT, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, panel } from '../ui/widgets';
import type { BattleOptions } from './BattleScene';

const X = 190;
const W = GAME_W - 2 * X;

/** Choose a side, then see the story and the score between battles. */
export class CampaignScene extends Phaser.Scene {
  constructor() {
    super('campaign');
  }

  create() {
    drawBackdrop(this);
    drawHeading(this, 'Campaign');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Forward, march!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('title'));

    const c = getCampaign();
    if (c) this.showProgress(c);
    else this.chooseSide();
  }

  private text(x: number, y: number, text: string, size: number, color = INK, style = '') {
    return this.add.text(x, y, text, { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: style, lineSpacing: 5 });
  }

  private chooseSide() {
    panel(this, X, 150, W, 400);
    this.text(GAME_W / 2, 190, 'Which side will you lead?', 30, INK, 'bold').setOrigin(0.5);
    this.text(
      GAME_W / 2,
      232,
      'You fight the battles in the order they happened. Win or lose, the war goes on to the next one, but a win brings extra troops to the battle after it. Your progress is saved in this browser.',
      18,
    )
      .setOrigin(0.5, 0)
      .setAlign('center')
      .setWordWrapWidth(W - 120);
    let annihilation = false;
    addAnnihilationCheckbox(this, GAME_W / 2, 510, () => annihilation, (on) => (annihilation = on));
    const pick = (side: Side) => {
      music.unlock();
      startCampaign(side, annihilation);
      this.scene.restart();
    };
    const bw = 390;
    makeButton(this, GAME_W / 2 - bw - 12, 390, bw, 80, 'Lead the Union', () => pick('union'), { fill: SIDE_COLORS.union.light, fontSize: 22 });
    makeButton(this, GAME_W / 2 + 12, 390, bw, 80, 'Lead the Confederacy', () => pick('confederate'), { fill: SIDE_COLORS.confederate.light, fontSize: 22 });
  }

  private showProgress(c: Campaign) {
    const next = nextBattle(c);

    // the war so far
    const gap = 8;
    const cw = Math.min(220, (GAME_W - 60 + gap) / BATTLES.length - gap);
    const x0 = (GAME_W + gap - BATTLES.length * (cw + gap)) / 2;
    BATTLES.forEach((b, i) => {
      const x = x0 + i * (cw + gap);
      const card = panel(this, x, 84, cw, 96);
      if (b === next) card.lineStyle(5, 0xd9a520, 1).strokeRoundedRect(x, 84, cw, 96, 8);
      const line = (y: number, text: string, size: number, color = INK, style = 'bold') => {
        const t = this.text(x + cw / 2, y, text, size, color, style).setOrigin(0.5);
        t.setScale(Math.min(1, (cw - 14) / t.width));
      };
      line(104, b.title, 18);
      line(128, b.date, 13, '#6b5d42', 'italic');
      line(156, b === next ? 'Next' : !(b.id in c.won) ? 'To come' : c.won[b.id] ? '★ Won' : '✕ Lost', 18);
    });

    panel(this, X, 196, W, 424);
    this.add.rectangle(X + 8, 204, W - 16, 50, SIDE_COLORS[c.side].main).setOrigin(0);
    const side = SIDE_COLORS[c.side].name + (c.annihilation ? ' annihilation' : '');
    this.text(GAME_W / 2, 229, next ? `${side} campaign: ${next.title}` : `${side} campaign complete`, 25, '#ffffff', 'bold').setOrigin(0.5);

    const body: string[] = [];
    if (next) {
      const before = BATTLES[BATTLES.indexOf(next) - 1];
      if (before) body.push(c.won[before.id] ? `${before.title} was a victory.` : `${before.title} was a defeat, but the war is not over.`);
      body.push(CAMPAIGN_STORY[next.id][c.side]);
      const edge = campaignEdge(c, next);
      if (edge) body.push(`★ ${edge.text}`);
    } else {
      const won = victories(c);
      body.push(`You won ${won} of ${BATTLES.length} battles.`);
      body.push(
        won === BATTLES.length
          ? 'An unbroken run of victories. The newspapers are calling for your promotion.'
          : won
            ? 'Some glory and some hard lessons. Your army is still in the field, and it trusts you.'
            : 'A hard start to the war. The men are still with you, and there will be other days.',
      );
      body.push(PLANNED.length ? 'The war is not over. More battles are planned, and your campaign will pick up from here when they arrive.' : 'The guns are quiet at last. However your battles went, the real war ended with the Union restored and slavery abolished.');
    }
    this.text(X + 36, 280, body.join('\n\n'), 18).setWordWrapWidth(W - 72);

    const restart = () => {
      endCampaign();
      this.scene.restart();
    };
    if (!next) {
      makeButton(this, GAME_W / 2 - 140, 546, 280, 56, 'New campaign', restart, { fontSize: 21 });
      return;
    }
    makeButton(
      this,
      GAME_W / 2 - 140,
      546,
      280,
      56,
      'March to battle',
      () => {
        music.unlock();
        const data: BattleOptions = { battle: next.id, mode: c.side, campaign: true, annihilation: c.annihilation };
        this.scene.start('battle', data);
      },
      { fontSize: 21 },
    );
    // starting over loses progress, so ask for a second click
    const x = GAME_W - 270;
    const y = GAME_H - 64;
    const first = makeButton(this, x, y, 240, 46, 'Start over', () => {
      first.destroy();
      makeButton(this, x, y, 240, 46, 'Erase progress? Click again', restart, { fontSize: 15 });
    });
  }
}
