// Looking for somebody or something in a list by typing: what fits, and the box to type in.

/** Letters and digits only, without accents, in small letters. */
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * What fits the words typed: every one of them must begin a word of the item. Those whose name fits come alone; only when there are none does the rest of what is
 * said about them count. So "Lee" finds the Lees, not everyone who fought under him, and "Shiloh" everyone who was there.
 */
export function search<T>(items: T[], typed: string, name: (t: T) => string, rest: (t: T) => string): T[] {
  const words = plain(typed).split(' ').filter(Boolean);
  if (!words.length) return items;
  const fits = (s: string) => {
    const all = ` ${plain(s)}`;
    return words.every((w) => all.includes(` ${w}`));
  };
  const named = items.filter((t) => fits(name(t)));
  return named.length ? named : items.filter((t) => fits(`${name(t)} ${rest(t)}`));
}

const CSS = `
#search-box { position: fixed; z-index: 900; box-sizing: border-box; margin: 0; font-family: VT323, Georgia, serif; background: #fffdf0; color: #101c44;
  border: 4px solid #101c44; border-radius: 6px; box-shadow: 4px 4px 0 #101c44; padding: 0 .5em; outline: none; }
#search-box:focus { box-shadow: 4px 4px 0 #101c44, inset 0 0 0 3px #ffd21f; }
#search-box::placeholder { color: #55607f; }
#search-box::-webkit-search-cancel-button { display: none; }
`;

export interface SearchBox {
  /** Over this part of the page, or out of sight with null. */
  place(at: { x: number; y: number; w: number; h: number } | null): void;
  /** Take the keys away from it, so that they are the game's again. */
  leave(): void;
  remove(): void;
}

/** A box to type in over the game: plain HTML, so that a phone shows its keyboard. `changed` hears of every letter, `close` of Escape. */
export function makeSearchBox(changed: (typed: string) => void, close: () => void): SearchBox {
  if (!document.getElementById('search-box-css')) {
    const style = document.createElement('style');
    style.id = 'search-box-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const input = document.createElement('input');
  input.id = 'search-box';
  input.type = 'search';
  input.placeholder = 'Search';
  input.setAttribute('aria-label', 'Search');
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.maxLength = 40;
  input.addEventListener('input', () => changed(input.value));
  // keys typed here are for the box, not the game
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== input) return;
    e.stopPropagation();
    if (e.type !== 'keydown') return;
    if (e.key === 'Escape') close();
    else if (e.key === 'Enter') input.blur(); // puts a phone's keyboard away
  };
  for (const type of ['keydown', 'keyup'] as const) document.addEventListener(type, onKey, true);
  document.body.append(input);
  input.focus();
  return {
    place(at) {
      input.style.display = at ? '' : 'none';
      if (!at) return;
      Object.assign(input.style, { left: `${at.x}px`, top: `${at.y}px`, width: `${at.w}px`, height: `${at.h}px`, fontSize: `${Math.max(16, at.h * 0.55)}px` }); // under 16 an iPhone zooms in
    },
    leave: () => input.blur(),
    remove() {
      for (const type of ['keydown', 'keyup'] as const) document.removeEventListener(type, onKey, true);
      input.remove();
    },
  };
}
