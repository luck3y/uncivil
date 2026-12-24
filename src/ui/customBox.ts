// The window where the player sets what a random battle is like (scenario/custom.ts). The ground stays random.
import { possible, SETTINGS, type Custom, type Setting } from '../scenario/custom';
import { add, openBox } from './pageBox';

/** Ask for the settings, starting from those of the battle on offer. `done` gets them, unless the player thinks better of it. */
export function openCustomBox(now: Custom, done: (custom: Custom) => void) {
  let custom = { ...now };
  const ui = openBox('Custom battle', () => ui.close());
  add(ui.box, 'p', 'Anything left on Random is up to the dice, and so is the map. Choices that do not go together are greyed out. Make another gives a new map with the same choices.');
  const parts = add(ui.box, 'div', '', 'parts');
  const redraws: (() => void)[] = [];
  const redraw = () => redraws.forEach((r) => r());

  const row = (to: HTMLElement, group: string, { key, name, options }: Setting) => {
    const line = add(to, 'label');
    add(line, 'span', name);
    const select = add(line, 'select');
    select.setAttribute('aria-label', `${group}: ${name}`);
    for (const [value, says] of [['', 'Random'], ...options]) add(select, 'option', says).value = value;
    select.onchange = () => {
      custom = { ...custom, [key]: select.value || undefined };
      redraw();
    };
    redraws.push(() => {
      select.value = custom[key] ?? '';
      for (const o of select.options) o.disabled = !!o.value && !possible({ ...custom, [key]: o.value });
    });
  };
  for (const { name, settings } of SETTINGS) {
    const part = add(parts, 'fieldset');
    add(part, 'legend', name);
    for (const s of settings) row(part, name, s);
  }

  const buttons = add(ui.box, 'div', '', 'buttons');
  add(buttons, 'button', 'All random').onclick = () => {
    custom = {};
    redraw();
  };
  add(buttons, 'button', 'Cancel').onclick = () => ui.close();
  const make = add(buttons, 'button', 'Make this battle', 'yes');
  make.onclick = () => {
    ui.close();
    done(custom);
  };
  redraw();
  make.focus({ preventScroll: true });
}
