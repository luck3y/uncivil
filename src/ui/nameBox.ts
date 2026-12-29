// A small box to type a name in. Like the bug report it is plain HTML over the game, so that a phone shows its keyboard.

import { boxLook } from './boxLook';

const CSS = `
#name-box { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: flex-start; justify-content: center; padding-top: 12vh;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #101c44; }
#name-box form { width: min(560px, 92vw); padding: 20px 28px 24px; box-sizing: border-box; }
#name-box label { display: block; font-size: 38px; line-height: 1; margin: 0 0 10px; color: #1d4aa8; }
#name-box input { width: 100%; box-sizing: border-box; font: 32px VT323, Georgia, serif; background: #fffdf0; color: #101c44;
  border: 2px solid #8a97bd; padding: 8px 12px; }
#name-box p { font-size: 22px; line-height: 1.15; margin: 0 0 14px; }
#name-box .note { min-height: 24px; margin: 4px 0; font-size: 21px; color: #8f2a1c; }
#name-box .random { width: 100%; margin: 0 0 10px; }
#name-box .buttons { display: flex; gap: 10px; }
#name-box button { flex: 1; font: 30px VT323, Georgia, serif; min-height: 52px; padding: 6px 18px; cursor: pointer; }
/* a phone held sideways: all of it above the keyboard, with the buttons beside the name */
@media (max-height: 480px) { #name-box { padding-top: 14px; }
  #name-box form { width: min(720px, 94vw); padding: 8px 18px 10px; display: grid; grid-template-columns: 1fr auto; column-gap: 12px; align-items: center; }
  #name-box label, #name-box p, #name-box .note { grid-column: 1 / -1; }
  #name-box label { font-size: 26px; margin-bottom: 4px; } #name-box p { font-size: 18px; line-height: 1.05; margin-bottom: 8px; }
  #name-box .note { order: 1; min-height: 18px; margin: 4px 0 0; font-size: 18px; line-height: 1; }
  #name-box .random { order: 1; width: auto; margin: 4px 0 0; }
  #name-box input { font-size: 26px; height: 46px; } #name-box button { font-size: 24px; min-height: 46px; padding: 4px 24px; } }
${boxLook('#name-box form', '.ok')}`;

/**
 * Ask for a name. `check` says what is wrong with one, or null. Gives the name, or null if the player thinks better of it.
 * With `must`, which says why, there is no way around it. `another` thinks of a name for the player, other than the one it is given.
 */
export function askName(title: string, ok: string, max: number, check: (name: string) => string | null, before = '', must = '', another?: (now: string) => string): Promise<string | null> {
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
    <button type="button" class="random">Use random name</button>
    <div class="buttons"><button type="submit" class="ok"></button><button type="button" class="close">Cancel</button></div></form>`;
  const input = root.querySelector('input')!;
  root.querySelector('label')!.textContent = title;
  root.querySelector('.ok')!.textContent = ok;
  root.querySelector('form')!.setAttribute('aria-label', title);
  root.querySelector('p')!.textContent = must;
  if (must) root.querySelector('.close')!.remove();
  else root.querySelector('p')!.remove();
  const random = root.querySelector<HTMLButtonElement>('.random')!;
  if (another)
    random.addEventListener('click', () => {
      input.value = another(input.value);
      root.querySelector('.note')!.textContent = '';
    });
  else random.remove();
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
