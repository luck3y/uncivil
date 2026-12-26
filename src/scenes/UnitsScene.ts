import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { BASE_DAMAGE, CAPTURE_POINTS, DAMAGE_SCALE, PLUNGING, TERRAIN, UNIT_STATS } from '../engine/data';
import { gainsHeight, isBoat } from '../engine/rules';
import type { Side, Terrain, UnitType } from '../engine/types';
import { BATTLES } from '../scenario/index';
import { addSideTag, makeUnitFigure } from '../ui/figures';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { phoneBar, phoneScreen, PHONE_BOTTOM, PHONE_TOP, together, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls } from '../ui/musicToggle';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { drawSkulls, skullsWidth } from '../ui/skulls';
import { UNIT_GROUPS, UNIT_NOTES } from '../ui/unitNotes';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';
import { onAction } from '../ui/controls';

/** The list: a heading for each group, then its units. */
const ROWS: (string | { type: UnitType })[] = UNIT_GROUPS.flatMap((group) => [
  group,
  ...(Object.keys(UNIT_NOTES) as UnitType[]).filter((type) => UNIT_NOTES[type].group === group).map((type) => ({ type })),
]);
const TYPES = ROWS.flatMap((r) => (typeof r === 'string' ? [] : [r.type]));

const TOP = 76;
const HEIGHT = 568;
const DESKTOP_LIST = { x: 30, y: TOP, w: 290, h: HEIGHT, row: 36, visible: 15 };
/** What a phone shows of a unit at a time. */
const PARTS = ['Base stats', 'Damage', 'Use', 'Ground'] as const;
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
  if (type === 'dismounted') return 'Wherever there is cavalry, unless the rule Dismounted cavalry is off';
  if (type === 'ordnance') return 'The tutorial, and nearly every battle fought by the Ammunition rule';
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
  private phone: PhoneScreen | null = null;
  private at = DESKTOP_LIST;
  private part: (typeof PARTS)[number] = 'Base stats';
  private list: Phaser.GameObjects.Container | null = null;
  private page: Phaser.GameObjects.Container | null = null;
  private bar!: Scrollbar;

  create() {
    this.list = null;
    this.page = null;
    this.top = 0;
    const phone = (this.phone = phoneScreen(this));
    const h = PHONE_BOTTOM - PHONE_TOP;
    const LIST = (this.at = phone ? { x: phone.left + 10, y: PHONE_TOP, w: 380, h, row: (h - 28) / 9, visible: 9 } : DESKTOP_LIST);
    drawBackdrop(this, phone);
    if (!phone) drawHeading(this, 'Unit types');
    music.play('title');
    const options = addAudioControls(this, GAME_W - 134, 14, GAME_W - 150, 18, () => sfx.speak('Fix bayonets!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { button: !phone });
    panel(this, LIST.x, LIST.y, LIST.w, LIST.h);
    if (phone) {
      phoneBar(this, phone, 'Unit types', { label: 'Menu', w: 196, picture: 'back', go: () => this.scene.start('title') }, [{ label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) }]);
    } else panel(this, PAGE.x, TOP, PAGE.w, HEIGHT);
    // it shows only once the list is too long for its panel
    this.bar = makeScrollbar(this, LIST.x + LIST.w - (phone ? 50 : 42), LIST.y + 14, LIST.h - 28, {
      total: ROWS.length,
      visible: LIST.visible,
      drag: LIST.w,
      onScroll: (row) => {
        this.top = row;
        this.showList();
      },
    });
    if (!phone) makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));
    this.add
      .text(GAME_W / 2 + 152, GAME_H - 41, 'Every unit starts with 100 health, shown as 10. Damage shrinks as it loses health, and each star of cover cuts it further.', { ...lettering(16), color: '#fff8e0' })
      .setOrigin(0.5)
      .setStroke('#1b1712', 4)
      .setVisible(!phone);
    const step = (by: number) => this.choose(TYPES[(TYPES.indexOf(this.chosen) + by + TYPES.length) % TYPES.length]);
    onAction(this, 'up', () => step(-1));
    onAction(this, 'down', () => step(1));
    onAction(this, 'back', () => this.scene.start('title'));
    this.choose(this.chosen);
  }

  private choose(type: UnitType) {
    this.chosen = type;
    const row = ROWS.findIndex((r) => typeof r !== 'string' && r.type === type);
    if (row < this.top) this.bar.scrollTo(row);
    else if (row >= this.top + this.at.visible) this.bar.scrollTo(row - this.at.visible + 1);
    this.showList();
    this.showPage();
  }

  private showList() {
    this.list?.destroy();
    const c = (this.list = this.add.container(0, 0));
    const LIST = this.at;
    const big = !!this.phone;
    const w = LIST.w - (big ? 72 : ROWS.length > LIST.visible ? 54 : 28);
    ROWS.slice(this.top, this.top + LIST.visible).forEach((r, i) => {
      const x = LIST.x + 14;
      const y = LIST.y + 14 + i * LIST.row;
      if (typeof r === 'string') {
        c.add(big ? this.text(x + 4, y + 26, r, 20, FAINT, 'bold') : this.text(x + 4, y + 13, r, 14, FAINT, 'bold'));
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
      const fig = makeUnitFigure(this, r.type, 'union').setPosition(x + (big ? 38 : 26), y + LIST.row / 2).setScale(big ? 1.2 : 0.72);
      c.add([back, fig, this.text(x + (big ? 82 : 54), y + LIST.row / 2, UNIT_STATS[r.type].label, big ? 24 : 18, INK, on ? 'bold' : '').setOrigin(0, 0.5)]);
    });
  }

  private text(x: number, y: number, s: string, size = 16, color = INK, style = '') {
    return this.add.text(x, y, s, { ...lettering(size, style), color, lineSpacing: 3 });
  }

  /** The same for a phone: who it is on top, and one part of the rest at a time. */
  private showPhonePage(c: Phaser.GameObjects.Container, phone: PhoneScreen) {
    const type = this.chosen;
    const s = UNIT_STATS[type];
    const left = this.at.x + this.at.w + 34;
    const right = phone.right - 34;
    const w = right - left;
    const put = (x: number, y: number, label: string, size: number, color = INK, style = '') => {
      const t = this.text(x, y, label, size, color, style);
      c.add(t);
      return t;
    };
    const y0 = PHONE_TOP + 14;
    (['union', 'confederate'] as Side[]).forEach((side, k) => {
      const fig = this.add.container(left + 50 + k * 112, y0 + 62, [makeUnitFigure(this, type, side)]);
      addSideTag(this, fig, side);
      c.add(fig.setScale(2.1));
    });
    put(left + 230, y0 + 4, s.label, 32, INK, 'bold');
    const about = put(left + 230, y0 + 48, [s.description, UNIT_NOTES[type].also].filter(Boolean).join(' '), 20).setWordWrapWidth(w - 230);
    for (const size of [19, 18, 17]) if (about.height > 100) about.setFontSize(lettering(size).fontSize).setLineSpacing(1);
    const ty = y0 + 158;
    const tw = (w - 30) / PARTS.length;
    PARTS.forEach((part, i) =>
      c.add(
        makeButton(this, left + i * (tw + 10), ty, tw, 72, part === 'Use' ? 'How to use it' : part, () => {
          this.part = part;
          this.time.delayedCall(0, () => this.showPage());
        }, { look: part === this.part ? 'gold' : 'cream', fontSize: 23 }),
      ),
    );
    const top = ty + 92;
    const room = PHONE_BOTTOM - 14 - top;
    let end = top + room; // of the words, and so of the paper
    if (this.part === 'Base stats') {
      const half = w / 2 - 20;
      end = top + this.facts(type).length * 48;
      this.facts(type).forEach(([name, value], i) => {
        put(left, top + 6 + i * 48, name, 21, FAINT);
        put(left + half, top + 6 + i * 48, value, 21, INK, 'bold').setOrigin(1, 0);
      });
      put(left + half + 40, top + 6, 'Where you meet it', 22, INK, 'bold');
      put(left + half + 40, top + 46, seenIn(type), 20).setWordWrapWidth(half);
    } else if (this.part === 'Damage') {
      const rows = Math.ceil(TYPES.length / 2);
      const rowH = (room - 34) / rows;
      const cw = w / 2 - 24;
      [0, 1].forEach((n) => {
        const x = left + n * (cw + 48);
        put(x + cw - 120, top - 4, 'does', 18, FAINT).setOrigin(1, 0);
        put(x + cw, top - 4, 'takes', 18, FAINT).setOrigin(1, 0);
        TYPES.slice(n * rows, (n + 1) * rows).forEach((other, i) => {
          const y = top + 34 + (i + 0.5) * rowH;
          put(x, y, UNIT_STATS[other].label, 20).setOrigin(0, 0.5);
          put(x + cw - 120, y, damageRange(type, other), 20, INK, 'bold').setOrigin(1, 0.5);
          put(x + cw, y, damageRange(other, type), 20, INK, 'bold').setOrigin(1, 0.5);
        });
      });
    } else if (this.part === 'Use') {
      const tips = [...UNIT_NOTES[type].tips, 'Every unit starts with 100 health, shown as 10. Damage shrinks as it loses health, and each star of cover cuts it further.'];
      for (const size of [22, 21, 20, 19, 18, 17]) {
        const made: Phaser.GameObjects.Text[] = [];
        let y = top + 4;
        for (const tip of tips) {
          made.push(put(left, y, '•', size));
          const t = put(left + 24, y, tip, size).setWordWrapWidth(w - 24);
          made.push(t);
          y += t.height + 10;
        }
        end = y;
        if (y - 10 <= top + room || size === 17) break;
        made.forEach((t) => t.destroy());
      }
    } else {
      const ground = (Object.keys(TERRAIN) as Terrain[]).filter((t) => t !== 'objective');
      const cols = 3;
      const rows = Math.ceil(ground.length / cols);
      const cw = (w - (cols - 1) * 40) / cols;
      const rowH = (room - 30) / rows;
      for (let n = 0; n < cols; n++) {
        const x = left + n * (cw + 40);
        put(x + cw - 70, top - 4, 'cover', 17, FAINT).setOrigin(1, 0);
        put(x + cw, top - 4, 'cost', 17, FAINT).setOrigin(1, 0);
        ground.slice(n * rows, (n + 1) * rows).forEach((t, i) => {
          const y = top + 28 + (i + 0.5) * rowH;
          const info = TERRAIN[t];
          const cost = info.cost[type];
          const can = Number.isFinite(cost);
          const skulls = info.trap ? skullsWidth(info.trap) + 3 : 0;
          const stars = put(x + cw - 70 - skulls, y, info.trap ? '-' : info.defense ? '★'.repeat(info.defense) : '–', 19, info.trap ? '#b01c10' : '#a0701a').setOrigin(1, 0.5);
          if (info.trap) c.add(drawSkulls(this, x + cw - 70 - skulls + 3, y, info.trap));
          const name = put(x, y, info.label, 20, can ? INK : FAINT).setOrigin(0, 0.5);
          name.setScale(Math.min(1, (cw - 80 - stars.width - skulls) / name.width));
          put(x + cw, y, can ? String(cost) : 'no', 20, can ? INK : FAINT, can ? 'bold' : '').setOrigin(1, 0.5);
        });
      }
    }
    c.addAt(together(this, () => panel(this, left - 24, PHONE_TOP, w + 48, Math.min(end + 14, PHONE_BOTTOM) - PHONE_TOP)), 0);
  }

  /** A unit's numbers, by name. */
  private facts(type: UnitType): [string, string][] {
    const s = UNIT_STATS[type];
    const reach = s.minRange === s.maxRange ? `${s.maxRange}` : `${s.minRange}-${s.maxRange}`;
    const far = s.maxRange === 0 ? 'Cannot fire' : s.maxRange === 1 ? 'Next to it only' : gainsHeight(type) && !isBoat({ type }) ? `${reach}, ${s.maxRange + 1} on a hill` : `${reach} tiles`;
    return [
      ['Movement', `${s.move} a turn`],
      ['Range', far],
      ['Move and fire', s.maxRange ? yesNo(!s.indirect) : 'No'],
      ['Fires back', s.maxRange ? yesNo(!s.indirect) : 'No'],
      ['Takes objectives', s.canCapture ? `In ${CAPTURE_POINTS / 10} turns or more` : 'No'],
    ];
  }

  /** The chosen unit: both sides' figures, what it is for, its numbers, how to use it, and where it can go. */
  private showPage() {
    this.page?.destroy();
    const c = (this.page = this.add.container(0, 0));
    if (this.phone) return this.showPhonePage(c, this.phone);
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
    heading(left, y0, 260, 'Base stats');
    this.facts(type).forEach(([name, value], i) => {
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
    const gy = TOP + 434; // where the part about the ground starts
    const step = Math.min(19, (gy - 6 - y0 - 28) / TYPES.length);
    TYPES.forEach((other, i) => {
      const y = y0 + 28 + i * step;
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
      // all as high as each other: every second name stands lower, so that each has twice the room
      const name = put(cx, gy + (i % 2 ? 46 : 28), info.label, 11, can ? INK : FAINT, 'bold').setOrigin(0.5, 0);
      name.setScale(Math.min(1, (2 * col - 5) / name.width), 1);
      if (i % 2 === 0) c.add(this.add.rectangle(cx, gy + 44, 1, 20, RULE, 0.5).setOrigin(0.5, 0));
      if (info.trap) {
        const w = skullsWidth(info.trap, 1);
        put(cx - w / 2 + 2, gy + 66, '-', 14, '#b01c10').setOrigin(1, 0);
        c.add(drawSkulls(this, cx - w / 2 + 3, gy + 74, info.trap, 1));
      } else put(cx, gy + 66, info.defense ? '★'.repeat(info.defense) : '–', info.defense > 2 ? 11 : 14, '#a0701a').setOrigin(0.5, 0);
      put(cx, gy + 88, can ? String(cost) : 'no', 15, can ? INK : FAINT, can ? 'bold' : '').setOrigin(0.5, 0);
    });
  }
}
