// The game open in several tabs. Each keeps the campaigns and medals in memory and saves them whole, so each has to
// take up what the others save, or an old tab would undo what was won in a new one.

import { campaignSavedElsewhere } from './campaign';
import { medalsSavedElsewhere } from './medals';

const me = Math.random().toString(36).slice(2);
const others = new Set<string>();

/** How many other tabs have the game open now. */
export const otherTabs = (): number => others.size;

export function watchTabs(): void {
  window.addEventListener('storage', (e) => {
    campaignSavedElsewhere(e.key, e.newValue);
    medalsSavedElsewhere(e.key, e.newValue);
  });
  if (typeof BroadcastChannel === 'undefined') return;
  const channel = new BroadcastChannel('uncivil');
  const say = (what: 'hello' | 'here' | 'bye') => channel.postMessage({ what, id: me });
  channel.onmessage = (e: MessageEvent<{ what?: string; id?: string }>) => {
    const { what, id } = e.data ?? {};
    if (!id) return;
    if (what === 'bye') others.delete(id);
    else others.add(id);
    if (what === 'hello') say('here');
  };
  say('hello');
  window.addEventListener('pagehide', () => say('bye'));
  window.addEventListener('pageshow', (e) => e.persisted && say('hello'));
}
