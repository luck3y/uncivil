// Now and then on the menus, guns far away. They follow the Sounds tick box and volume.

import { music } from './music';
import { sfx } from './sfx';

/** How loud the nearest of them are. */
const FAR = 0.13;

/** Seconds of quiet before the next gun. */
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

/** Usually one shot, sometimes a second or a third from the same battery. */
function fire() {
  const shots = Math.random() < 0.65 ? 1 : Math.random() < 0.7 ? 2 : 3;
  sfx.play(() => {}); // the first sound of a visit loads the clips
  let wait = 1.5;
  for (let i = 0; i < shots; i++) {
    const vol = FAR * (0.6 + Math.random() * 0.4);
    window.setTimeout(() => {
      if (music.onMenus) sfx.play((s, t) => s.farCannon(t, vol));
    }, wait * 1000);
    wait += 1.2 + Math.random() * 2.5;
  }
}
