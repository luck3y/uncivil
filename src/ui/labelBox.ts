// The window where the player gives the labels on units colors of their own (labelColors.ts), from the options.
import { colorMatrix, getColorFilter, getColorStrength } from './colorFilter';
import { chooseColor, chosenColor, GROUPS, inkOn, resetLabels, type Label, type Whose } from './labelColors';
import { add, openBox } from './pageBox';

/** What a game puts in the window: its two sides, and the labels of each. */
export interface LabelKinds {
  /** For the player's own units, and for the enemy's. `badge` is the side's letter and standard color, `groups` those of its groups. */
  sides: Record<Whose, { name: string; badge: { mark: string; round: boolean; color: number }; groups: { name: string; mark: string; color: number }[] }>;
  /** What the badge and the groups are called here. */
  badge: string;
  note: string;
}

const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

/** A color as the filter for colorblind players shows it in the game: this window is not under the filter. */
function seen(c: number): number {
  const v = [16, 8, 0].map((s) => (c >> s) & 255);
  return colorMatrix(getColorFilter(), getColorStrength()).reduce((n, row) => (n << 8) | Math.round(Math.min(255, Math.max(0, row[0] * v[0] + row[1] * v[1] + row[2] * v[2]))), 0);
}

export function openLabelBox(kinds: LabelKinds, changed: () => void) {
  const ui = openBox('Unit label colors', () => ui.close());
  add(ui.box, 'p', kinds.note);
  const parts = add(ui.box, 'div', '', 'parts');
  const redraws: (() => void)[] = [];
  const redraw = () => redraws.forEach((r) => r());

  const row = (to: HTMLElement, whose: Whose, label: Label, name: string, mark: string, standard: number, shape: string) => {
    const line = add(to, 'div', '', 'color');
    const sample = add(line, 'b', mark, shape);
    add(line, 'span', name);
    const input = add(line, 'input');
    input.type = 'color';
    input.setAttribute('aria-label', `${kinds.sides[whose].name}: ${name}`);
    const back = add(line, 'button', 'Reset');
    back.setAttribute('aria-label', `Reset ${kinds.sides[whose].name}: ${name}`);
    const draw = () => {
      const own = chosenColor(whose, label);
      const color = own ?? standard;
      input.value = css(color);
      sample.style.background = css(seen(color));
      sample.style.color = inkOn(color);
      back.style.visibility = own === undefined ? 'hidden' : 'visible';
    };
    input.oninput = () => {
      chooseColor(whose, label, parseInt(input.value.slice(1), 16));
      draw();
      changed();
    };
    back.onclick = () => {
      chooseColor(whose, label, null);
      draw();
      changed();
    };
    redraws.push(draw);
  };

  for (const whose of ['own', 'enemy'] as Whose[]) {
    const { name, badge, groups } = kinds.sides[whose];
    const part = add(parts, 'fieldset');
    add(part, 'legend', name);
    row(part, whose, 'side', kinds.badge, badge.mark, badge.color, badge.round ? 'round' : '');
    groups.slice(0, GROUPS).forEach((g, i) => row(part, whose, i, g.name, g.mark, g.color, ''));
  }
  const buttons = add(ui.box, 'div', '', 'buttons');
  add(buttons, 'button', 'Standard colors').onclick = () => {
    resetLabels();
    redraw();
    changed();
  };
  const done = add(buttons, 'button', 'Close', 'yes');
  done.onclick = () => ui.close();
  redraw();
  done.focus({ preventScroll: true });
}
