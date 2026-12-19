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
