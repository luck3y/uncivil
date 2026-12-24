// Save as video, on the Replays screen: a box to choose what the video shows, and then how far along it is.
// Like the list of changes it is a web page box over the game.

import type { Replay } from '../replay';
import type { FilmNews, FilmOptions } from './film';
import { DIALOG_SECONDS, getDialogSeconds, getVolume } from './settings';

const CSS = `
#film { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font: 20px/1.15 VT323, Georgia, serif; color: #2b2419; }
#film.busy { background: none; align-items: flex-end; padding-bottom: 3vh; box-sizing: border-box; }
#film .box { background: #efe3c2; border: 4px solid #6b4527; box-shadow: 0 0 0 3px #2b2419, 0 8px 30px rgba(0,0,0,.6);
  width: min(760px, 94vw); max-height: 96vh; display: flex; flex-direction: column; padding: 14px 22px; box-sizing: border-box; }
#film h2 { margin: 0 0 2px; font-size: 34px; line-height: 1; color: #8f2a1c; font-weight: normal; }
#film p { margin: 0 0 8px; }
#film .parts { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 0 26px; overflow-y: auto; min-height: 60px; scrollbar-color: #6b4527 #d9c79c; padding: 3px; }
#film fieldset { border: 0; margin: 0 0 8px; padding: 0; min-width: 0; }
#film legend { color: #2f4e8c; font-size: 24px; padding: 0; }
#film label { display: flex; align-items: center; gap: 8px; min-height: 30px; }
#film label.off { opacity: .45; }
#film label > span { flex: 1; }
#film label > output { width: 62px; text-align: right; }
#film input[type=checkbox] { width: 20px; height: 20px; margin: 0; accent-color: #6b4527; }
#film input[type=range] { width: 120px; accent-color: #6b4527; }
#film select { font: 20px VT323, Georgia, serif; background: #fbf5e4; color: #2b2419; border: 2px solid #8a6a45; padding: 1px 4px; }
#film small { display: block; font-size: 17px; line-height: 1.05; color: #5c4c33; margin: 0 0 4px; }
#film progress { width: 100%; height: 20px; accent-color: #c99a2e; }
#film .wrong { color: #8f2a1c; }
#film .buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin-top: 8px; }
#film button { font: 22px VT323, Georgia, serif; padding: 4px 18px; cursor: pointer; border: 3px solid #2b2419; background: #d9c79c; color: #2b2419; }
#film button.yes { background: #c99a2e; }
`;

const KEY = 'uncivil.video';

const usual = (r: Replay): FilmOptions => ({
  dialog: true,
  seconds: getDialogSeconds(),
  speed: 1,
  from: 1,
  to: r.turn,
  title: true,
  panel: true,
  evalBar: r.advanced.includes('evalbar'),
  summary: true,
  address: true,
  levels: { music: getVolume('music') || 0.5, sfx: getVolume('sfx') || 1, speech: getVolume('speech') || 1 },
  fps: 30,
  quality: 2.5,
});

/** As chosen the last time, but for the turns, which are each battle's own. */
function remembered(r: Replay): FilmOptions {
  const o = usual(r);
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<FilmOptions>;
    for (const k of Object.keys(o) as (keyof FilmOptions)[]) if (typeof kept[k] === typeof o[k] && k !== 'from' && k !== 'to') Object.assign(o, { [k]: k === 'levels' ? { ...o.levels, ...kept.levels } : kept[k] });
  } catch {
    /* the usual ones, then */
  }
  return o;
}

export const minutes = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const megabytes = (n: number): string => `${n < 1e7 ? (n / 1e6).toFixed(1) : Math.round(n / 1e6)} MB`;

type Tag = keyof HTMLElementTagNameMap;
function add<K extends Tag>(to: HTMLElement, tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  to.append(e);
  return e;
}

/** An empty box over the game, which gets no keys while it is up. */
function open(name: string, onEscape: () => void) {
  if (!document.getElementById('film-css')) {
    const style = document.createElement('style');
    style.id = 'film-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const root = document.createElement('div');
  root.id = 'film';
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

/** Ask what the video is to show. Null if the player thinks better of it. */
export function askFilm(replay: Replay, title: string): Promise<FilmOptions | null> {
  return new Promise((resolve) => {
    const o = remembered(replay);
    const done = (go: boolean) => {
      ui.close();
      if (go) {
        try {
          localStorage.setItem(KEY, JSON.stringify(o));
        } catch {
          /* not remembered, then */
        }
      }
      resolve(go ? o : null);
    };
    const ui = open('Save as video', () => done(false));
    add(ui.box, 'p', `${title}. The video is made on this device, faster than it plays, and nothing is sent anywhere.`);
    const parts = add(ui.box, 'div', '', 'parts');
    const part = (name: string) => {
      const f = add(parts, 'fieldset');
      add(f, 'legend', name);
      return f;
    };
    const onChange: (() => void)[] = [];
    const changed = () => onChange.forEach((f) => f());
    const row = (to: HTMLElement, name: string, when?: () => boolean) => {
      const label = add(to, 'label');
      const place = (control: HTMLInputElement | HTMLSelectElement, first = false) => {
        const span = document.createElement('span');
        span.textContent = name;
        label.append(...(first ? [control, span] : [span, control]));
        if (when) {
          onChange.push(() => {
            control.disabled = !when();
            label.classList.toggle('off', !when());
          });
        }
      };
      return { label, place };
    };
    type Ticks = 'dialog' | 'title' | 'panel' | 'evalBar' | 'summary' | 'address';
    const tick = (to: HTMLElement, name: string, key: Ticks) => {
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = o[key];
      input.onchange = () => {
        o[key] = input.checked;
        changed();
      };
      row(to, name).place(input, true);
    };
    const slide = (to: HTMLElement, name: string, [min, max, step]: number[], value: number, says: (v: number) => string, set: (v: number) => void, when?: () => boolean) => {
      const input = document.createElement('input');
      input.type = 'range';
      Object.assign(input, { min, max, step });
      input.value = String(value);
      const { label, place } = row(to, name, when);
      place(input);
      const out = add(label, 'output', says(value));
      input.oninput = () => {
        set(Number(input.value));
        out.textContent = says(Number(input.value));
      };
    };
    const pick = (to: HTMLElement, name: string, choices: [number, string][], value: () => number, set: (v: number) => void) => {
      const select = document.createElement('select');
      for (const [v, words] of choices) select.add(new Option(words, String(v)));
      select.onchange = () => {
        set(Number(select.value));
        changed();
      };
      onChange.push(() => (select.value = String(value())));
      row(to, name).place(select);
    };

    const battle = part('The battle');
    pick(battle, 'Speed', [[1, 'Normal'], [2, '2 times'], [4, '4 times'], [10, '10 times']], () => o.speed, (v) => (o.speed = v));
    const turns = Array.from({ length: replay.turn }, (_, i): [number, string] => [i + 1, `Turn ${i + 1}`]);
    pick(battle, 'From', turns, () => o.from, (v) => {
      o.from = v;
      o.to = Math.max(o.to, v);
    });
    pick(battle, 'To the end of', turns, () => o.to, (v) => {
      o.to = v;
      o.from = Math.min(o.from, v);
    });

    const talk = part('Dialog');
    tick(talk, 'Show the dialog', 'dialog');
    slide(talk, 'Each line stays', [DIALOG_SECONDS.min, DIALOG_SECONDS.max, 0.5], o.seconds, (v) => `${v} s`, (v) => (o.seconds = v), () => o.dialog);
    add(talk, 'small', 'Lines move on by themselves, at reading speed however fast the battle goes.');

    const show = part('Show');
    tick(show, 'A title at the start', 'title');
    tick(show, 'The side panel', 'panel');
    tick(show, 'The eval bar', 'evalBar');
    tick(show, 'The battle summary at the end', 'summary');
    tick(show, "The game's web address", 'address');

    const sound = part('Sound');
    const percent = (v: number) => (v ? `${Math.round(v * 100)}%` : 'Off');
    const level = (name: string, key: keyof FilmOptions['levels'], when?: () => boolean) => slide(sound, name, [0, 1, 0.05], o.levels[key], percent, (v) => (o.levels[key] = v), when);
    level('Music', 'music');
    level('Sounds', 'sfx');
    level('Voices', 'speech', () => o.dialog || !!replay.crab);
    add(sound, 'small', 'The voices mumble. A video cannot record the ones that read aloud.');

    const file = part('The file');
    pick(file, 'Quality', [[1.5, 'Small file'], [2.5, 'Normal'], [6, 'Best']], () => o.quality, (v) => (o.quality = v));
    pick(file, 'Movement', [[30, 'Normal, 30 a second'], [60, 'Smooth, 60 a second']], () => o.fps, (v) => (o.fps = v as 30 | 60));

    const buttons = add(ui.box, 'div', '', 'buttons');
    add(buttons, 'button', 'Cancel').onclick = () => done(false);
    const go = add(buttons, 'button', 'Make the video', 'yes');
    go.onclick = () => done(true);
    changed();
    go.focus({ preventScroll: true });
  });
}

/** How far along the video is, with buttons to stop. */
export function filmProgress() {
  let stop: false | 'keep' | 'drop' = false;
  const ui = open('Making the video', () => {});
  ui.root.classList.add('busy');
  const says = add(ui.box, 'p', 'Starting...');
  const bar = add(ui.box, 'progress');
  bar.max = 1;
  bar.value = 0;
  const buttons = add(ui.box, 'div', '', 'buttons');
  add(buttons, 'button', 'Cancel').onclick = () => (stop = 'drop');
  const keep = add(buttons, 'button', 'Stop here and save');
  keep.onclick = () => {
    stop = 'keep';
    keep.disabled = true;
  };
  // closing the page would lose it
  const warn = (e: BeforeUnloadEvent) => e.preventDefault();
  window.addEventListener('beforeunload', warn);
  return {
    stopped: () => stop,
    tell(n: FilmNews) {
      const sound = n.stage === 'sound';
      if (sound) keep.remove();
      says.textContent = sound ? `Adding the sound to ${minutes(n.seconds)} of video.` : `${minutes(n.seconds)} of video so far, ${megabytes(n.bytes)}. You can use other tabs meanwhile, but keep this one open.`;
      bar.value = sound ? 0.9 + n.done * 0.1 : n.done * 0.9;
    },
    close() {
      window.removeEventListener('beforeunload', warn);
      ui.close();
    },
  };
}
