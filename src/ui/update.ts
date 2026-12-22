// Keeps players on the newest version. GitHub Pages lets a browser use its copy of the page for ten minutes
// without asking, and a tab can stay open for days. So the build writes the commit it was made from into
// version.json, and the game asks for that file, past every cache, and compares.

import { COMMIT } from './bugReport';

/** The version this tab has already reloaded for, so that it never reloads twice for the same one. */
const TRIED_KEY = 'uncivil.updateTried';
/** Don't hold up the start of the game longer than this for an answer. */
const PATIENCE = 1500;
/** Ask again at most this often, when the player comes back to the main menu or to the tab. */
const EVERY = 5 * 60_000;

let newest: string | null = null;
let asked = 0;

/** Only the live site has a version to compare: not the dev server, a local build or the single-file one. */
const live = () => /^[0-9a-f]{7}$/.test(COMMIT) && location.protocol.startsWith('http');

async function ask(): Promise<boolean> {
  if (!live()) return false;
  asked = Date.now();
  try {
    const r = await fetch(`version.json?t=${asked}`, { cache: 'no-store' });
    const commit = r.ok ? ((await r.json()) as { commit?: unknown }).commit : null;
    newest = typeof commit === 'string' && commit !== COMMIT ? commit : null;
  } catch {
    // offline, or the file is missing: play on with what there is
  }
  return newest !== null;
}

/** Fetch the page anew, past the browser's copy of it, and start over. */
export async function getNewVersion(): Promise<void> {
  try {
    await fetch(location.href, { cache: 'reload' });
  } catch {
    // the reload below asks the server by itself in most browsers
  }
  location.reload();
}

/**
 * Before the game starts, when there is nothing to lose: if there is a newer version, load it.
 * True if the page is about to be reloaded, so the game should not start.
 */
export async function updateAtStart(): Promise<boolean> {
  const newer = await Promise.race([ask(), new Promise<boolean>((done) => setTimeout(() => done(false), PATIENCE))]);
  if (!newer || !newest) return false;
  try {
    if (sessionStorage.getItem(TRIED_KEY) === newest) return false; // it did not help: the main menu still offers it
    sessionStorage.setItem(TRIED_KEY, newest);
  } catch {
    return false; // without a memory it could reload forever
  }
  void getNewVersion();
  return true;
}

/** Whether a newer version is known to be out. */
export const updateReady = (): boolean => newest !== null;

/** While the main menu is open: `f` is called when a newer version turns up. Returns a function that stops it. */
export function watchUpdates(f: () => void): () => void {
  let on = true;
  const check = () => {
    if (document.hidden || newest || Date.now() - asked < EVERY) return;
    void ask().then((newer) => newer && on && f());
  };
  check();
  const timer = setInterval(check, 60_000);
  document.addEventListener('visibilitychange', check);
  return () => {
    on = false;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', check);
  };
}
