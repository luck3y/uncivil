// The main menu's Full screen and Install buttons. What they can do depends on the device:
//  - most browsers (computers, Android, iPad) let the page go full screen, and Android can also hold it sideways;
//  - Chrome, Edge, Brave and others like them hand the page a way to ask whether to install the game;
//  - iPhones, iPads and Macs don't, so there Install shows how to put the game on the home screen or in the Dock,
//    where it opens without the browser's bars (public/manifest.webmanifest and the apple- tags in index.html).
//    iPhones have no full screen for a web page either, so they get only Install.

/** The old names Safari uses on some iPads and Macs. */
type OldDocument = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
type OldElement = HTMLElement & { webkitRequestFullscreen?: () => void };
/** What a browser sends when the game can be installed. */
type InstallEvent = Event & { prompt(): Promise<unknown> };

const doc = document as OldDocument;
const page = document.documentElement as OldElement;

/** Opened from the home screen, so without the browser's bars already. Asked once, before any full screen of our own. */
export const installed =
  matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

let install: InstallEvent | null = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // keep it for the button
  install = e as InstallEvent;
});
let done = false;
window.addEventListener('appinstalled', () => {
  install = null;
  done = true;
});

const agent = navigator.userAgent;
/** An iPhone or iPad. iPads say they are Macs, but Macs have no touch screens. */
const apple = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
const android = /Android/.test(agent);
/** Browsers on a computer that can install a page: those built on Chrome, and Safari. Not Firefox. */
const canInstall = /Chrome\/|Safari\//.test(agent);

const allowed = () => !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) && !!(page.requestFullscreen || page.webkitRequestFullscreen);
export const isFullscreen = (): boolean => !!(doc.fullscreenElement || doc.webkitFullscreenElement);

/** What the button says and explains here, or null when the game already has the whole screen for good. */
export function fullscreenButton(): { label: string; hint: string } | null {
  if (isFullscreen()) return { label: 'Leave full screen', hint: 'Bring the browser back.' };
  // installed on a computer, the game has a window of its own, which can still fill the screen
  if (installed && (matchMedia('(display-mode: fullscreen)').matches || !allowed())) return null;
  if (allowed()) return { label: 'Full screen', hint: "Hide the browser and give the game the whole screen. Press this again to go back." };
  if (installButton()) return null; // the same thing, by a better name
  return { label: 'Full screen', hint: 'How to get the game without the browser around it on this device.' };
}

/** What the Install button says, or null when the game is installed or this browser can't do it. */
export function installButton(): { label: string; hint: string } | null {
  if (installed || done || !location.protocol.startsWith('http') || !(install || apple || android || canInstall)) return null;
  return { label: 'Install', hint: 'Put the game on this device like an app. It opens without the browser around it, and plays without a network.' };
}

async function enter(): Promise<void> {
  // the whole page, not only the game, so that boxes laid over the game show too
  if (page.requestFullscreen) await page.requestFullscreen({ navigationUI: 'hide' });
  else page.webkitRequestFullscreen?.();
  // phones: hold the game sideways. Computers and iPads refuse, which is fine.
  const turn = screen.orientation as ScreenOrientation & { lock?: (to: string) => Promise<void> };
  await turn?.lock?.('landscape').catch(() => {});
  if (!installed) return;
  // Esc means "back" in the game, and would leave the full screen as well. Held down, it still does.
  const keys = (navigator as Navigator & { keyboard?: { lock?: (keys: string[]) => Promise<void> } }).keyboard;
  await keys?.lock?.(['Escape']).catch(() => {});
}

/** Remembers that the player of an installed game would rather have a window. */
const WINDOW_KEY = 'uncivil.window';

/**
 * Computers open an installed game in a window, whatever the manifest asks for, and let a page fill the screen only
 * after a click or a key. So it does that at the first one, unless the player left the full screen last time.
 */
export function fillScreenWhenInstalled(): void {
  if (!installed || apple || android || !allowed() || matchMedia('(display-mode: fullscreen)').matches) return;
  let windowed = false;
  try {
    windowed = localStorage.getItem(WINDOW_KEY) === '1';
  } catch {
    // no storage: fill the screen every time
  }
  watchScreen(() => {
    try {
      if (isFullscreen()) localStorage.removeItem(WINDOW_KEY);
      else localStorage.setItem(WINDOW_KEY, '1');
    } catch {
      // not remembered, then
    }
  });
  if (windowed) return;
  const first = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key === 'Escape') return; // doesn't count as asking for anything
    window.removeEventListener('pointerup', first, true);
    window.removeEventListener('keydown', first, true);
    if (!isFullscreen()) void enter().catch(() => {});
  };
  window.addEventListener('pointerup', first, true);
  window.addEventListener('keydown', first, true);
}

/** Install was pressed: the browser asks, or the steps are shown. See pressFullscreen. */
export function pressInstall(onOpen: () => void, onClose: () => void): void {
  const go = async () => {
    const ask = install;
    install = null; // each one can be used only once
    if (ask) {
      await ask.prompt();
      return;
    }
    onOpen();
    showSteps('Install', installSteps(), onClose);
  };
  window.addEventListener('pointerup', () => void go().catch(() => {}), { once: true });
}

/**
 * The button was pressed. `onOpen` runs if the steps are shown, and `onClose` when they are put away.
 * Waits for the end of the press: touch screens allow nothing of this before the finger is lifted.
 */
export function pressFullscreen(onOpen: () => void, onClose: () => void): void {
  const explain = () => {
    onOpen();
    showSteps('Full screen', FULL_STEPS, onClose);
  };
  const go = async () => {
    if (isFullscreen()) {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (allowed()) await enter();
    else explain();
  };
  window.addEventListener('pointerup', () => void go().catch(explain), { once: true });
}

/** `f` is called when the page goes full screen or comes back. Returns a function that stops it. */
function watchScreen(f: () => void): () => void {
  const names = ['fullscreenchange', 'webkitfullscreenchange'];
  names.forEach((n) => document.addEventListener(n, f));
  return () => names.forEach((n) => document.removeEventListener(n, f));
}

/** The same, and also when the game can be, or has been, installed. */
export function watchFullscreen(f: () => void): () => void {
  const installs = ['beforeinstallprompt', 'appinstalled'];
  installs.forEach((n) => window.addEventListener(n, f));
  const stop = watchScreen(f);
  return () => {
    stop();
    installs.forEach((n) => window.removeEventListener(n, f));
  };
}

// --- the steps ------------------------------------------------------------------

/** What to do, in order, and a word to go with it. */
type Steps = { intro: string; list: string[]; note?: string };

const FULL_STEPS: Steps = {
  intro: "This browser won't let the game fill the screen by itself, but you can do it.",
  list: ['Press <b>F11</b>, or on a Mac <b>Control + Command + F</b>.', 'Press the same keys to come back.'],
};

const OWN_SAVES = "The installed game may keep its own saves. If your campaign isn't there, save it to a file here with Profile, and load that file there.";

/** How to install the game on this device. */
function installSteps(): Steps {
  const ua = agent;
  if (apple) {
    // inside another app (a mail or social app), where there is no home screen button
    const inApp = !/Safari\//.test(ua) || /FBAN|FBAV|Instagram/.test(ua);
    return {
      intro: "The game can go on your home screen and open like an app.",
      list: [
        ...(inApp ? ['Open this page in Safari.'] : []),
        "Tap <b>Share</b>, the square with an arrow pointing up. If you can't see it, look under the <b>•••</b> button.",
        'Choose <b>Add to Home Screen</b>. You may have to scroll down to it.',
        'If there is an <b>Open as Web App</b> switch, leave it on. Tap <b>Add</b>.',
        'Open <b>Most Uncivil</b> from your home screen, and turn your device sideways.',
      ],
      note: OWN_SAVES,
    };
  }
  if (android)
    return {
      intro: "The game can go on your home screen and open like an app.",
      list: [
        ...(/; wv\)|FBAN|FBAV|Instagram/.test(ua) ? ['Open this page in Chrome.'] : []),
        "Open the browser's menu, often <b>⋮</b>.",
        'Choose <b>Add to Home screen</b> or <b>Install app</b>.',
        'Open <b>Most Uncivil</b> from your home screen.',
      ],
    };
  if (!/Chrome\//.test(ua))
    return {
      intro: 'The game can go in your Dock and open like an app.',
      list: ["Open Safari's <b>File</b> menu.", 'Choose <b>Add to Dock</b>, and then <b>Add</b>.', 'Open <b>Most Uncivil</b> from the Dock.'],
      note: OWN_SAVES,
    };
  return {
    intro: 'The game can have a window of its own, like an app. Your browser has to do it:',
    list: [
      'Look for a small <b>install</b> picture at the right end of the address bar, and click it.',
      "If it isn't there, open the browser's menu and look for <b>Install Most Uncivil</b>. It may be under Save and share, Apps or More tools.",
    ],
    note: 'If the browser offers to open Most Uncivil instead, it is already installed.',
  };
}

const CSS = `
#fullscreen-steps { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #2b2419; }
#fullscreen-steps div { background: #efe3c2; border: 4px solid #6b4527; box-shadow: 0 0 0 3px #2b2419, 0 8px 30px rgba(0,0,0,.6);
  width: min(560px, 90vw); max-height: 92vh; overflow: auto; padding: 14px 22px 18px; box-sizing: border-box; }
#fullscreen-steps h2 { margin: 0 0 4px; font-size: 32px; color: #8f2a1c; font-weight: normal; }
#fullscreen-steps p, #fullscreen-steps ol { margin: 0 0 10px; font-size: 20px; line-height: 1.15; }
#fullscreen-steps ol { padding-left: 26px; }
#fullscreen-steps li { margin-bottom: 6px; }
#fullscreen-steps b { color: #8f2a1c; font-weight: normal; }
#fullscreen-steps button { font: 22px VT323, Georgia, serif; padding: 6px 22px; cursor: pointer; border: 3px solid #2b2419;
  background: #c99a2e; color: #2b2419; }
`;

function showSteps(title: string, { intro, list, note }: Steps, onClose: () => void): void {
  if (document.getElementById('fullscreen-steps')) return;
  const root = document.createElement('section');
  root.id = 'fullscreen-steps';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', title);
  root.innerHTML = `<style>${CSS}</style><div><h2>${title}</h2><p>${intro}</p><ol>${list.map((s) => `<li>${s}</li>`).join('')}</ol>${
    note ? `<p>${note}</p>` : ''
  }<button type="button">Close</button></div>`;
  document.body.append(root);
  const close = () => {
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    onClose();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    e.stopPropagation();
  };
  document.addEventListener('keydown', onKey, true);
  const button = root.querySelector('button')!;
  button.addEventListener('click', close);
  root.addEventListener('click', (e) => e.target === root && close());
  button.focus({ preventScroll: true });
}
