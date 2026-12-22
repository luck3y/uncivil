import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { BASE_DAMAGE, CAPTURE_POINTS, DAMAGE_SCALE, TERRAIN, UNIT_STATS } from '../engine/data';
import type { Side, Terrain, UnitType } from '../engine/types';
import { addSideTag, makeUnitFigure } from '../ui/figures';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { lettering, GAME_H, GAME_W, INK } from '../ui/theme';
import { makeButton, panel } from '../ui/widgets';

/** The field arms, which every card's damage list is against. */
const TYPES: UnitType[] = ['infantry', 'cavalry', 'artillery', 'horse', 'sharpshooter'];
/** The kinds of unit on each page: the field arms, then the special troops. */
const PAGES: UnitType[][] = [TYPES, ['engineer', 'signal', 'ironclad', 'gunboat']];
const CARD_W = 236;
const CARD_H = 380;
const FAINT = '#6b5d42';
/** Damage on open fields, where a full-strength defender has one star of cover. */
const FIELDS: Terrain = 'plain';

/** Percent of a full-strength defender's strength that a full-strength attacker takes off, lowest and highest luck. */
function damageRange(attacker: UnitType, defender: UnitType): [number, number] {
  const cover = (100 - TERRAIN[FIELDS].defense * 10) / 100;
  const hit = (luck: number) => Math.floor((BASE_DAMAGE[attacker][defender] + luck) * DAMAGE_SCALE * cover);
  return [hit(0), hit(9)];
}

const yesNo = (b: boolean) => (b ? 'Yes' : 'No');

/** Every kind of unit and what it can do, worked out from the rules themselves. */
export class UnitsScene extends Phaser.Scene {
  constructor() {
    super('units');
  }

  private page = 0;

  init(data: { page?: number }) {
    this.page = data.page ?? 0;
  }

  create() {
    const types = PAGES[this.page];
    drawBackdrop(this);
    drawHeading(this, 'Units');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Fix bayonets!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    const left = 30 + ((TYPES.length - types.length) * (CARD_W + 10)) / 2;
    types.forEach((type, i) => this.card(type, left + i * (CARD_W + 10), 70));
    this.terrainTable(30, 458, 1220, 184, types);
    makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    const next = (this.page + 1) % PAGES.length;
    makeButton(this, 200, GAME_H - 64, 160, 46, next ? 'Special troops' : 'Field arms', () => this.scene.restart({ page: next }));
    this.add
      .text(GAME_W / 2 + 175, GAME_H - 41, 'Every unit starts at strength 100, shown as 10. Damage shrinks as it loses strength, and each star of cover cuts it further.', { ...lettering(16), color: '#fff8e0' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 4);
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('title'));
  }

  private text(x: number, y: number, s: string, size = 16, color = INK, style = '') {
    return this.add.text(x, y, s, { ...lettering(size, style), color, lineSpacing: 2 });
  }

  /** One kind of unit: both sides' figures, what it is for, and its numbers. */
  private card(type: UnitType, x: number, y: number) {
    const w = CARD_W;
    const h = CARD_H;
    const s = UNIT_STATS[type];
    panel(this, x, y, w, h);
    const label = this.text(x + w / 2, y + 14, s.label, 20, INK, 'bold').setOrigin(0.5, 0);
    label.setScale(Math.min(1, (w - 28) / label.width));
    (['union', 'confederate'] as Side[]).forEach((side, k) => {
      const fig = this.add.container(x + w / 2 - 30 + k * 60, y + 64, [makeUnitFigure(this, type, side)]);
      addSideTag(this, fig, side);
      fig.setScale(1.1);
    });
    this.text(x + 14, y + 94, s.description, 11, FAINT).setWordWrapWidth(w - 28);

    const reach = s.minRange === s.maxRange ? `${s.maxRange}` : `${s.minRange}-${s.maxRange}`;
    const far = s.maxRange === 0 ? 'Cannot fire' : s.maxRange === 1 ? 'Next to it only' : s.guns && Number.isFinite(TERRAIN.hill.cost[type]) ? `${reach}, ${s.maxRange + 1} on a hill` : `${reach} tiles`;
    const rows: [string, string][] = [
      ['Movement', `${s.move} a turn`],
      ['Range', far],
      ['Move and fire', s.maxRange ? yesNo(!s.indirect) : 'No'],
      ['Fires back', s.maxRange ? yesNo(!s.indirect) : 'No'],
      ['Takes objectives', s.canCapture ? `Yes, ${CAPTURE_POINTS} a turn` : 'No'],
    ];
    let ty = y + 158;
    for (const [name, value] of rows) {
      this.text(x + 14, ty, name, 13, INK, 'bold');
      const v = this.text(x + 128, ty, value, 13);
      v.setScale(Math.min(1, (w - 140) / v.width));
      ty += 18;
    }
    this.add.rectangle(x + 14, ty + 4, w - 28, 1, 0x8b7d5a).setOrigin(0);
    this.text(x + 14, ty + 10, 'Damage against, in fields', 13, INK, 'bold');
    ty += 30;
    for (const target of TYPES) {
      const [lo, hi] = damageRange(type, target);
      this.text(x + 24, ty, UNIT_STATS[target].label, 13);
      this.text(x + w - 14, ty, `${lo}-${hi}%`, 13, INK, 'bold').setOrigin(1, 0);
      ty += 17;
    }
  }

  /** What each kind of ground costs to cross and how much cover it gives. */
  private terrainTable(x: number, y: number, w: number, h: number, types: UnitType[]) {
    panel(this, x, y, w, h);
    const ground = (Object.keys(TERRAIN) as Terrain[]).filter((t) => t !== 'objective');
    const left = x + 150;
    const col = (w - 170) / ground.length;
    const rowY = [0, 1, 2, 3, 4, 5].map((i) => y + 48 + i * 21);
    this.text(x + 20, y + 12, 'Ground', 18, INK, 'bold');
    this.text(x + 20, y + 34, 'cost to enter', 12, FAINT);
    ['Cover', ...types.map((t) => UNIT_STATS[t].label)].forEach((label, i) => this.text(x + 20, rowY[i], label, 14, INK, 'bold'));
    ground.forEach((t, i) => {
      const cx = left + i * col + col / 2;
      const info = TERRAIN[t];
      const name = this.text(cx, y + 18, info.label, 13, INK, 'bold').setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(col - 4);
      name.setScale(Math.min(1, (col - 4) / name.width));
      this.text(cx, rowY[0], info.defense ? '★'.repeat(info.defense) : '–', 15, '#a0701a').setOrigin(0.5, 0);
      types.forEach((type, k) => {
        const cost = info.cost[type];
        this.text(cx, rowY[k + 1], Number.isFinite(cost) ? String(cost) : 'no', 15, Number.isFinite(cost) ? INK : FAINT).setOrigin(0.5, 0);
      });
    });
  }
}
