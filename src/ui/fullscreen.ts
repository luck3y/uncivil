// The main menu's Full screen button. What it can do depends on the device:
//  - most browsers (computers, Android, iPad) let the page go full screen, and Android can also hold it sideways;
//  - some only let the game be installed, and hand the page a way to ask for that;
//  - iPhones do neither for a web page, so the button shows how to put the game on the home screen, where it
//    opens without the browser's bars (public/manifest.webmanifest and the apple- tags in index.html).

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
window.addEventListener('appinstalled', () => (install = null));

const allowed = () => !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) && !!(page.requestFullscreen || page.webkitRequestFullscreen);
export const isFullscreen = (): boolean => !!(doc.fullscreenElement || doc.webkitFullscreenElement);

/** What the button says and explains here, or null when the game already has the whole screen for good. */
export function fullscreenButton(): { label: string; hint: string } | null {
  if (isFullscreen()) return { label: 'Leave full screen', hint: 'Bring the browser back.' };
  // installed on a computer, the game has a window of its own, which can still fill the screen
  if (installed && (matchMedia('(display-mode: fullscreen)').matches || !allowed())) return null;
  if (allowed()) return { label: 'Full screen', hint: "Hide the browser and give the game the whole screen. Press this again to go back." };
  if (install) return { label: 'Full screen', hint: 'Install the game on this device, so that it opens without the browser around it.' };
  return { label: 'Full screen', hint: 'How to get the game without the browser around it on this device.' };
}

async function enter(): Promise<void> {
  // the whole page, not only the game, so that boxes laid over the game show too
  if (page.requestFullscreen) await page.requestFullscreen({ navigationUI: 'hide' });
  else page.webkitRequestFullscreen?.();
  // phones: hold the game sideways. Computers and iPads refuse, which is fine.
  const turn = screen.orientation as ScreenOrientation & { lock?: (to: string) => Promise<void> };
  await turn?.lock?.('landscape').catch(() => {});
}

/**
 * The button was pressed. `onOpen` runs if the steps are shown, and `onClose` when they are put away.
 * Waits for the end of the press: touch screens allow nothing of this before the finger is lifted.
 */
export function pressFullscreen(onOpen: () => void, onClose: () => void): void {
  const explain = () => {
    onOpen();
    showSteps(onClose);
  };
  const go = async () => {
    if (isFullscreen()) {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (allowed()) await enter();
    else if (install) {
      const ask = install;
      install = null; // each one can be used only once
      await ask.prompt();
    } else explain();
  };
  window.addEventListener('pointerup', () => void go().catch(explain), { once: true });
}

/** `f` is called when the page goes full screen or comes back. Returns a function that stops it. */
export function watchFullscreen(f: () => void): () => void {
  const names = ['fullscreenchange', 'webkitfullscreenchange'];
  names.forEach((n) => document.addEventListener(n, f));
  return () => names.forEach((n) => document.removeEventListener(n, f));
}

// --- the steps ------------------------------------------------------------------

/** What to do on this device, in order, and a word to go with it. */
function steps(): { intro: string; list: string[]; note?: string } {
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (apple) {
    // inside another app (a mail or social app), where there is no home screen button
    const inApp = !/Safari\//.test(ua) || /FBAN|FBAV|Instagram/.test(ua);
    return {
      intro: "This browser won't let a web page fill the screen, but the game can go on your home screen and open like an app.",
      list: [
        ...(inApp ? ['Open this page in Safari.'] : []),
        "Tap <b>Share</b>, the square with an arrow pointing up. If you can't see it, look under the <b>•••</b> button.",
        'Choose <b>Add to Home Screen</b>. You may have to scroll down to it.',
        'If there is an <b>Open as Web App</b> switch, leave it on. Tap <b>Add</b>.',
        'Open <b>Most Uncivil</b> from your home screen, and turn your device sideways.',
      ],
      note: "The home screen game may keep its own saves. If your campaign isn't there, save it to a file here with Save / Load, and load that file there.",
    };
  }
  if (/Android/.test(ua))
    return {
      intro: "This browser won't let the game fill the screen, but it can go on your home screen and open like an app.",
      list: [
        ...(/; wv\)|FBAN|FBAV|Instagram/.test(ua) ? ['Open this page in Chrome.'] : []),
        "Open the browser's menu, often <b>⋮</b>.",
        'Choose <b>Add to Home screen</b> or <b>Install app</b>.',
        'Open <b>Most Uncivil</b> from your home screen.',
      ],
    };
  return {
    intro: "This browser won't let the game fill the screen by itself, but you can do it.",
    list: ['Press <b>F11</b>, or on a Mac <b>Control + Command + F</b>.', 'Press the same keys to come back.'],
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

function showSteps(onClose: () => void): void {
  if (document.getElementById('fullscreen-steps')) return;
  const { intro, list, note } = steps();
  const root = document.createElement('section');
  root.id = 'fullscreen-steps';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Full screen');
  root.innerHTML = `<style>${CSS}</style><div><h2>Full screen</h2><p>${intro}</p><ol>${list.map((s) => `<li>${s}</li>`).join('')}</ol>${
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
