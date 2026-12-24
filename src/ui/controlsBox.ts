// The window where the player sets the keys (controls.ts), from the options.
import { keyName, keyOf, keysOf, resetKeys, setKey, SLOTS, type Action } from './controls';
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
    const key = keyOf(e);
    if (!key) return; // Shift or the like: still waiting
    const { id, slot, button } = waiting;
    waiting = null;
    const losers = setKey(id, slot, key);
    says.textContent = losers.length ? `${keyName(key)} was also the key for: ${losers.map((a) => a.name).join(', ')}. It no longer is.` : '';
    redraw();
    button.focus();
    changed();
  };
  window.addEventListener('keydown', onKey, true);
  const close = () => {
    window.removeEventListener('keydown', onKey, true);
    ui.close();
  };
  const ui = openBox('Controls', close);
  add(ui.box, 'p', 'Click a key, then press the one you want in its place. Every action can have two.');
  const parts = add(ui.box, 'div', '', 'parts');
  for (const group of new Set(actions.map((a) => a.group))) {
    const part = add(parts, 'fieldset');
    add(part, 'legend', group);
    for (const a of actions.filter((x) => x.group === group)) {
      const line = add(part, 'div', '', 'keys');
      add(line, 'span', a.name);
      for (let slot = 0; slot < SLOTS; slot++) {
        const button = add(line, 'button');
        const draw = () => {
          const here = waiting?.button === button;
          const key = keysOf(a.id)[slot];
          button.textContent = here ? 'Press…' : key ? keyName(key) : '–';
          button.className = here ? 'yes' : '';
          button.setAttribute('aria-label', `${a.name}, key ${slot + 1}: ${here ? 'press a key' : key ? keyName(key) : 'none'}`);
        };
        button.onclick = () => {
          waiting = waiting?.button === button ? null : { button, id: a.id, slot };
          says.textContent = waiting ? 'Press a key, or click here again to leave it as it is.' : '';
          redraw();
        };
        redraws.push(draw);
      }
      const none = add(line, 'button', '✕');
      none.setAttribute('aria-label', `${a.name}: no keys`);
      none.onclick = () => {
        waiting = null;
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
  add(buttons, 'button', 'Standard keys').onclick = () => {
    waiting = null;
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
