// Player preferences, remembered in the browser when storage is available.

export type UnitStyle = 'modern' | 'traditional';

const KEY = 'uncivil.unitStyle';
let unitStyle: UnitStyle = 'modern';

try {
  const v = localStorage.getItem(KEY);
  if (v === 'modern' || v === 'traditional') unitStyle = v;
} catch {
  /* storage unavailable: keep default */
}

export const getUnitStyle = (): UnitStyle => unitStyle;

export function setUnitStyle(s: UnitStyle) {
  unitStyle = s;
  try {
    localStorage.setItem(KEY, s);
  } catch {
    /* ignore */
  }
}

/** Historical mode: clicking a unit shows what it really did next. */
const HISTORY_KEY = 'uncivil.historical';
let historical = false;

try {
  historical = localStorage.getItem(HISTORY_KEY) === 'on';
} catch {
  /* storage unavailable: keep default */
}

export const getHistorical = (): boolean => historical;

export function setHistorical(on: boolean) {
  historical = on;
  try {
    localStorage.setItem(HISTORY_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

/** Annihilation, for single battles: win only by destroying every enemy unit. Campaigns save their own choice. */
const ANNIHILATION_KEY = 'uncivil.annihilation';
let annihilation = false;

try {
  annihilation = localStorage.getItem(ANNIHILATION_KEY) === 'on';
} catch {
  /* storage unavailable: keep default */
}

export const getAnnihilation = (): boolean => annihilation;

export function setAnnihilation(on: boolean) {
  annihilation = on;
  try {
    localStorage.setItem(ANNIHILATION_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

/** Volume sliders, 0-1. Full is the normal loudness. */
export type VolumeKind = 'music' | 'sfx' | 'speech';

const VOLUME_KEY = 'uncivil.volume.';
const volumes: Record<VolumeKind, number> = { music: 1, sfx: 1, speech: 1 };

try {
  for (const kind of Object.keys(volumes) as VolumeKind[]) {
    const v = parseFloat(localStorage.getItem(VOLUME_KEY + kind) ?? '');
    if (v >= 0 && v <= 1) volumes[kind] = v;
  }
} catch {
  /* storage unavailable: keep defaults */
}

export const getVolume = (kind: VolumeKind): number => volumes[kind];

/** The gain for a slider position. Squared, so equal steps sound about equal. */
export const loudness = (kind: VolumeKind): number => volumes[kind] ** 2;

export function setVolume(kind: VolumeKind, v: number) {
  volumes[kind] = Math.min(1, Math.max(0, v));
  try {
    localStorage.setItem(VOLUME_KEY + kind, String(volumes[kind]));
  } catch {
    /* ignore */
  }
}

/** Auto dialog: lines advance by themselves after `dialogSeconds`. */
export const DIALOG_SECONDS = { min: 3, max: 7 };
const AUTO_KEY = 'uncivil.autoDialog';
const SECONDS_KEY = 'uncivil.dialogSeconds';
let autoDialog = false;
let dialogSeconds = 4;

try {
  autoDialog = localStorage.getItem(AUTO_KEY) === 'on';
  const v = parseFloat(localStorage.getItem(SECONDS_KEY) ?? '');
  if (v >= DIALOG_SECONDS.min && v <= DIALOG_SECONDS.max) dialogSeconds = v;
} catch {
  /* storage unavailable: keep defaults */
}

export const getAutoDialog = (): boolean => autoDialog;
export const getDialogSeconds = (): number => dialogSeconds;

export function setAutoDialog(on: boolean) {
  autoDialog = on;
  try {
    localStorage.setItem(AUTO_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

/** Skip dialog: leave out the story conversations. Orders, results, lessons and historical notes stay. */
const SKIP_KEY = 'uncivil.skipDialog';
let skipDialog = false;

try {
  skipDialog = localStorage.getItem(SKIP_KEY) === 'on';
} catch {
  /* storage unavailable: keep default */
}

export const getSkipDialog = (): boolean => skipDialog;

export function setSkipDialog(on: boolean) {
  skipDialog = on;
  try {
    localStorage.setItem(SKIP_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

/** Skip historical notes: historical mode still shows where units really went, without the explanations. */
const SKIP_NOTES_KEY = 'uncivil.skipNotes';
let skipNotes = false;

try {
  skipNotes = localStorage.getItem(SKIP_NOTES_KEY) === 'on';
} catch {
  /* storage unavailable: keep default */
}

export const getSkipNotes = (): boolean => skipNotes;

export function setSkipNotes(on: boolean) {
  skipNotes = on;
  try {
    localStorage.setItem(SKIP_NOTES_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
}

/** Kept to half seconds between 3 and 7. */
export function setDialogSeconds(v: number) {
  dialogSeconds = Math.min(DIALOG_SECONDS.max, Math.max(DIALOG_SECONDS.min, Math.round(v * 2) / 2));
  try {
    localStorage.setItem(SECONDS_KEY, String(dialogSeconds));
  } catch {
    /* ignore */
  }
}

/** How dialog sounds: made-up mumbling, or the browser's text-to-speech. */
export type DialogVoice = 'mumble' | 'speech';

const VOICE_KEY = 'uncivil.dialogVoice';
let dialogVoice: DialogVoice = 'mumble';

try {
  if (localStorage.getItem(VOICE_KEY) === 'speech') dialogVoice = 'speech';
} catch {
  /* storage unavailable: keep default */
}

export const getDialogVoice = (): DialogVoice => dialogVoice;

export function setDialogVoice(v: DialogVoice) {
  dialogVoice = v;
  try {
    localStorage.setItem(VOICE_KEY, v);
  } catch {
    /* ignore */
  }
}
