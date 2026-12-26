// New Changes: when rules have been made standard, whoever has a campaign under way that began before that is told once,
// and may turn them on for it. Other changes, such as a new default, are told there too. Like the list of changes it is a web page box over the game.

import { boxLook } from './boxLook';
import { answerRuleNews, ruleNews } from '../campaign';
import { ADVANCED_RULES } from '../engine/rules';

const CSS = `
#rule-news { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #101c44; }
#rule-news .box { width: min(620px, 94vw); max-height: 94vh; display: flex; flex-direction: column; padding: 16px 22px; box-sizing: border-box; }
#rule-news h2 { margin: 0 0 8px; font-size: 34px; line-height: 1; color: #1d4aa8; font-weight: normal; }
#rule-news p { margin: 0 0 10px; font-size: 20px; line-height: 1.15; }
#rule-news .rules { border: 2px solid #8a97bd; padding: 8px 14px 0; margin-bottom: 10px; }
#rule-news .body { margin-bottom: 10px; padding-right: 8px;
  flex: 0 1 auto; min-height: 60px; overflow-y: auto; overscroll-behavior: contain; outline: none; scrollbar-color: #2f4f9e #c9d7f5; }
#rule-news b { color: #1d4aa8; font-weight: normal; font-size: 24px; display: block; }
#rule-news .buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }
#rule-news button { font: 26px VT323, Georgia, serif; min-height: 46px; padding: 4px 26px; cursor: pointer; }
@media (max-height: 420px) { #rule-news .box { width: 96vw; max-width: 740px; padding: 6px 14px; } #rule-news h2 { font-size: 26px; margin-bottom: 4px; }
  #rule-news p { font-size: 17px; line-height: 1.05; margin-bottom: 5px; } #rule-news .rules { padding-top: 4px; margin-bottom: 5px; }
  #rule-news b { font-size: 19px; line-height: 1.05; } #rule-news button { font-size: 22px; min-height: 42px; } }
${boxLook('#rule-news .box', '.yes')}`;

const listed = (names: string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** Open the box if there is anything to tell. `onOpen` and `onClose` take the input from the game and give it back. */
export function tellRuleNews(onOpen: () => void, onClose: () => void) {
  if (document.getElementById('rule-news')) return;
  const news = ruleNews();
  if (!news) return;
  if (!document.getElementById('rule-news-css')) {
    const style = document.createElement('style');
    style.id = 'rule-news-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const rules = ADVANCED_RULES.filter((r) => news.rules.includes(r.id));
  const [one, them] = rules.length === 1 ? [true, 'it'] : [false, 'them'];
  const add = <K extends keyof HTMLElementTagNameMap>(to: HTMLElement, tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag);
    e.textContent = text;
    e.className = cls;
    to.append(e);
    return e;
  };
  const root = document.createElement('div');
  root.id = 'rule-news';
  const box = add(root, 'div', '', 'box');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'New Changes');
  add(box, 'h2', 'New Changes');
  // all of it scrolls, so that the buttons are in reach on any screen
  const body = add(box, 'div', '', 'body');
  body.tabIndex = 0; // so that the arrow keys can scroll it
  for (const c of [...news.changes].reverse()) {
    add(body, 'b', c.name);
    add(body, 'p', c.text);
  }
  if (rules.length) add(body, 'p', `${one ? 'This rule is' : 'These rules are'} now on by default. ${listed(news.names)} began before that, and we suggest turning ${them} on there.`);
  if (rules.length) {
    const list = add(body, 'div', '', 'rules');
    for (const r of rules) {
      add(list, 'b', r.name);
      add(list, 'p', r.help);
    }
  }
  if (rules.length) add(body, 'p', `${one ? 'It counts' : 'They count'} from the next battle you start. You can change this between battles, in the Options on the Campaign screen.`);
  const buttons = add(box, 'div', '', 'buttons');

  const answer = (on: boolean) => {
    answerRuleNews(on);
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    onClose();
  };
  // keys are for the box, not the game
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') answer(false);
    e.stopPropagation();
  };
  document.addEventListener('keydown', onKey, true);
  root.addEventListener('keyup', (e) => e.stopPropagation());
  if (rules.length) add(buttons, 'button', `Leave ${them} off`).addEventListener('click', () => answer(false));
  const yes = add(buttons, 'button', rules.length ? `Turn ${them} on` : 'OK', 'yes');
  yes.addEventListener('click', () => answer(rules.length > 0));
  onOpen();
  document.body.append(root);
  yes.focus({ preventScroll: true });
}
