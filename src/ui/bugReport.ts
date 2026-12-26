// The "Report a bug" and "Feedback" boxes. They are plain HTML laid over the game, so typing works as in any web page.
// Both go to one Google Form: the player writes what happened, and the game adds what it knows. Feedback is marked as such.

import { boxLook } from './boxLook';
import { campaigns } from '../campaign';
import { shareLeft, wholePercent } from '../engine/rules';
import type { GameState } from '../engine/types';
import { medalFor } from '../medals';
import { planOf } from '../scenario/campaigns';
import type { Replay } from '../replay';
import { replayCode } from '../replays';
import { otherTabs } from '../tabs';
import { music } from '../audio/music';
import { speechState } from '../audio/speech';
import { getDifficulty } from '../engine/difficulty';
import { getDialogVoice } from './settings';

/** The commit the live site was built from, set by vite.config.ts; 'dev' when run locally. */
declare const __BUILD__: string;
declare const __VERSION__: string;
const BUILD = typeof __BUILD__ === 'string' ? __BUILD__ : 'dev';

/** The short id of that commit, 'local' in a build made on a computer of one's own. */
export const COMMIT = BUILD.split(' ')[0];

/** The version shown on the main menu: the package version and the commit it was built from. */
export const VERSION_LABEL = `v${typeof __VERSION__ === 'string' && __VERSION__ ? __VERSION__ : '0.1.0'} · ${COMMIT}`;

const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSdnDlRGp0sP0TpEHg6bWechLNNqCauzPy-yL5lGweVCtk_UFA';
// the form's questions, in order
const ENTRY = {
  what: 'entry.1626048581',
  expected: 'entry.613951337',
  email: 'entry.1725234315',
  version: 'entry.113787560',
  battle: 'entry.1021316246',
  turn: 'entry.178877742',
  browser: 'entry.376930965',
  log: 'entry.1102394869',
};

// --- what the game knows ------------------------------------------------------

/** The battle being fought, or the last one, kept so a report from the main menu can still name it. */
let lastBattle: GameState | null = null;
/** How the battle was started: the play mode, and whether it is part of a campaign or a fight to the end. */
let lastHow = '';
const errors: string[] = [];
/** What has happened to the battle besides its moves: a crab, a break at the main menu, what the player was shown. */
let facts: string[] = [];
/** The battles before it since the page was loaded, in a few words each. */
const earlier: string[] = [];

/** Note something about the battle that could explain a report about it. */
export function noteFact(text: string): void {
  facts.push(lastBattle ? `turn ${lastBattle.turn}: ${text}` : text);
  if (facts.length > 12) facts.splice(1, 1);
}

export function noteBattle(state: GameState, how = ''): void {
  if (lastBattle) earlier.push(`${lastBattle.scenario.title}${lastBattle.crabbed ? ' with a crab' : ''}, ${lastBattle.result ? `${lastBattle.result.winner} won` : 'not finished'}`);
  if (earlier.length > 4) earlier.shift();
  facts = [];
  lastBattle = state;
  lastHow = how;
}

/** Where the replay of that battle, as far as it has gone, is to be had. */
let replayOf: (() => Replay) | null = null;
export function noteReplay(get: (() => Replay) | null): void {
  replayOf = get;
}

/** Keep the last few errors the page has thrown, for the report. */
export function watchErrors(): void {
  const keep = (text: string) => {
    errors.push(`${new Date().toISOString().slice(11, 19)} ${text}`.slice(0, 300));
    if (errors.length > 8) errors.shift();
  };
  window.addEventListener('error', (e) => keep(`${e.message} at ${e.filename?.split('/').pop()}:${e.lineno}`));
  window.addEventListener('unhandledrejection', (e) => keep(`Unhandled: ${String(e.reason)}`));
}

/** What is kept about a battle: its result in each campaign, and its medals. */
function records(id: string): string[] {
  const results = campaigns().flatMap((c) => (c.results[id] ? [`${planOf(c.plan).name}: led ${c.side ?? 'neither'}, ${c.results[id].winner} won`] : []));
  const medal = medalFor(id);
  const medals = (['union', 'confederate'] as const).flatMap((side) => (medal?.[side] ? [`${side} ${medal[side].stars} stars, ${medal[side].left ?? '?'}% left`] : []));
  return [`In the campaigns: ${results.join('; ') || 'no result'}`, `Medals: ${medals.join('; ') || 'none'}`];
}

function details() {
  const s = lastBattle;
  const left = (side: 'union' | 'confederate') => (s ? wholePercent(shareLeft(s, side)) : 0);
  const about = s
    ? [`Left: Union ${left('union')}%, Confederate ${left('confederate')}%`, `Crab: ${s.crabbed ? 'yes' : 'no'}`, ...records(s.scenario.id), `Also happened: ${facts.join('; ') || 'nothing'}`, `Battles before it: ${earlier.join('; ') || 'none'}`]
    : [];
  const head = [`Difficulty: ${getDifficulty()}`, `Sound: ${music.context?.state ?? 'not started'}, dialog voice ${getDialogVoice()}, ${speechState()}`, `Other tabs with the game: ${otherTabs()}`, ...about, ...(errors.length ? ['Errors:', ...errors] : ['No errors seen.'])].join('\n').slice(0, 1400);
  const moves = s ? s.log.slice(-25).join('\n') : '';
  return {
    version: BUILD,
    battle: s
      ? `${s.scenario.title} (${s.scenario.id})${lastHow ? `, ${lastHow}` : ''}${s.crabbed ? ', a giant crab came up, so it does not count' : ''}${s.result ? `, over: ${s.result.winner} won (${s.result.reason}: ${s.result.detail})` : ', still going'}`
      : 'none yet',
    turn: s
      ? `${s.turn}, ${s.active} to move; ${s.objectives.map((o) => `${o.name} held by ${o.owner}${o.capturePoints < 20 ? ` (${o.capturePoints} of 20 left)` : ''}`).join('; ')}`
      : '',
    browser: `${navigator.userAgent}; screen ${screen.width}x${screen.height}, window ${innerWidth}x${innerHeight}`,
    // a long log would make the fallback link too long for some browsers
    // what matters most goes first, and the oldest moves are left out
    log: s ? `${head}\nLast moves in ${s.scenario.title}:\n${moves.slice(-Math.max(1, 1950 - head.length))}` : head,
  };
}

// --- the box --------------------------------------------------------------------

const CSS = `
#bug-report { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #101c44; }
#bug-report form { width: min(640px, 94vw); max-height: 94vh; display: flex; flex-direction: column; padding: 18px 22px; box-sizing: border-box; }
#bug-report .fields { flex: 0 1 auto; min-height: 60px; overflow-y: auto; overscroll-behavior: contain; padding: 0 6px 4px 3px; scrollbar-color: #2f4f9e #c9d7f5; }
#bug-report h2 { margin: 0 0 4px; font-size: 34px; color: #1d4aa8; font-weight: normal; }
#bug-report p { margin: 0 0 10px; font-size: 19px; line-height: 1.15; }
#bug-report label { display: block; font-size: 21px; margin: 10px 0 3px; }
#bug-report textarea, #bug-report input { width: 100%; box-sizing: border-box; font: 19px VT323, Georgia, serif;
  background: #fffdf0; color: #101c44; border: 2px solid #8a97bd; padding: 6px 8px; }
#bug-report textarea { height: 86px; resize: vertical; }
#bug-report textarea.tall { height: 170px; }
#bug-report details { margin: 10px 0 0; font-size: 17px; }
#bug-report pre { white-space: pre-wrap; word-break: break-word; max-height: 120px; overflow: auto; background: #dbe5fa;
  padding: 6px 8px; margin: 4px 0 0; font: 15px/1.15 VT323, monospace; }
#bug-report .buttons { display: flex; gap: 10px; margin-top: 14px; flex-wrap: wrap; }
#bug-report button { font: 24px VT323, Georgia, serif; min-height: 44px; padding: 4px 22px; cursor: pointer; }
#bug-report button:disabled { opacity: .5; cursor: default; }
#bug-report a { color: #2f4f9e; font-size: 18px; align-self: center; }
#bug-report .note { min-height: 22px; margin-top: 8px; font-size: 19px; color: #8f2a1c; }
@media (max-height: 500px) { #bug-report form { width: min(760px, 95vw); padding: 8px 16px 10px; } #bug-report textarea { height: 62px; } #bug-report textarea.tall { height: 84px; }
  #bug-report h2 { font-size: 26px; margin: 0; } #bug-report p { font-size: 18px; line-height: 1.05; margin-bottom: 4px; } #bug-report label { margin-top: 5px; }
  #bug-report .note:empty { display: none; } #bug-report .note { margin-top: 4px; } #bug-report .buttons { margin-top: 8px; } }
${boxLook('#bug-report form', '.send')}`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** What a box says, and what it sends. */
interface Box {
  /** The box without its note and buttons. */
  html: string;
  send: string;
  /** The field that must be filled in, and what is said when it is not. */
  must: string;
  empty: string;
  thanks: string;
  /** The answers to the form's questions. `whole`: with what is too long for a link. */
  fields: (value: (id: string) => string, whole: boolean) => Partial<Record<keyof typeof ENTRY, string>>;
  /** Something still being made ready, to wait for before sending. */
  ready?: Promise<void> | null;
}

/** Open the box to report a bug. `onClose` runs when it is shut, to give the game back its input. */
export function openBugReport(onClose: () => void): void {
  const d = details();
  // the whole battle, to be played again by whoever reads the report; too long for the link
  let replay = '';
  const packed = replayOf ? replayCode(replayOf()).then((code) => void (replay = code && code.length < 30000 ? code : '')) : null;
  const root = openBox(onClose, {
    html: `
      <h2>Report a bug</h2>
      <p>Tell us what went wrong. The game adds its version, the battle and turn, your browser and its recent moves, so you don't have to.</p>
      <label for="bug-what">What happened?</label>
      <textarea id="bug-what" required maxlength="3000"></textarea>
      <label for="bug-expected">What did you expect to happen?</label>
      <textarea id="bug-expected" maxlength="2000"></textarea>
      <label for="bug-email">Your email, if you'd like a reply (optional)</label>
      <input id="bug-email" type="email" maxlength="200" autocomplete="email">
      <details><summary>What the game will add</summary><pre>${esc(
        `Version: ${d.version}\nBattle: ${d.battle}\nTurn: ${d.turn || '-'}\nBrowser: ${d.browser}\n${d.log}`,
      )}</pre></details>`,
    send: 'Send report',
    must: 'bug-what',
    empty: 'Please say what happened.',
    thanks: 'Your report has been sent. It helps make the game better.',
    fields: (value, whole) => ({ ...d, what: value('bug-what'), expected: value('bug-expected'), email: value('bug-email'), log: whole && replay ? `${d.log}\n\nReplay: ${replay}` : d.log }),
    ready: packed,
  });
  void packed?.then(() => {
    const pre = root?.querySelector('pre');
    if (replay && pre) pre.textContent += `\nA replay of the battle (${Math.ceil(replay.length / 1024)} KB)`;
  });
}

/** What stands in front of feedback in the form, and in its Battle field, to tell it from a bug. */
export const FEEDBACK_MARK = '[FEEDBACK]';

/** Open the box for feedback, which goes to the same form. It adds only the version. */
export function openFeedback(onClose: () => void): void {
  openBox(onClose, {
    html: `
      <h2>Feedback</h2>
      <p>What do you like, what is missing, what would you change? The game adds its version, and nothing else.</p>
      <label for="feedback-text">Your feedback</label>
      <textarea id="feedback-text" class="tall" required maxlength="4000"></textarea>
      <label for="feedback-email">Your email, if you'd like a reply (optional)</label>
      <input id="feedback-email" type="email" maxlength="200" autocomplete="email">`,
    send: 'Send feedback',
    must: 'feedback-text',
    empty: 'Please write something first.',
    thanks: 'Your feedback has been sent.',
    fields: (value) => ({ what: `${FEEDBACK_MARK} ${value('feedback-text')}`, expected: '(feedback, not a bug)', email: value('feedback-email'), version: BUILD, battle: FEEDBACK_MARK }),
  });
}

/** Lay a box over the game, and send what is written in it to the form. */
function openBox(onClose: () => void, box: Box): HTMLElement | null {
  if (document.getElementById('bug-report')) return null;
  if (!document.getElementById('bug-report-css')) {
    const style = document.createElement('style');
    style.id = 'bug-report-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const root = document.createElement('div');
  root.id = 'bug-report';
  root.innerHTML = `
    <form><div class="fields">${box.html}</div>
      <div class="note" aria-live="polite"></div>
      <div class="buttons">
        <button type="submit" class="send">${box.send}</button>
        <button type="button" class="close">Close</button>
        <a class="form-link" href="#" target="_blank" rel="noopener">Open the form instead</a>
      </div>
    </form>`;
  document.body.append(root);

  const form = root.querySelector('form')!;
  const value = (id: string) => root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!.value.trim();
  const must = root.querySelector<HTMLTextAreaElement>(`#${box.must}`)!;
  const note = root.querySelector<HTMLElement>('.note')!;
  const send = root.querySelector<HTMLButtonElement>('.send')!;
  const link = root.querySelector<HTMLAnchorElement>('.form-link')!;

  const fields = (whole = false) => {
    const p = new URLSearchParams();
    for (const [name, says] of Object.entries(box.fields(value, whole))) p.set(ENTRY[name as keyof typeof ENTRY], says);
    return p;
  };
  // the same report as a filled-in form, for when sending from here does not work
  const refreshLink = () => (link.href = `${FORM}/viewform?usp=pp_url&${fields().toString()}`);
  refreshLink();
  root.addEventListener('input', refreshLink);

  const close = () => {
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    onClose();
  };
  // keys typed here are for the box, not the game
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    e.stopPropagation();
  };
  document.addEventListener('keydown', onKey, true);
  root.addEventListener('keyup', (e) => e.stopPropagation());
  root.querySelector('.close')!.addEventListener('click', close);
  root.addEventListener('pointerdown', (e) => {
    // a tap beside it, to put away a phone's keyboard, must not lose what was written
    const written = [...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')].some((f) => f.value.trim());
    if (e.target === root && !written) close();
  });

  const submit = async () => {
    if (!must.value.trim()) {
      note.textContent = box.empty;
      must.focus();
      return;
    }
    send.disabled = true;
    note.textContent = 'Sending…';
    try {
      await box.ready;
      // Google Forms takes a plain form post; the answer cannot be read from here, so a network failure is all we can catch
      await fetch(`${FORM}/formResponse`, { method: 'POST', mode: 'no-cors', body: fields(true) });
      form.innerHTML = `<h2>Thank you</h2><p>${box.thanks}</p>
        <div class="buttons"><button type="button" class="close">Close</button></div>`;
      const btn = form.querySelector<HTMLButtonElement>('.close')!;
      btn.addEventListener('click', close);
      btn.focus();
    } catch {
      send.disabled = false;
      note.textContent = 'It could not be sent from here. Use "Open the form instead"; your words are already in it.';
    }
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void submit();
  });
  must.focus();
  return root;
}
