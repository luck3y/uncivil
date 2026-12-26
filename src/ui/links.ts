// Words of a text that are links: underlined, and not only of another color.

import type * as Phaser from 'phaser';
import type { Scenario } from '../engine/types';
import type { About } from '../scenario/formationNames';
import { isFormation, isPerson, linksIn, type Page } from '../scenario/placeNames';
import { onTap } from './touch';

export const LINK = '#1f4a8a';
const OVER = '#b4500a';

/** Makes a link of the letters `at` to `at + length` of a text, wherever its lines break. A click goes no further than the link. Once the text has changed, link it again. */
export function linkWords(scene: Phaser.Scene, into: Phaser.GameObjects.Container, t: Phaser.GameObjects.Text, at: number, length: number, name: string, open: () => void, rows: [from: number, to: number] = [0, Infinity]): void {
  // the text may be made smaller, or stand on its middle
  const k = t.scaleX;
  const left = t.x - t.displayOriginX * k;
  const above = t.y - t.displayOriginY * k;
  const { left: padLeft = 0, right: padRight = 0, top: padTop = 0, bottom: padBottom = 0 } = t.padding;
  const inner = t.width - padLeft - padRight;
  const wrapped = t.getWrappedText(t.text);
  const step = (t.height - padTop - padBottom + t.lineSpacing) / wrapped.length;
  const high = step - t.lineSpacing;
  t.style.syncFont(t.canvas, t.context);
  const width = (s: string) => t.context.measureText(s).width;
  // as Phaser does it for a line that stands in the middle: a space left at its end by the wrapping counts too
  const indent = (s: string) => (t.style.align === 'center' ? (inner - Math.ceil(width(s))) / 2 : 0);
  // spaces are lost where a line breaks: count letters
  const solid = (s: string) => s.replace(/\s/g, '').length;
  const from = solid(t.text.slice(0, at));
  const to = from + solid(t.text.slice(at, at + length));
  const pieces: { x: number; y: number; w: number }[] = [];
  let seen = 0;
  wrapped.forEach((words, line) => {
    let start = -1;
    let end = -1;
    for (let i = 0; i < words.length; i++) {
      if (/\s/.test(words[i])) continue;
      if (seen >= from && seen < to) {
        if (start < 0) start = i;
        end = i + 1;
      }
      seen++;
    }
    if (start < 0 || line < rows[0] || line >= rows[1]) return;
    const x = padLeft + indent(words) + width(words.slice(0, start));
    pieces.push({ x, y: padTop + line * step, w: width(words.slice(start, end)) });
  });
  if (!pieces.length) return;
  const lines: Phaser.GameObjects.Rectangle[] = [];
  // the letters themselves take the color: a second copy on top of them would never fit to the pixel
  let now = LINK;
  const ink = (color: string) => {
    now = color;
    const { context } = t;
    context.save();
    context.setTransform(t.style.resolution, 0, 0, t.style.resolution, 0, 0);
    context.globalCompositeOperation = 'source-atop';
    context.fillStyle = color;
    for (const p of pieces) context.fillRect(p.x, p.y, p.w, high);
    context.restore();
    t.frame.source.update();
  };
  // Phaser writes a text anew when its style is set, even to what it was
  const { text: said, width: wide } = t;
  const write = t.updateText.bind(t);
  t.updateText = () => {
    write();
    if (lines[0]?.scene && t.text === said && t.width === wide) ink(now);
    return t;
  };
  for (const p of pieces) {
    const x = left + p.x * k;
    const y = above + p.y * k;
    const line = scene.add.rectangle(x, y + high * k - 1, p.w * k, 1, parseInt(LINK.slice(1), 16)).setOrigin(0);
    lines.push(line);
    const zone = scene.add.zone(x - 2, y - 1, p.w * k + 4, step * k).setOrigin(0).setInteractive({ useHandCursor: true }).setName(name);
    const paint = (color: string) => {
      if (!t.scene) return; // it went away under the mouse
      ink(color);
      for (const l of lines) l.setFillStyle(parseInt(color.slice(1), 16));
    };
    zone.on('pointerover', () => paint(OVER)).on('pointerout', () => paint(LINK));
    // in a battle, the unit stays selected; elsewhere a finger that starts here can still slide a long text
    zone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => (p.wasTouch && scene.scene.key !== 'battle') || ev.stopPropagation());
    onTap(zone, open);
    into.add([line, zone]);
  }
  ink(LINK);
}

/** What the link to a page is called, for the tests. */
export const idOf = (who: Page) => (isPerson(who) ? who.character.id : isFormation(who) ? who.full : who.id);

/**
 * Links the people, the places and the formations named in a text about `battle` to their pages: for any text a player reads.
 * Lay out `withChoices(text, battle, about)`, with the same `about`, or a name that several had is no link.
 * A text that scrolls shows only some of its lines, `rows`; call it again, with an empty `into`, when it has moved.
 */
export function linkNames(scene: Phaser.Scene, into: Phaser.GameObjects.Container, t: Phaser.GameObjects.Text, battle: Scenario | null, open: (who: Page) => void, rows?: [from: number, to: number], about?: About): void {
  for (const { who, from, to } of linksIn(t.text, battle, about)) linkWords(scene, into, t, from, to - from, `link to ${idOf(who)}`, () => open(who), rows);
}

/** The lines of a text that can be seen between `top` and `bottom`, whole. */
export function rowsBetween(t: Phaser.GameObjects.Text, top: number, bottom: number): [from: number, to: number] {
  const step = t.height / t.getWrappedText(t.text).length;
  return [Math.max(0, Math.ceil((top - t.y) / step - 0.2)), Math.floor((bottom - t.y) / step + 0.2)];
}

/** Links the formations named in the texts of a card, as far as they can be seen between `top` and `bottom`: again after every move. */
export function linkFormations(scene: Phaser.Scene, into: Phaser.GameObjects.Container, items: Phaser.GameObjects.GameObject[], top: number, bottom: number, battleOf: (text: string) => Scenario | null, open: (who: Page) => void, about?: About): void {
  into.removeAll(true);
  for (const o of items) {
    if (o.type !== 'Text') continue;
    const t = o as Phaser.GameObjects.Text;
    if (!t.text || !t.visible) continue;
    for (const { who, from, to } of linksIn(t.text, battleOf(t.text), about)) if (isFormation(who)) linkWords(scene, into, t, from, to - from, `link to ${idOf(who)}`, () => open(who), rowsBetween(t, top, bottom));
  }
}
