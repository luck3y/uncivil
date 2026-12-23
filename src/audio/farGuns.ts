// Now and then on the menus, a cannon or a volley of muskets from the two armies across the field in the picture (backdrop.png).
// They follow the Sounds tick box and volume.

import { music } from './music';
import { sfx } from './sfx';

/** How loud the loudest of them are. In a battle a cannon is 1.8. */
const CANNON = 0.6;
const VOLLEY = 0.55;
/** How many of the times something is heard, it is a volley. */
const VOLLEYS = 0.3;
/** How often the other army answers a battery. */
const ANSWERS = 0.45;
/** Where the two armies stand in the picture, from -1 on the left to 1 on the right. */
const ARMIES = [-0.2, 0.55];

/** Seconds of quiet before the next one. */
const quiet = () => 10 + Math.random() * 18;

let started = false;

export function startFarGuns() {
  if (started) return;
  started = true;
  const next = (seconds: number) =>
    window.setTimeout(() => {
      if (music.onMenus && !document.hidden) fire();
      next(quiet());
    }, seconds * 1000);
  next(8 + Math.random() * 10);
}

/** A volley, or one to three shots of a battery, and sometimes the other side answers with one or two. */
function fire() {
  sfx.play(() => {}); // the first sound of a visit loads the clips
  const side = Math.random() < 0.5 ? 0 : 1;
  if (Math.random() < VOLLEYS) return later(1.5, 'volley', VOLLEY, side);
  let wait = 1.5;
  const battery = (shots: number, from: number) => {
    for (let i = 0; i < shots; i++) {
      later(wait, 'cannon', CANNON, from);
      wait += 1.2 + Math.random() * 2;
    }
  };
  battery(Math.random() < 0.6 ? 1 : Math.random() < 0.7 ? 2 : 3, side);
  if (Math.random() < ANSWERS) battery(Math.random() < 0.7 ? 1 : 2, 1 - side);
}

function later(seconds: number, what: 'cannon' | 'volley', loudest: number, army: number) {
  const vol = loudest * (0.7 + Math.random() * 0.3);
  const side = ARMIES[army] + Math.random() * 0.2 - 0.1;
  window.setTimeout(() => {
    if (music.onMenus) sfx.play((s, t) => s.acrossTheField(what, t, vol, side));
  }, seconds * 1000);
}
