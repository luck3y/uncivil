// Words of a text that are links: underlined, and not only of another color.

import type * as Phaser from 'phaser';
import { lettering } from './theme';

export const LINK = '#1f4a8a';

/** Lays a link over the letters `at` to `at + length` of a text, wherever its lines break. A click goes no further than the link. */
export function linkWords(scene: Phaser.Scene, into: Phaser.GameObjects.Container, t: Phaser.GameObjects.Text, at: number, length: number, name: string, open: () => void): void {
  const style = { ...lettering(14), fontSize: t.style.fontSize };
  const ruler = scene.add.text(0, 0, '', style).setVisible(false);
  const width = (s: string) => ruler.setText(s).width;
  const wrapped = t.getWrappedText(t.text);
  const step = (t.height + t.lineSpacing) / wrapped.length;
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
    if (start >= 0) pieces.push(scene.add.text(t.x + width(words.slice(0, start)), t.y + line * step, words.slice(start, end), { ...style, color: LINK }));
  });
  ruler.destroy();
  for (const p of pieces) {
    into.add([p, scene.add.rectangle(p.x, p.y + step - t.lineSpacing - 1, p.width, 1, parseInt(LINK.slice(1), 16)).setOrigin(0)]);
    const zone = scene.add.zone(p.x - 2, p.y - 1, p.width + 4, step).setOrigin(0).setInteractive({ useHandCursor: true }).setName(name);
    const paint = (over: boolean) => pieces.forEach((q) => q.setColor(over ? '#b4500a' : LINK));
    zone.on('pointerover', () => paint(true)).on('pointerout', () => paint(false));
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation(); // in a battle, the unit stays selected
      open();
    });
    into.add(zone);
  }
}
