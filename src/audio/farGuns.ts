// Now and then on the menus, guns far away, and very occasionally a volley of muskets. They follow the Sounds tick box and volume.

import { music } from './music';
import { sfx } from './sfx';

/** How loud the nearest of them are. */
const FAR = 0.13;
const FAR_VOLLEY = 0.13;
/** How many of the times something is heard, it is a volley. */
const VOLLEYS = 0.15;

/** Seconds of quiet before the next one. */
const quiet = () => 20 + Math.random() * 40;

let started = false;

export function startFarGuns() {
  if (started) return;
  started = true;
  const next = (seconds: number) =>
    window.setTimeout(() => {
      if (music.onMenus && !document.hidden) fire();
      next(quiet());
    }, seconds * 1000);
  next(10 + Math.random() * 15);
}

/** Usually one shot of a cannon, sometimes a second or a third from the same battery. */
function fire() {
  sfx.play(() => {}); // the first sound of a visit loads the clips
  if (Math.random() < VOLLEYS) return void later(1.5, 'volley', FAR_VOLLEY);
  const shots = Math.random() < 0.65 ? 1 : Math.random() < 0.7 ? 2 : 3;
  let wait = 1.5;
  for (let i = 0; i < shots; i++) {
    later(wait, 'cannon', FAR);
    wait += 1.2 + Math.random() * 2.5;
  }
}

function later(seconds: number, what: 'cannon' | 'volley', loudest: number) {
  const vol = loudest * (0.6 + Math.random() * 0.4);
  window.setTimeout(() => {
    if (music.onMenus) sfx.play((s, t) => s.farAway(what, t, vol));
  }, seconds * 1000);
}
