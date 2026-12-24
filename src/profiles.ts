// Who is playing. Each profile keeps its own campaign, medals, waiting battle and options in the browser;
// sound, colors and keys are everybody's.
// Everybody has one: the main menu asks for a name the first time. What was done before there were profiles goes to the
// first that is made.

const KEY = 'uncivil.profiles';
export const MAX_PROFILES = 5;
export const NAME_MAX = 14;

export interface Profile {
  id: string;
  name: string;
}

/** The profiles in this browser. Read afresh each time: another tab may have changed them. */
function read(): { last: string | null; list: Profile[] } {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { last?: unknown; list?: unknown } | null;
    const list = (Array.isArray(v?.list) ? v.list : []).filter((p): p is Profile => typeof p?.id === 'string' && !!p.id && typeof p.name === 'string' && !!p.name).map((p) => ({ id: p.id, name: p.name }));
    return { last: list.some((p) => p.id === v?.last) ? (v!.last as string) : null, list };
  } catch {
    return { last: null, list: [] };
  }
}

function write(list: Profile[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ last: current, list }));
  } catch {
    /* storage unavailable: the profile lasts until the page is closed */
  }
}

/** The one playing in this tab, kept here so that two tabs can play as two people. Null without a profile. */
let current: string | null = read().last;

export const profiles = (): Profile[] => read().list;
export const currentProfile = (): Profile | null => profiles().find((p) => p.id === current) ?? null;

/** Where the one playing keeps something, e.g. 'uncivil.medals', in the browser. */
export const own = (key: string, id = current): string => (id ? `${key}@${id}` : key);

/** What is wrong with a name, or null if it will do. `id` is the profile that is getting it, when it has one already. */
export function badName(name: string, id?: string): string | null {
  const n = name.trim();
  if (!n) return 'A profile needs a name.';
  if (n.length > NAME_MAX) return `At most ${NAME_MAX} letters, please.`;
  if (n.toLowerCase() === 'none') return 'That one is taken by nobody.';
  if (profiles().some((p) => p.id !== id && p.name.toLowerCase() === n.toLowerCase())) return 'There is a profile with that name already.';
  return null;
}

/** Add a profile, without playing as it yet. */
export function addProfile(name: string): Profile {
  const p = { id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: name.trim() };
  write([...profiles(), p]);
  return p;
}

export function renameProfile(id: string, name: string) {
  write(profiles().map((p) => (p.id === id ? { id, name: name.trim() } : p)));
}

/** Play as a profile from now on, or as nobody. */
export function setProfile(id: string | null) {
  current = id;
  write(profiles());
}

const PROGRESS = ['uncivil.campaign', 'uncivil.medals', 'uncivil.honors', 'uncivil.battle'];

/** Forget what a profile, or nobody, had done. */
export function wipe(id: string | null) {
  try {
    for (const key of PROGRESS) localStorage.removeItem(own(key, id));
  } catch {
    /* ignore */
  }
}

/** What else is a player's own: what they have been told already, and their options. */
const PERSONAL = ['uncivil.told', 'uncivil.options'];

/** Take a profile off the list, with everything it had done. */
export function removeProfile(id: string) {
  if (current === id) current = null;
  write(profiles().filter((p) => p.id !== id));
  wipe(id);
  try {
    for (const key of PERSONAL) localStorage.removeItem(own(key, id));
  } catch {
    /* ignore */
  }
}

/** Give the first profile what was kept without one, apart from the progress. */
export function passOn(id: string) {
  try {
    for (const key of PERSONAL) {
      const v = localStorage.getItem(key);
      if (v) localStorage.setItem(own(key, id), v);
      localStorage.removeItem(key);
    }
  } catch {
    /* ignore */
  }
}

/** Whether anything has been done without a profile. */
export function nobodyHasPlayed(): boolean {
  try {
    const has = (key: string) => !['null', '{}'].includes(localStorage.getItem(key) ?? 'null');
    return !PROGRESS.some(has);
  } catch {
    return true;
  }
}

/** Whether whoever is playing has any progress in this browser. */
export function hasPlayed(): boolean {
  try {
    return PROGRESS.some((key) => !['null', '{}'].includes(localStorage.getItem(own(key)) ?? 'null'));
  } catch {
    return false;
  }
}

/** The battle in progress, as it was saved last, or null. */
export function battleAside(): unknown {
  try {
    return JSON.parse(localStorage.getItem(own('uncivil.battle')) ?? 'null');
  } catch {
    return null;
  }
}

/** Save the battle in progress, or forget it. */
export function putBattleAside(battle: unknown) {
  try {
    if (battle) localStorage.setItem(own('uncivil.battle'), JSON.stringify(battle));
    else localStorage.removeItem(own('uncivil.battle'));
  } catch {
    /* ignore */
  }
}
