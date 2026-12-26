// Instructions are written for a mouse and a keyboard. Here they are put in terms of tapping, and of a phone's screen.

const WORDS: [RegExp, string][] = [
  [/\bScroll or use\b/g, 'Pinch or use'],
  [/\b(?:Hover over|Point at|Click)\b/g, 'Tap'],
  [/\b(?:hover over|point at|click)\b/g, 'tap'],
  [/\(point to find\)/g, '(tap to find)'],
  [/ or \{next\}/g, ''],
  [/\(\{voices\} to change\)/g, '(tap to change)'],
  [/ \((?:or the )?\{(?:back|endTurn)\}(?: key)?\)/g, ''],
];

/** For a touch screen: tapping, and none of the keys. */
export const tapWords = (text: string): string => WORDS.reduce((t, [from, to]) => t.replace(from, to), text);

/** For a phone, which has cards for the side panel, and the lessons behind the words at the top. */
export const phoneWords = (text: string): string => text.replace(/\b(in|on) the side panel\b/g, 'on its card').replace('The list above it shows', 'Tap the words at the top to see');
