// The window where the player sets the keys (controls.ts), from the options.
import { keyName, keyOf, keysOf, PAD_SLOT, resetKeys, setKey, SLOTS, type Action } from './controls';
import { catchButton, CLICK } from './gamepad';
import { add, openBox } from './pageBox';

export function openControlsBox(actions: readonly (Action & { group: string })[], changed: () => void) {
  let waiting: { button: HTMLButtonElement; id: string; slot: number } | null = null;
  const redraws: (() => void)[] = [];
  const redraw = () => redraws.forEach((r) => r());
  // on the window, so that it comes before the box, which closes with Esc
  const onKey = (e: KeyboardEvent) => {
    if (!waiting) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    // waiting for a button of a controller: a key only calls it off
    if (waiting.slot === PAD_SLOT) {
      if (e.key === 'Escape') wait(null);
      return;
    }
    const key = keyOf(e);
    if (key) take(key); // not for Shift or the like: still waiting
  };
  const take = (key: string) => {
    if (!waiting) return;
    const { id, slot, button } = waiting;
    waiting = null;
    const losers = setKey(id, slot, key);
    says.textContent = losers.length ? `${keyName(key)} was also the key for: ${losers.map((a) => a.name).join(', ')}. It no longer is.` : '';
    redraw();
    button.focus();
    changed();
  };
  const wait = (what: typeof waiting) => {
    waiting = what;
    catchButton(what?.slot === PAD_SLOT ? take : null);
    says.textContent = what ? `Press a ${what.slot === PAD_SLOT ? 'button on the controller' : 'key'}, or click here again to leave it as it is.` : '';
    redraw();
  };
  window.addEventListener('keydown', onKey, true);
  const close = () => {
    window.removeEventListener('keydown', onKey, true);
    catchButton(null);
    ui.close();
  };
  const ui = openBox('Controls', close);
  ui.box.style.width = 'min(1120px, 96vw)';
  add(ui.box, 'p', 'Click a key, then press the one you want in its place. Every action can have two, and in the third column a button of a controller. There, the left stick and the D-pad move the pointer, and the right stick scrolls.');
  const parts = add(ui.box, 'div', '', 'parts wide');
  for (const group of new Set(actions.map((a) => a.group))) {
    const part = add(parts, 'fieldset');
    add(part, 'legend', group);
    for (const a of actions.filter((x) => x.group === group)) {
      const line = add(part, 'div', '', 'keys');
      add(line, 'span', a.name);
      for (let slot = 0; slot < SLOTS; slot++) {
        const button = add(line, 'button');
        if (a.id === CLICK && slot !== PAD_SLOT) button.style.visibility = 'hidden'; // the mouse has that
        if (slot === PAD_SLOT) button.style.marginLeft = '10px';
        const draw = () => {
          const here = waiting?.button === button;
          const key = keysOf(a.id)[slot];
          button.textContent = here ? 'Press…' : key ? keyName(key) : '–';
          button.className = here ? 'yes' : '';
          button.setAttribute('aria-label', `${a.name}, ${slot === PAD_SLOT ? 'controller' : `key ${slot + 1}`}: ${here ? 'press a key' : key ? keyName(key) : 'none'}`);
        };
        button.onclick = () => wait(waiting?.button === button ? null : { button, id: a.id, slot });
        redraws.push(draw);
      }
      const none = add(line, 'button', '✕');
      none.setAttribute('aria-label', `${a.name}: no keys`);
      none.onclick = () => {
        wait(null);
        for (let slot = 0; slot < SLOTS; slot++) setKey(a.id, slot, '');
        says.textContent = '';
        redraw();
        changed();
      };
      redraws.push(() => (none.style.visibility = keysOf(a.id).some((k) => k) ? 'visible' : 'hidden'));
    }
  }
  const says = add(ui.box, 'p', '', 'wrong');
  says.setAttribute('role', 'status');
  says.style.minHeight = '24px';
  const buttons = add(ui.box, 'div', '', 'buttons');
  add(buttons, 'button', 'Standard controls').onclick = () => {
    wait(null);
    resetKeys();
    says.textContent = '';
    redraw();
    changed();
  };
  const done = add(buttons, 'button', 'Close', 'yes');
  done.onclick = close;
  redraw();
  done.focus({ preventScroll: true });
}
