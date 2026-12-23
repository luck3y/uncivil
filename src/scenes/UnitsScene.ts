import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { BASE_DAMAGE, CAPTURE_POINTS, DAMAGE_SCALE, PLUNGING, TERRAIN, UNIT_STATS } from '../engine/data';
import { gainsHeight, isBoat } from '../engine/rules';
import type { Side, Terrain, UnitType } from '../engine/types';
import { BATTLES } from '../scenario/index';
import { addSideTag, makeUnitFigure } from '../ui/figures';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { UNIT_GROUPS, UNIT_NOTES } from '../ui/unitNotes';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';

/** The list: a heading for each group, then its units. */
const ROWS: (string | { type: UnitType })[] = UNIT_GROUPS.flatMap((group) => [
  group,
  ...(Object.keys(UNIT_NOTES) as UnitType[]).filter((type) => UNIT_NOTES[type].group === group).map((type) => ({ type })),
]);
const TYPES = ROWS.flatMap((r) => (typeof r === 'string' ? [] : [r.type]));

const TOP = 76;
const HEIGHT = 568;
const LIST = { x: 30, w: 290, row: 36, visible: 15 };
const PAGE = { x: 334, w: 916 };
const FAINT = '#6b5d42';
const RULE = 0x8b7d5a;

/** Percent of a full-strength defender's strength that a full-strength attacker takes off, lowest and highest luck. */
function damageRange(attacker: UnitType, defender: UnitType): string {
  const base = BASE_DAMAGE[attacker][defender];
  if (!base) return '–';
  // on open ground: fields, or the water for a ship
  const stars = TERRAIN[isBoat({ type: defender }) ? 'water' : 'plain'].defense;
  const cover = (100 - Math.max(0, stars - (attacker === 'mortar' ? PLUNGING : 0)) * 10) / 100;
  const hit = (luck: number) => Math.floor((base + luck) * DAMAGE_SCALE * cover);
  return `${hit(0)}-${hit(9)}%`;
}

const yesNo = (b: boolean) => (b ? 'Yes' : 'No');

/** The battles a kind of unit is in. */
function seenIn(type: UnitType): string {
  const names = BATTLES.filter((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].some((u) => u.type === type)).map((b) => b.title);
  if (!names.length) return 'The tutorial, and some random battles';
  if (names.length === BATTLES.length) return 'Every battle';
  return names.length > 5 ? `${names.length} of the ${BATTLES.length} battles` : names.join(', ');
}

/** Every kind of unit in a list, and a page about the one chosen, worked out from the rules themselves. */
export class UnitsScene extends Phaser.Scene {
  constructor() {
    super('units');
  }

  /** Kept while the game is open, so the screen comes back where it was left. */
  private chosen: UnitType = TYPES[0];
  private top = 0;
  private list: Phaser.GameObjects.Container | null = null;
  private page: Phaser.GameObjects.Container | null = null;
  private bar!: Scrollbar;

  create() {
    this.list = null;
    this.page = null;
    this.top = 0;
    drawBackdrop(this);
    drawHeading(this, 'Units');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Fix bayonets!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    panel(this, LIST.x, TOP, LIST.w, HEIGHT);
    panel(this, PAGE.x, TOP, PAGE.w, HEIGHT);
    // it shows only once the list is too long for its panel
    this.bar = makeScrollbar(this, LIST.x + LIST.w - 32, TOP + 14, HEIGHT - 28, {
      total: ROWS.length,
      visible: LIST.visible,
      slim: true,
      drag: LIST.w,
      onScroll: (row) => {
        this.top = row;
        this.showList();
      },
    });
    makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    this.add
      .text(GAME_W / 2 + 152, GAME_H - 41, 'Every unit starts at strength 100, shown as 10. Damage shrinks as it loses strength, and each star of cover cuts it further.', { ...lettering(16), color: '#fff8e0' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 4);
    const step = (by: number) => this.choose(TYPES[(TYPES.indexOf(this.chosen) + by + TYPES.length) % TYPES.length]);
    this.input.keyboard?.on('keydown-UP', () => step(-1));
    this.input.keyboard?.on('keydown-DOWN', () => step(1));
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('title'));
    this.choose(this.chosen);
  }

  private choose(type: UnitType) {
    this.chosen = type;
    const row = ROWS.findIndex((r) => typeof r !== 'string' && r.type === type);
    if (row < this.top) this.bar.scrollTo(row);
    else if (row >= this.top + LIST.visible) this.bar.scrollTo(row - LIST.visible + 1);
    this.showList();
    this.showPage();
  }

  private showList() {
    this.list?.destroy();
    const c = (this.list = this.add.container(0, 0));
    const w = LIST.w - (ROWS.length > LIST.visible ? 54 : 28);
    ROWS.slice(this.top, this.top + LIST.visible).forEach((r, i) => {
      const x = LIST.x + 14;
      const y = TOP + 14 + i * LIST.row;
      if (typeof r === 'string') {
        c.add(this.text(x + 4, y + 13, r, 14, FAINT, 'bold'));
        c.add(this.add.rectangle(x, y + LIST.row - 3, w, 1, RULE).setOrigin(0));
        return;
      }
      const on = r.type === this.chosen;
      const back = this.add.rectangle(x, y + 1, w, LIST.row - 2, 0xf0b92c, 1).setOrigin(0).setAlpha(on ? 0.75 : 0.001).setInteractive({ useHandCursor: true });
      back.on('pointerover', () => on || back.setAlpha(0.25));
      back.on('pointerout', () => on || back.setAlpha(0.001));
      onTap(back, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.choose(r.type);
      });
      const fig = makeUnitFigure(this, r.type, 'union').setPosition(x + 26, y + LIST.row / 2).setScale(0.72);
      c.add([back, fig, this.text(x + 54, y + LIST.row / 2, UNIT_STATS[r.type].label, 18, INK, on ? 'bold' : '').setOrigin(0, 0.5)]);
    });
  }

  private text(x: number, y: number, s: string, size = 16, color = INK, style = '') {
    return this.add.text(x, y, s, { ...lettering(size, style), color, lineSpacing: 3 });
  }

  /** The chosen unit: both sides' figures, what it is for, its numbers, how to use it, and where it can go. */
  private showPage() {
    this.page?.destroy();
    const c = (this.page = this.add.container(0, 0));
    const type = this.chosen;
    const s = UNIT_STATS[type];
    const left = PAGE.x + 26;
    const right = PAGE.x + PAGE.w - 26;
    const put = (x: number, y: number, label: string, size?: number, color?: string, style?: string) => {
      const t = this.text(x, y, label, size, color, style);
      c.add(t);
      return t;
    };
    const heading = (x: number, y: number, w: number, label: string) => {
      put(x, y, label, 16, INK, 'bold');
      c.add(this.add.rectangle(x, y + 23, w, 1, RULE).setOrigin(0));
    };

    (['union', 'confederate'] as Side[]).forEach((side, k) => {
      const fig = this.add.container(left + 54 + k * 112, TOP + 66, [makeUnitFigure(this, type, side)]);
      addSideTag(this, fig, side);
      c.add(fig.setScale(2));
      put(left + 54 + k * 112, TOP + 116, SIDE_COLORS[side].name, 13, FAINT).setOrigin(0.5, 0);
    });
    put(left + 240, TOP + 22, s.label, 30, INK, 'bold');
    put(left + 240, TOP + 62, [s.description, UNIT_NOTES[type].also].filter(Boolean).join(' '), 17).setWordWrapWidth(right - left - 240);

    // --- its numbers ---
    const y0 = TOP + 150;
    const reach = s.minRange === s.maxRange ? `${s.maxRange}` : `${s.minRange}-${s.maxRange}`;
    const far = s.maxRange === 0 ? 'Cannot fire' : s.maxRange === 1 ? 'Next to it only' : gainsHeight(type) && !isBoat({ type }) ? `${reach}, ${s.maxRange + 1} on a hill` : `${reach} tiles`;
    heading(left, y0, 260, 'In numbers');
    const facts: [string, string][] = [
      ['Movement', `${s.move} a turn`],
      ['Range', far],
      ['Move and fire', s.maxRange ? yesNo(!s.indirect) : 'No'],
      ['Fires back', s.maxRange ? yesNo(!s.indirect) : 'No'],
      ['Takes objectives', s.canCapture ? `In ${CAPTURE_POINTS / 10} turns or more` : 'No'],
    ];
    facts.forEach(([name, value], i) => {
      put(left, y0 + 32 + i * 23, name, 15, FAINT);
      put(left + 260, y0 + 32 + i * 23, value, 15, INK, 'bold').setOrigin(1, 0);
    });
    heading(left, y0 + 164, 260, 'Where you meet it');
    put(left, y0 + 194, seenIn(type), 15).setWordWrapWidth(260);

    // --- damage both ways ---
    const dx = left + 296;
    heading(dx, y0, 280, 'Damage in the open');
    put(dx + 210, y0 + 3, 'does', 13, FAINT).setOrigin(1, 0);
    put(dx + 280, y0 + 3, 'takes', 13, FAINT).setOrigin(1, 0);
    TYPES.forEach((other, i) => {
      const y = y0 + 30 + i * 19;
      put(dx, y, UNIT_STATS[other].label, 14);
      put(dx + 210, y, damageRange(type, other), 14, INK, 'bold').setOrigin(1, 0);
      put(dx + 280, y, damageRange(other, type), 14, INK, 'bold').setOrigin(1, 0);
    });

    // --- how to use it ---
    const tx = dx + 316;
    heading(tx, y0, right - tx, 'How to use it');
    let ty = y0 + 32;
    for (const tip of UNIT_NOTES[type].tips) {
      put(tx, ty, '•', 15);
      ty += put(tx + 14, ty, tip, 15).setWordWrapWidth(right - tx - 14).height + 7;
    }

    // --- the ground ---
    const gy = TOP + 434;
    heading(left, gy, right - left, 'Ground');
    const ground = (Object.keys(TERRAIN) as Terrain[]).filter((t) => t !== 'objective');
    const col = (right - left - 96) / ground.length;
    put(left, gy + 66, 'Cover', 14, FAINT);
    put(left, gy + 88, 'Cost to enter', 14, FAINT);
    ground.forEach((t, i) => {
      const cx = left + 96 + i * col + col / 2;
      const info = TERRAIN[t];
      const cost = info.cost[type];
      const can = Number.isFinite(cost);
      const name = put(cx, gy + 29, info.label.replace(' ', '\n'), 12, can ? INK : FAINT, 'bold').setOrigin(0.5, 0).setAlign('center');
      name.setScale(Math.min(1, (col - 3) / name.width));
      put(cx, gy + 66, info.defense ? '★'.repeat(info.defense) : '–', 14, '#a0701a').setOrigin(0.5, 0);
      put(cx, gy + 88, can ? String(cost) : 'no', 15, can ? INK : FAINT, can ? 'bold' : '').setOrigin(0.5, 0);
    });
  }
}
