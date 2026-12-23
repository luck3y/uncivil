// The service worker: it stands between the game and the network, so that the game also opens without one.
// src/ui/offline.ts registers it, and fills and tidies the cache. This file knows nothing about versions, so it
// rarely has to change.
//
//  - The page itself comes from the network whenever there is one, past the browser's own copy, so that nobody is
//    stuck on an old version. The kept copy is for when there is no answer.
//  - Files in assets/ have a hash of what is in them in their names, so a kept copy is always right.
//  - version.json and files.json are never kept: they are how the game learns about new versions.

const CACHE = 'uncivil-files';
const PAGE = new URL('./', self.location).href;
const ASSETS = new URL('assets/', self.location).href;
const ALWAYS_ASK = ['version.json', 'files.json'].map((f) => new URL(f, self.location).href);
/** How long to wait for the page before opening the kept copy, in ms. */
const PATIENCE = 4000;

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

const keep = async (key, response) => {
  if (response.status === 200 && response.type === 'basic') await (await caches.open(CACHE)).put(key, response.clone()).catch(() => {});
  return response;
};
const kept = async (key) => (await caches.open(CACHE)).match(key);

async function openPage(event) {
  const fresh = fetch(PAGE, { cache: 'no-cache' }).then((r) => (r.ok && !r.redirected ? keep(PAGE, r) : r));
  event.waitUntil(fresh.catch(() => {}));
  const old = await kept(PAGE);
  if (!old) return fresh;
  const late = new Promise((done) => setTimeout(() => done(old), PATIENCE));
  return Promise.race([fresh.then((r) => (r.ok ? r : old), () => old), late]);
}

const openAsset = async (request) => (await kept(request.url)) ?? keep(request.url, await fetch(request));

async function openOther(request) {
  try {
    return await keep(request.url, await fetch(request));
  } catch (error) {
    const old = await kept(request.url);
    if (old) return old;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = request.url.split(/[?#]/)[0];
  if (request.method !== 'GET' || !url.startsWith(PAGE) || ALWAYS_ASK.includes(url) || request.headers.has('range')) return;
  if (request.mode === 'navigate') {
    // only the game's own page: anything else at this address is none of our business
    if (url === PAGE || url === `${PAGE}index.html`) event.respondWith(openPage(event));
  } else if (url.startsWith(ASSETS)) event.respondWith(openAsset(request));
  else if (url !== PAGE) event.respondWith(openOther(request));
});
