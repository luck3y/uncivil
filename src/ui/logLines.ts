// The few lines of the battle log that the side panel has room for.

/**
 * The lines to show from `top` on. At the end of the log, a message that has lost its beginning is left out,
 * as long as there is a whole one after it.
 */
export function shownLines(messages: string[][], top: number, room: number): string[] {
  const lines = messages.flat();
  const shown = lines.slice(top, top + room);
  if (top + room < lines.length) return shown;
  let start = 0;
  for (const m of messages) {
    const end = start + m.length;
    if (start < top && end > top && end < lines.length) return shown.slice(end - top);
    start = end;
  }
  return shown;
}

/** A message whose loss stays on the line of the word before it. */
export const unbroken = (message: string): string => message.replace(/ (?=-\d)/g, '\u00a0');
