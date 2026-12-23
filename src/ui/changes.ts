// The list of changes, from CHANGES.md at the root of the project: a box in the middle of the screen, over the game.
// Like the bug report it is a web page box, so that it scrolls with a wheel, a finger or the keys.

import { VERSION_LABEL } from './bugReport';

const CSS = `
#changes { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #2b2419; }
#changes .box { background: #efe3c2; border: 4px solid #6b4527; box-shadow: 0 0 0 3px #2b2419, 0 8px 30px rgba(0,0,0,.6);
  width: min(720px, 94vw); height: min(560px, 90vh); display: flex; flex-direction: column; padding: 14px 20px; box-sizing: border-box; }
#changes .head { display: flex; align-items: baseline; gap: 14px; margin-bottom: 8px; }
#changes h2 { margin: 0; font-size: 34px; line-height: 1; color: #8f2a1c; font-weight: normal; }
#changes .head span { font-size: 18px; color: #6b5d42; }
#changes .list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; background: #fbf5e4; border: 2px solid #8a6a45;
  padding: 4px 16px 10px; outline: none; scrollbar-color: #6b4527 #d9c79c; }
#changes h3 { margin: 12px 0 4px; font-size: 24px; font-weight: normal; color: #2f4e8c; }
#changes ul { margin: 0; padding-left: 20px; }
#changes li { font-size: 19px; line-height: 1.15; margin-bottom: 5px; }
#changes button { align-self: flex-end; margin-top: 10px; font: 22px VT323, Georgia, serif; padding: 4px 22px; cursor: pointer;
  border: 3px solid #2b2419; background: #c99a2e; color: #2b2419; }
@media (max-height: 420px) { #changes .box { padding: 8px 14px; } #changes h2 { font-size: 26px; } #changes button { margin-top: 6px; } }
`;

/** The days and their changes. CHANGES.md is plain: "## a day", then "- a change" on a line of its own. */
function fill(list: HTMLElement, md: string) {
  let ul: HTMLUListElement | null = null;
  for (const line of md.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      const day = document.createElement('h3');
      day.textContent = line.slice(3);
      ul = document.createElement('ul');
      list.append(day, ul);
    } else if (line.startsWith('- ') && ul) {
      const li = document.createElement('li');
      li.textContent = line.slice(2);
      ul.append(li);
    }
  }
}

/** Open the box. `onClose` runs when it is shut, to give the game back its input. */
export async function openChanges(onClose: () => void): Promise<void> {
  if (document.getElementById('changes')) return;
  if (!document.getElementById('changes-css')) {
    const style = document.createElement('style');
    style.id = 'changes-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const root = document.createElement('div');
  root.id = 'changes';
  root.innerHTML = `
    <div class="box" role="dialog" aria-modal="true" aria-label="Changes">
      <div class="head"><h2>Changes</h2><span></span></div>
      <div class="list" tabindex="0"></div>
      <button type="button">Close</button>
    </div>`;
  root.querySelector('span')!.textContent = `You are playing ${VERSION_LABEL}`;
  const list = root.querySelector<HTMLElement>('.list')!;
  document.body.append(root);
  list.focus(); // so that the arrow keys scroll it

  const close = () => {
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    onClose();
  };
  // keys are for the box, not the game
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    e.stopPropagation();
  };
  document.addEventListener('keydown', onKey, true);
  root.addEventListener('keyup', (e) => e.stopPropagation());
  root.querySelector('button')!.addEventListener('click', close);
  root.addEventListener('click', (e) => {
    if (e.target === root) close();
  });

  try {
    fill(list, (await import('../../CHANGES.md?raw')).default);
    list.scrollTop = list.scrollHeight; // the latest are at the end
  } catch {
    list.textContent = 'The list could not be loaded. Try again when you are online.';
  }
}
