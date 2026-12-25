// The timeline of the war: a row for each army, 1861 to 1865 from left to right, and a bar for each campaign, so that
// it shows which of them were going on at the same time.

import * as Phaser from 'phaser';
import { battlesOf, campaignOf, lockedBy, nextBattle, warSoFar } from '../campaign';
import { battlesIn, plansFor, WAR, whenFought, type Plan } from '../scenario/campaigns';
import { comingSoon } from '../scenario/openPlans';
import type { Side } from '../engine/types';
import { sfx } from '../audio/sfx';
import { GAME_W, INK, INK_NUM, lettering, PAPER } from './theme';
import { onTap, touching } from './touch';

/** The months shown, from January 1861: until the middle of 1865. */
const MONTHS = 54;
const YEARS = [1861, 1862, 1863, 1864, 1865];

/** What a bar says of its campaign besides its number: finished, how far it has got, or locked. */
function mark(plan: Plan, side: Side): string {
  if (comingSoon(plan.id)) return 'soon';
  const c = plan.id === WAR ? warSoFar(side) : campaignOf(plan.id);
  if (!c) return lockedBy(plan.id) ? 'locked' : '';
  const mine = battlesOf(c);
  return nextBattle(c) ? `${mine.filter((b) => c.results[b.id]).length}/${mine.length}` : '★';
}

/** Draw the timeline of a side's campaigns in a box at x, y. The bar of `picked` is gold; a click on one picks it. Pointing at the mark of a battle
 * names it (with a mouse only: the marks are too fine for a finger, whose tap opens the campaign). `k` is how large the lettering is. */
export function drawTimeline(scene: Phaser.Scene, x: number, y: number, w: number, h: number, side: Side, picked: string, pick: (id: string) => void, k = 1): Phaser.GameObjects.Container {
  const box = scene.add.container(0, 0);
  const plans = plansFor(side);
  const rows = [...new Set(plans.map((p) => p.army))];
  const head = 26 * k;
  const foot = 30 * k;
  const names = 156 * k;
  const left = x + names;
  const month = (w - names) / MONTHS;
  const rowH = (h - head - foot) / rows.length;
  const g = scene.add.graphics();
  box.add(g);
  const words = scene.add.text(10, 7, '', { ...lettering(15), color: INK, lineSpacing: 2 });
  const paper = scene.add.rectangle(0, 0, 10, 10, PAPER).setOrigin(0).setStrokeStyle(2, INK_NUM);
  const tip = scene.add.container(0, 0, [paper, words]).setVisible(false);
  /** Name what is marked near the pointer, on the bar whose top is at `top`. */
  const name = (marks: { at: number; says: string }[], px: number, top: number) => {
    const near = marks.filter((m) => Math.abs(m.at - px) <= 5).sort((a, b) => a.at - b.at);
    if (!near.length || touching()) return void tip.setVisible(false);
    words.setText(near.map((m) => m.says).join('\n'));
    paper.setSize(words.width + 20, words.height + 14);
    // over the bar, or under it if there is no room
    const over = top - paper.height - 12;
    tip.setPosition(Phaser.Math.Clamp(px - paper.width / 2, 8, GAME_W - paper.width - 8), over < 8 ? top + 50 : over).setVisible(true);
  };
  const text = (tx: number, ty: number, words: string, size: number, color = INK, style = '') => {
    const t = scene.add.text(tx, ty, words, { ...lettering(size * k, style), color });
    box.add(t);
    return t;
  };
  rows.forEach((_, i) => i % 2 || g.fillStyle(0xe0d1a8, 0.6).fillRect(x, y + head + i * rowH, w, rowH));
  g.lineStyle(1, 0x8b7d5a, 0.8);
  YEARS.forEach((year, i) => {
    const at = left + i * 12 * month;
    g.lineBetween(at, y, at, y + h - foot);
    text(at + 5 * k, y + 2, `${year}`, 16, '#6b5d42', 'bold');
  });
  rows.forEach((army, i) => {
    const cy = y + head + (i + 0.5) * rowH;
    const t = text(x + 6, cy, army, 15, INK, 'bold').setOrigin(0, 0.5);
    t.setScale(Math.min(1, (names - 12) / t.width));
    for (const plan of plans.filter((p) => p.army === army)) {
      const all = battlesIn(plan.id);
      const when = (b: (typeof all)[number]) => left + whenFought(b) * month;
      const x0 = when(all[0]) - 3;
      const bw = Math.max(when(all[all.length - 1]) + 3 - x0, 30 * k);
      const bh = Math.min(rowH - 8, 30 * k);
      const locked = comingSoon(plan.id) || !!lockedBy(plan.id);
      const c = plan.id === WAR ? warSoFar(side) : campaignOf(plan.id);
      const bar = scene.add.rectangle(x0, cy - bh / 2, bw, bh, plan.id === picked ? 0xffd84a : locked ? 0xbdb39a : plan.aside ? 0xd9c593 : 0x9fb3d1).setOrigin(0).setStrokeStyle(plan.id === picked ? 3 : 2, INK_NUM, locked ? 0.4 : 1).setInteractive({ useHandCursor: true });
      onTap(bar, () => {
        sfx.play((s, t2) => s.beep(t2));
        pick(plan.id);
      });
      box.add(bar);
      // a line at the foot of the bar for each battle fought, and a flag where the player is
      if (c) {
        const next = nextBattle(c);
        const marks = battlesOf(c).filter((b) => c.results[b.id] || b === next).map((b) => ({ at: when(b), says: `${b.title}, ${b.date}: ${b === next ? 'next' : c.results[b.id].winner === side ? 'won' : 'lost'}` }));
        bar.on('pointermove', (p: Phaser.Input.Pointer) => name(marks, p.worldX, cy - bh / 2)).on('pointerout', () => tip.setVisible(false));
        for (const b of battlesOf(c)) if (c.results[b.id]) box.add(scene.add.rectangle(when(b), cy + bh / 2, 3 * k, 8 * k, INK_NUM).setOrigin(0.5, 1).setName(`mark ${b.id}`));
        if (next) box.add(scene.add.triangle(when(next), cy - bh / 2 - 1, -6 * k, -9 * k, 6 * k, -9 * k, 0, 0, 0xf0b92c).setOrigin(0, 0).setStrokeStyle(2, INK_NUM));
      }
      const label = text(x0 + bw / 2, cy - (c ? 2 * k : 0), [plan.numeral, mark(plan, side)].filter(Boolean).join(' '), 14, locked ? '#5d5341' : INK, 'bold').setOrigin(0.5);
      label.setScale(Math.min(1, (bw - 4) / Math.max(1, label.width)));
    }
  });
  g.lineStyle(2, 0x2b2419, 1).strokeRect(x, y, w, h - foot);
  // the key
  const ky = y + h - foot / 2 + 3;
  box.add(scene.add.triangle(x + 12 * k, ky + 5 * k, -6 * k, -9 * k, 6 * k, -9 * k, 0, 0, 0xf0b92c).setOrigin(0, 0).setStrokeStyle(2, INK_NUM));
  let kx = text(x + 26 * k, ky, 'You are here', 13).setOrigin(0, 0.5).getBounds().right + 24 * k;
  box.add(scene.add.rectangle(kx, ky, 3 * k, 10 * k, INK_NUM));
  kx = text(kx + 10 * k, ky, 'A battle fought', 13).setOrigin(0, 0.5).getBounds().right + 24 * k;
  text(kx, ky, '★ Finished', 13).setOrigin(0, 0.5);
  box.add(tip); // over everything else
  return box;
}
