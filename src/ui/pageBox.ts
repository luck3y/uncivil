// A window made as a web page box over the game, for what a page does better: lists, choices, fields.

const CSS = `
#page-box { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font: 20px/1.15 VT323, Georgia, serif; color: #101c44; }
#page-box.busy { background: none; align-items: flex-end; padding-bottom: 3vh; box-sizing: border-box; }
#page-box .box { background: #fffdf0; border: 4px solid #2f4f9e; box-shadow: 0 0 0 3px #101c44, 0 8px 30px rgba(0,0,0,.6);
  width: min(760px, 94vw); max-height: 96vh; display: flex; flex-direction: column; padding: 14px 22px; box-sizing: border-box; }
#page-box h2 { margin: 0 0 2px; font-size: 34px; line-height: 1; color: #8f2a1c; font-weight: normal; }
#page-box p { margin: 0 0 8px; }
#page-box .parts { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 0 26px; overflow-y: auto; min-height: 60px; scrollbar-color: #2f4f9e #c9d7f5; padding: 3px; }
#page-box fieldset { border: 0; margin: 0 0 8px; padding: 0; min-width: 0; }
#page-box legend { color: #2f4e8c; font-size: 24px; padding: 0; }
#page-box label { display: flex; align-items: center; gap: 8px; min-height: 30px; }
#page-box label.off { opacity: .45; }
#page-box label > span { flex: 1; }
#page-box label > output { width: 62px; text-align: right; }
#page-box input[type=checkbox] { width: 20px; height: 20px; margin: 0; accent-color: #2f4f9e; }
#page-box input[type=range] { width: 120px; accent-color: #2f4f9e; }
#page-box select { font: 20px VT323, Georgia, serif; background: #fffdf0; color: #101c44; border: 2px solid #8a97bd; padding: 1px 4px; }
#page-box small { display: block; font-size: 17px; line-height: 1.05; color: #55607f; margin: 0 0 4px; }
#page-box progress { width: 100%; height: 20px; accent-color: #c99a2e; }
#page-box .wrong { color: #8f2a1c; }
#page-box .buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin-top: 8px; }
#page-box button { font: 22px VT323, Georgia, serif; padding: 4px 18px; cursor: pointer; border: 3px solid #101c44; background: #c9d7f5; color: #101c44; }
#page-box button.yes { background: #c99a2e; }
#page-box .color { display: flex; align-items: center; gap: 8px; min-height: 34px; }
#page-box .color > span { flex: 1; }
#page-box .color > b { box-sizing: border-box; min-width: 28px; height: 28px; padding: 0 4px; border: 2px solid #101c44; font: bold 18px/24px VT323, Georgia, serif; text-align: center; }
#page-box .color > b.round { border-radius: 14px; }
#page-box .color input { width: 54px; height: 28px; padding: 0; border: 2px solid #101c44; background: none; cursor: pointer; }
#page-box .parts.wide { grid-template-columns: repeat(auto-fit, minmax(min(410px, 100%), 1fr)); }
#page-box .keys { display: flex; align-items: center; gap: 6px; min-height: 31px; }
#page-box .keys > span { flex: 1; }
#page-box .keys button { font-size: 18px; padding: 1px 4px; border-width: 2px; width: 78px; flex: none; }
#page-box .keys button:last-child { width: 28px; border-color: transparent; background: none; }
#page-box .color button { font-size: 18px; padding: 1px 8px; border-width: 2px; }
`;

type Tag = keyof HTMLElementTagNameMap;
export function add<K extends Tag>(to: HTMLElement, tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  to.append(e);
  return e;
}

/** An empty box over the game, which gets no keys while it is up. */
export function openBox(name: string, onEscape: () => void) {
  if (!document.getElementById('page-box-css')) {
    const style = document.createElement('style');
    style.id = 'page-box-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const root = document.createElement('div');
  root.id = 'page-box';
  const box = add(root, 'div', '', 'box');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', name);
  add(box, 'h2', name);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onEscape();
    e.stopPropagation();
  };
  document.addEventListener('keydown', onKey, true);
  root.addEventListener('keyup', (e) => e.stopPropagation());
  document.body.append(root);
  return {
    root,
    box,
    close() {
      document.removeEventListener('keydown', onKey, true);
      root.remove();
    },
  };
}
