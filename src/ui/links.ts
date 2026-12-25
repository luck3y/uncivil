// Words of a text that are links: underlined, and not only of another color.

import type * as Phaser from 'phaser';
import type { Scenario } from '../engine/types';
import { namedIn } from '../scenario/named';
import type { Person } from '../scenario/people';
import { lettering } from './theme';

export const LINK = '#1f4a8a';

/** Lays a link over the letters `at` to `at + length` of a text, wherever its lines break. A click goes no further than the link. */
export function linkWords(scene: Phaser.Scene, into: Phaser.GameObjects.Container, t: Phaser.GameObjects.Text, at: number, length: number, name: string, open: () => void, rows: [from: number, to: number] = [0, Infinity]): void {
  const style = { ...lettering(14), fontSize: t.style.fontSize, fontStyle: t.style.fontStyle };
  // the text may be made smaller, or stand on its middle
  const k = t.scaleX;
  const left = t.x - t.displayOriginX * k;
  const above = t.y - t.displayOriginY * k;
  const centred = t.style.align === 'center';
  const ruler = scene.add.text(0, 0, '', style).setVisible(false);
  const width = (s: string) => ruler.setText(s).width;
  const wrapped = t.getWrappedText(t.text);
  const step = ((t.height + t.lineSpacing) / wrapped.length) * k;
  // spaces are lost where a line breaks: count letters
  const solid = (s: string) => s.replace(/\s/g, '').length;
  const from = solid(t.text.slice(0, at));
  const to = from + solid(t.text.slice(at, at + length));
  const pieces: Phaser.GameObjects.Text[] = [];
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
    if (start >= 0 && line >= rows[0] && line < rows[1]) pieces.push(scene.add.text(left + (width(words.slice(0, start)) + (centred ? (t.width - width(words.trimEnd())) / 2 : 0)) * k, above + line * step, words.slice(start, end), { ...style, color: LINK }).setScale(k));
  });
  ruler.destroy();
  for (const p of pieces) {
    into.add([p, scene.add.rectangle(p.x, p.y + step - t.lineSpacing * k - 1, p.displayWidth, 1, parseInt(LINK.slice(1), 16)).setOrigin(0)]);
    const zone = scene.add.zone(p.x - 2, p.y - 1, p.displayWidth + 4, step).setOrigin(0).setInteractive({ useHandCursor: true }).setName(name);
    const paint = (over: boolean) => pieces.forEach((q) => q.setColor(over ? '#b4500a' : LINK));
    zone.on('pointerover', () => paint(true)).on('pointerout', () => paint(false));
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation(); // in a battle, the unit stays selected
      open();
    });
    into.add(zone);
  }
}

/**
 * Links the names of those in the Gallery in a text about `battle` to their pages: for any text a player reads.
 * A text that scrolls shows only some of its lines, `rows`; call it again, with an empty `into`, when it has moved.
 */
export function linkPeople(scene: Phaser.Scene, into: Phaser.GameObjects.Container, t: Phaser.GameObjects.Text, battle: Scenario | null, open: (p: Person) => void, rows?: [from: number, to: number]): void {
  for (const { person, from, to } of namedIn(t.text, battle)) linkWords(scene, into, t, from, to - from, `link to ${person.character.id}`, () => open(person), rows);
}
