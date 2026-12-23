// Lets the game open and play without a network, once it is installed (public/sw.js does the serving).
//
// Everybody's browser keeps the files it has already loaded. A game that is installed, on a computer or on a
// phone's home screen, also gets all of the others, about 15 MB, in the background: a visitor to the web page
// should not have to pay for a download that they never asked for.

import { installed } from './fullscreen';

/** The same name as in public/sw.js. */
const CACHE = 'uncivil-files';
/** Downloads at the same time. */
const LANES = 4;
/** Wait this long, so as not to compete with the game for the network while it starts. */
const LATER = 8000;

const at = (file: string) => new URL(file, document.baseURI).href;

/** The files of the newest version, which the build lists (vite.config.ts). */
async function newestFiles(): Promise<string[]> {
  const r = await fetch('files.json', { cache: 'no-store' });
  if (!r.ok) throw new Error(`files.json: ${r.status}`);
  return ((await r.json()) as string[]).map(at);
}

/** Drops files of older versions, and with `all` fetches those that are missing. */
async function tidy(all: boolean): Promise<void> {
  const wanted = new Set(await newestFiles());
  // this tab runs an older version, and may still need its files: leave it to the next start
  if (!wanted.has(import.meta.url.split('?')[0])) return;
  const cache = await caches.open(CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  if (all) {
    const missing = [...wanted].filter((u) => !have.has(u));
    const lane = async () => {
      for (let u = missing.pop(); u; u = missing.pop()) await cache.add(u);
    };
    await Promise.all(Array.from({ length: LANES }, lane));
  }
  // last, so that an update that stops halfway leaves the old version whole
  await Promise.all([...have].filter((u) => !wanted.has(u)).map((u) => cache.delete(u)));
}

/** Runs once, when the game starts. Whatever goes wrong here, the game plays on. */
export function startOffline(): void {
  // the dev server's files change all the time, and the single-file build has no server
  if (import.meta.env.DEV || !location.protocol.startsWith('http') || !('serviceWorker' in navigator)) return;
  void navigator.serviceWorker.register('sw.js').catch(() => {});
  const run = (all: boolean) => {
    // the saved campaign lives in the browser too: ask it not to clear an installed game's storage
    if (all) void navigator.storage?.persist?.().catch(() => {});
    void tidy(all).catch(() => {}); // no network: the next start will do it
  };
  setTimeout(() => run(installed), LATER);
  window.addEventListener('appinstalled', () => run(true));
}
