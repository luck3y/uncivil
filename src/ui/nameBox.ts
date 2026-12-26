// A small box to type a name in. Like the bug report it is plain HTML over the game, so that a phone shows its keyboard.

const CSS = `
#name-box { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: flex-start; justify-content: center; padding-top: 12vh;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #101c44; }
#name-box form { background: #fffdf0; border: 4px solid #2f4f9e; box-shadow: 0 0 0 3px #101c44, 0 8px 30px rgba(0,0,0,.6);
  width: min(420px, 94vw); padding: 14px 20px; box-sizing: border-box; }
#name-box label { display: block; font-size: 28px; margin: 0 0 6px; }
#name-box input { width: 100%; box-sizing: border-box; font: 26px VT323, Georgia, serif; background: #fffdf0; color: #101c44;
  border: 2px solid #8a97bd; padding: 6px 10px; }
#name-box p { font-size: 20px; line-height: 1.1; margin: 0 0 10px; }
#name-box .note { min-height: 22px; margin-top: 6px; font-size: 19px; color: #8f2a1c; }
#name-box .buttons { display: flex; gap: 10px; margin-top: 6px; }
#name-box button { font: 22px VT323, Georgia, serif; padding: 6px 18px; cursor: pointer; border: 3px solid #101c44; background: #c9d7f5; color: #101c44; }
#name-box button.ok { background: #c99a2e; }
`;

/**
 * Ask for a name. `check` says what is wrong with one, or null. Gives the name, or null if the player thinks better of it.
 * With `must`, which says why, there is no way around it.
 */
export function askName(title: string, ok: string, max: number, check: (name: string) => string | null, before = '', must = ''): Promise<string | null> {
  if (document.getElementById('name-box')) return Promise.resolve(null);
  if (!document.getElementById('name-box-css')) {
    const style = document.createElement('style');
    style.id = 'name-box-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const root = document.createElement('div');
  root.id = 'name-box';
  root.innerHTML = `<form role="dialog"><label for="name-box-name"></label><p></p><input id="name-box-name" autocomplete="off" spellcheck="false">
    <div class="note" aria-live="polite"></div>
    <div class="buttons"><button type="submit" class="ok"></button><button type="button" class="close">Cancel</button></div></form>`;
  const input = root.querySelector('input')!;
  root.querySelector('label')!.textContent = title;
  root.querySelector('.ok')!.textContent = ok;
  root.querySelector('form')!.setAttribute('aria-label', title);
  root.querySelector('p')!.textContent = must;
  if (must) root.querySelector('.close')!.remove();
  else root.querySelector('p')!.remove();
  input.maxLength = max;
  input.value = before;
  document.body.append(root);
  return new Promise((resolve) => {
    const done = (name: string | null) => {
      document.removeEventListener('keydown', onKey, true);
      root.remove();
      resolve(name);
    };
    // keys typed here are for the box, not the game
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !must) done(null);
      e.stopPropagation();
    };
    document.addEventListener('keydown', onKey, true);
    root.addEventListener('keyup', (e) => e.stopPropagation());
    root.addEventListener('pointerdown', (e) => e.target === root && !must && done(null));
    root.querySelector('.close')?.addEventListener('click', () => done(null));
    root.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      const wrong = check(input.value);
      if (wrong) root.querySelector('.note')!.textContent = wrong;
      else done(input.value.trim());
    });
    input.focus();
    input.select();
  });
}
