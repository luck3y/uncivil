// Text that runs around a picture in its top left corner.

import type * as Phaser from 'phaser';

/** A space that no line breaks at, and that stays at the start of one. */
const HARD = '\u00a0';

/** Breaks `text` into lines of at most `w`. The first `rows` leave `indent` free at their start. */
export function flow(text: string, width: (s: string) => number, w: number, indent: number, rows: number): string[] {
  const pad = HARD.repeat(Math.ceil(indent / width(HARD)));
  const lines: string[] = [];
  const start = () => (lines.length < rows ? pad : '');
  for (const paragraph of text.split('\n')) {
    let line = start();
    let empty = true;
    for (const word of paragraph.split(' ')) {
      const longer = empty ? line + word : `${line} ${word}`;
      if (!empty && width(longer) > w) {
        lines.push(line);
        line = start() + word;
      } else line = longer;
      empty = false;
    }
    lines.push(line);
  }
  return lines;
}

/** Lets a text run around something `beside.w` wide and `beside.h` high in its top left corner, also after its size or its words change. */
export function flowAround(t: Phaser.GameObjects.Text, w: number, beside: { w: number; h: number }): Phaser.GameObjects.Text {
  return t.setWordWrapCallback((text: string) => {
    t.style.syncFont(t.canvas, t.context);
    const step = t.style.getTextMetrics().fontSize + t.style.strokeThickness + t.lineSpacing;
    return flow(text, (s) => t.context.measureText(s).width, w, beside.w, Math.ceil(beside.h / step));
  });
}
