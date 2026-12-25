// The moon as it really was on a day of the war: how much of it was lit, and where it stood in the sky. After the main
// terms of the moon's motion in Jean Meeus, Astronomical Algorithms: right to about a degree, or a few minutes.

const RAD = Math.PI / 180;
const turn = (degrees: number) => ((degrees % 360) + 360) % 360;
/** Latitude and longitude of the middle of Virginia, for a battle that was nowhere in particular. */
const VIRGINIA: readonly [number, number] = [37.5, -77.5];

export interface Moon {
  /** How far it is through its month, 0-1: 0 new, 0.25 half and growing, 0.5 full, 0.75 half and shrinking. */
  phase: number;
  /** Whether it is over the horizon, and how far it has come across the sky (0-1). */
  up: boolean;
  sky: number;
}

/** The moon at an hour (0-24, by the sun) of a day, `month` from 0, seen from `place`: latitude and longitude. */
export function moonAt(year: number, month: number, day: number, hour: number, [latitude, longitude] = VIRGINIA): Moon {
  // days since noon on January 1, 2000, in Greenwich
  const days = Date.UTC(year, month, day) / 86400000 - 10957.5 + (hour - longitude / 15) / 24;
  const t = days / 36525;
  const [l, d, m, a, f] = [218.316 + 481267.8813 * t, 297.85 + 445267.1115 * t, 357.529 + 35999.0503 * t, 134.963 + 477198.8676 * t, 93.272 + 483202.0175 * t].map((x) => turn(x) * RAD);
  const east = l / RAD + 6.289 * Math.sin(a) + 1.274 * Math.sin(2 * d - a) + 0.658 * Math.sin(2 * d) + 0.214 * Math.sin(2 * a) - 0.186 * Math.sin(m) - 0.114 * Math.sin(2 * f);
  const north = 5.128 * Math.sin(f) + 0.281 * Math.sin(a + f) + 0.278 * Math.sin(a - f) + 0.173 * Math.sin(2 * d - f);
  const sun = 280.466 + 36000.7698 * t + 1.915 * Math.sin(m) + 0.02 * Math.sin(2 * m);
  // from the path of the sun to the equator
  const [lon, lat, tilt] = [east * RAD, north * RAD, 23.44 * RAD];
  const ra = Math.atan2(Math.sin(lon) * Math.cos(tilt) - Math.tan(lat) * Math.sin(tilt), Math.cos(lon)) / RAD;
  const dec = Math.asin(Math.sin(lat) * Math.cos(tilt) + Math.cos(lat) * Math.sin(tilt) * Math.sin(lon));
  // how far it is past the south, in degrees, and how far that is when it sets
  const past = turn(280.4606 + 360.9856474 * days + longitude - ra + 180) - 180;
  const sets = Math.acos(Math.max(-1, Math.min(1, -Math.tan(latitude * RAD) * Math.tan(dec)))) / RAD;
  return { phase: turn(east - sun) / 360, up: Math.abs(past) < sets, sky: Math.max(0, Math.min(1, (past / sets + 1) / 2)) };
}

/** The share of its face that is lit, 0-1. */
export const moonLit = (phase: number): number => (1 - Math.cos(2 * Math.PI * phase)) / 2;

/** What it is called. */
export function moonName(phase: number): string {
  const lit = moonLit(phase);
  const grows = phase < 0.5;
  if (lit > 0.97) return 'full moon';
  if (lit < 0.03) return 'new moon';
  if (lit > 0.44 && lit < 0.56) return grows ? 'half moon, growing' : 'half moon, shrinking';
  return lit > 0.5 ? (grows ? 'nearly full, growing' : 'nearly full, shrinking') : grows ? 'crescent, growing' : 'crescent, shrinking';
}
