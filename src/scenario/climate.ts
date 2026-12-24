// The climate of the places where the battles were fought: what the dice of the weather go by (engine/weather.ts).
// Averages by month of 1991 to 2020, from the climate tables of these cities on Wikipedia, which take them from NOAA.
// It was a little colder in the 1860s, at the end of the Little Ice Age, and nobody has such figures for those years.

import type { Climate, Scenario } from '../engine/types';
import { REAL_WEATHER } from './realWeather';
import { whereFought } from './states';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

interface Station {
  /** As in "a July in Atlanta". */
  city: string;
  /** Average highs and lows, in degrees Fahrenheit. */
  high: number[];
  low: number[];
  /** Days with at least a hundredth of an inch of rain or snow, and with at least a tenth of an inch of snow. */
  wet: number[];
  snow: number[];
  /** How much of the daylight the sun is out, in percent. */
  sun: number[];
}
const NONE = Array<number>(12).fill(0);

export const STATIONS = {
  // the table has 0.6 days of snow in April, which its own total for the year leaves out
  richmond: { city: 'Richmond', high: [47.8, 51.6, 59.6, 70.4, 77.8, 85.6, 89.5, 87.5, 81.2, 70.9, 60.4, 51.5], low: [28.8, 30.4, 37.2, 46.4, 55.7, 64.5, 69.2, 67.6, 61.1, 49, 38.8, 32.1], wet: [10, 9, 10.8, 10.5, 11.1, 10.6, 11.4, 9.4, 9.3, 8.1, 8.4, 10], snow: [1.9, 1.7, 1, 0, 0, 0, 0, 0, 0, 0, 0.1, 0.9], sun: [56, 59, 63, 66, 65, 69, 67, 66, 64, 64, 60, 55] },
  washington: { city: 'Washington', high: [44.8, 48.3, 56.5, 68, 76.5, 85.1, 89.6, 87.8, 80.7, 69.4, 58.2, 48.8], low: [30.1, 31.8, 38.6, 48.4, 58, 67.5, 72.4, 71, 64.1, 52.2, 41.6, 34.5], wet: [9.7, 9.3, 11, 10.8, 11.6, 10.6, 10.5, 8.7, 8.7, 8.3, 8.4, 10.1], snow: [2.8, 2.7, 1.1, 0, 0, 0, 0, 0, 0, 0, 0.1, 1.3], sun: [48, 50, 55, 57, 59, 64, 62, 62, 60, 59, 50, 45] },
  harrisburg: { city: 'Harrisburg', high: [40.3, 43.2, 52.6, 64.9, 74.7, 83.2, 87.6, 85.4, 78.6, 66.7, 55.1, 44.4], low: [24.9, 26.2, 33.9, 43.3, 53.2, 62.8, 67.4, 65.5, 58.4, 46.7, 37, 29.5], wet: [9.4, 9.3, 10.7, 12.1, 13.7, 11.9, 11.8, 11.1, 9.5, 11, 8.8, 10.1], snow: [5.1, 4.8, 2.7, 0.3, 0, 0, 0, 0, 0, 0, 0.7, 2.7], sun: [52, 56, 58, 59, 60, 64, 68, 67, 61, 58, 47, 43] },
  atlanta: { city: 'Atlanta', high: [54, 58.2, 65.9, 73.8, 81.1, 87.1, 90.1, 89, 83.9, 74.4, 64.1, 56.2], low: [35.6, 38.9, 45.3, 52.5, 61.3, 68.6, 71.8, 71.3, 65.9, 54.9, 44.2, 38.4], wet: [11.1, 10.4, 10.5, 8.9, 9.4, 11.1, 12, 10.2, 7.3, 6.8, 7.9, 10.7], snow: [0.7, 0.3, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0.4], sun: [52, 56, 59, 67, 67, 66, 63, 62, 61, 68, 59, 53] },
  chattanooga: { city: 'Chattanooga', high: [51, 55.6, 64.1, 73.6, 81, 87.6, 90.5, 89.8, 84.3, 74.1, 62, 53.2], low: [32.4, 35.6, 42.2, 49.9, 59, 67.3, 71, 70.2, 63.6, 51.4, 40.3, 35.3], wet: [10.6, 11.1, 11.4, 10.1, 10.6, 11.4, 11.9, 9.4, 7.9, 7.9, 9.1, 11.3], snow: [0.7, 1.1, 0.3, 0, 0, 0, 0, 0, 0, 0, 0, 0.3], sun: [47, 51, 54, 61, 64, 63, 60, 62, 61, 63, 51, 46] },
  // the sunshine is that of Memphis: Nashville has none in its table
  nashville: { city: 'Nashville', high: [47, 51.4, 60.5, 71.3, 78.9, 86.1, 89.9, 90.2, 83.4, 72.1, 60.1, 50.2], low: [27.2, 30, 36.8, 45, 54.9, 64.1, 67, 67, 59.8, 47.2, 35.7, 28.8], wet: [10.8, 10.9, 11.6, 11.2, 11.6, 10.7, 10.3, 9.4, 7.8, 8.4, 9, 11.4], snow: [2, 1.9, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.2, 0.5], sun: [53, 57, 58, 65, 69, 74, 74, 74, 68, 70, 56, 50] },
  memphis: { city: 'Memphis', high: [50.9, 55.5, 64.2, 73.4, 81.7, 89.4, 91.9, 91.5, 86, 75.1, 62.6, 53.4], low: [33.3, 36.7, 44.3, 53, 62.4, 70.4, 73.6, 72.6, 65.9, 54, 42.9, 36.2], wet: [10, 9.9, 11.5, 9.6, 10.6, 8.9, 9.5, 7.6, 7.1, 7.5, 9, 10.2], snow: [1, 0.8, 0.3, 0, 0, 0, 0, 0, 0, 0, 0.2, 0.3], sun: [53, 57, 58, 65, 69, 74, 74, 74, 68, 70, 56, 50] },
  knoxville: { city: 'Knoxville', high: [48.2, 52.8, 61.4, 71.2, 78.9, 85.7, 88.4, 87.8, 82.5, 71.7, 60, 51], low: [30, 33.1, 39.8, 48, 56.9, 64.9, 68.7, 67.5, 61.1, 48.9, 38.1, 32.8], wet: [11.5, 11.7, 12.7, 11.1, 11.1, 12, 11.6, 9.8, 7.8, 8, 9.4, 12], snow: [1.2, 1.3, 0.7, 0, 0, 0, 0, 0, 0, 0, 0.2, 0.6], sun: [44, 48, 56, 65, 66, 67, 65, 67, 62, 62, 49, 40] },
  // the sunshine is that of Knoxville
  lexington: { city: 'Lexington', high: [42.3, 46.8, 56.1, 67.2, 75.8, 83.8, 86.9, 86.2, 80.2, 68.6, 55.8, 45.9], low: [25.4, 28.3, 35.8, 45.2, 55, 62.8, 66.5, 65.2, 58.1, 47, 36.4, 29.6], wet: [12.6, 11.6, 12.8, 12.8, 12.6, 11.7, 10.7, 9.6, 7.7, 9.2, 10.3, 12.6], snow: [4.5, 3.8, 1.7, 0.2, 0, 0, 0, 0, 0, 0, 0.7, 2.5], sun: [44, 48, 56, 65, 66, 67, 65, 67, 62, 62, 49, 40] },
  jackson: { city: 'Jackson', high: [57.4, 62, 69.4, 76.5, 83.8, 89.9, 92.1, 92.2, 87.8, 78.3, 67.2, 59.6], low: [36.6, 39.8, 46.4, 53.3, 62.1, 69.4, 72.2, 71.5, 66, 54.2, 43.6, 38.7], wet: [9.8, 9.6, 9.9, 8.6, 8.9, 9.8, 11.3, 10.6, 6.6, 7.1, 8.5, 9.8], snow: [0.2, 0, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0.2], sun: [48, 53, 60, 65, 65, 70, 65, 66, 63, 67, 55, 49] },
  neworleans: { city: 'New Orleans', high: [64.3, 68.4, 74.5, 80.9, 87.9, 92.5, 93.9, 94, 90.1, 82.6, 72.9, 66.4], low: [46.5, 50.5, 55.8, 62, 69.3, 74.9, 76.6, 76.9, 73.6, 64.7, 54.6, 49], wet: [9.8, 8.9, 7.5, 7, 7.4, 12.6, 15.1, 13.3, 10, 6.8, 7.3, 8.8], snow: NONE, sun: [47, 52, 59, 65, 66, 65, 60, 62, 62, 68, 54, 50] },
  // the sunshine is that of New Orleans
  mobile: { city: 'Mobile', high: [62.1, 65.8, 71.8, 77.9, 85, 90, 91.7, 91.9, 88.8, 81.3, 71.6, 64.3], low: [42.5, 46.1, 51.8, 58.6, 66.3, 73.1, 75.3, 75.3, 71.8, 61, 49.9, 44.9], wet: [11.3, 11.5, 11.4, 9.1, 8.5, 12.7, 14.4, 14, 8.9, 9.2, 10.4, 12], snow: NONE, sun: [47, 52, 59, 65, 66, 65, 60, 62, 62, 68, 54, 50] },
  charleston: { city: 'Charleston', high: [60.2, 63.8, 70.1, 77.1, 83.6, 88.5, 91.3, 89.8, 85.4, 77.9, 69.4, 62.7], low: [38.9, 41.6, 47.3, 54.5, 63, 70.4, 73.7, 73.1, 68.3, 57.7, 47.1, 41.6], wet: [8.9, 8.5, 8.2, 7.9, 8.1, 12.1, 13.2, 13.1, 10.2, 7.3, 6.9, 9.3], snow: [0.1, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], sun: [56, 61, 66, 71, 69, 65, 66, 62, 59, 64, 60, 55] },
  wilmington: { city: 'Wilmington', high: [57.2, 60.3, 66.5, 74.6, 81.1, 87, 90, 88.3, 83.9, 76.1, 67.4, 60.3], low: [36.3, 38.4, 44.1, 52.6, 61.1, 69.3, 73, 71.7, 66.7, 55.6, 44.8, 39.1], wet: [9.9, 9.5, 9.6, 7.7, 9.6, 11.2, 13.2, 13.9, 10.7, 8, 8.5, 9.9], snow: [0.4, 0.2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.1], sun: [58, 59, 64, 71, 66, 65, 64, 61, 62, 65, 63, 59] },
  jacksonville: { city: 'Jacksonville', high: [65.5, 68.9, 74.3, 79.8, 85.9, 89.9, 91.9, 90.7, 87.1, 80.8, 73.1, 67.5], low: [42.4, 45.6, 50, 55.8, 63.3, 70.2, 72.7, 72.9, 70, 61.1, 50.8, 45.3], wet: [7.7, 7.7, 8, 6, 7, 14.1, 13.6, 15.1, 12.4, 8, 6.6, 7.7], snow: NONE, sun: [59, 62, 69, 74, 72, 67, 65, 64, 62, 61, 61, 58] },
  springfield: { city: 'Springfield', high: [44.3, 49.5, 58.9, 68.4, 76.3, 85.2, 89.6, 89.1, 81.4, 69.9, 57.3, 47], low: [24.2, 28, 36.2, 45.6, 55.6, 64.6, 68.8, 67.3, 59.1, 47.3, 36.2, 27.8], wet: [8.1, 7.7, 10.7, 10.8, 12.4, 10.2, 8.8, 8.3, 7.4, 9, 8.6, 8], snow: [3.4, 2.5, 1.2, 0.1, 0, 0, 0, 0, 0, 0.1, 0.7, 2.2], sun: [54, 52, 56, 60, 61, 64, 72, 70, 64, 62, 51, 49] },
  kansascity: { city: 'Kansas City', high: [39.9, 45.1, 56.6, 66.8, 76.2, 85.8, 90.2, 88.6, 80.4, 68.2, 54.5, 43.9], low: [22.2, 26.4, 36.2, 46.3, 57.2, 67.2, 71.9, 69.9, 61, 48.7, 36.3, 26.7], wet: [4.6, 4.8, 6.8, 9.3, 11, 9.5, 7.9, 7.8, 7.6, 7, 5.2, 4.6], snow: [2.2, 1.6, 0.4, 0.1, 0, 0, 0, 0, 0, 0.1, 0.1, 1.9], sun: [61, 58, 60, 65, 64, 68, 74, 69, 64, 62, 52, 50] },
  fortsmith: { city: 'Fort Smith', high: [51.3, 56.6, 65.6, 74.5, 81.4, 89.4, 94.1, 93.7, 86.5, 75.9, 63.4, 53.3], low: [29.6, 33.4, 41.5, 49.8, 59.5, 68.3, 72.1, 70.9, 63.1, 51, 40, 32.3], wet: [7.5, 7.6, 10.1, 9.2, 10.9, 9, 7, 7.2, 7.1, 8.1, 7.4, 7.9], snow: [0.6, 0.5, 0.3, 0, 0, 0, 0, 0, 0, 0, 0, 0.3], sun: [55, 56, 58, 60, 63, 70, 74, 71, 63, 63, 52, 51] },
  santafe: { city: 'Santa Fe', high: [43, 48, 56.6, 64.3, 73.7, 84.1, 85.8, 83.4, 77.5, 66.3, 53, 42.6], low: [17.9, 21.3, 26.4, 32.4, 40.8, 50.1, 55.1, 53.7, 46.8, 35.4, 24.4, 17.6], wet: [3.4, 3.6, 4.3, 3.9, 4.7, 5, 9.9, 10.1, 6.1, 4.8, 3.7, 4.3], snow: [1.7, 1.2, 1.2, 0.5, 0, 0, 0, 0, 0, 0.4, 0.6, 1.9], sun: [70, 65, 81, 87, 84, 83, 82, 87, 92, 66, 72, 72] },
  galveston: { city: 'Galveston', high: [63.2, 66.4, 72, 78, 84, 89.5, 91.3, 92, 88.7, 82.1, 72.4, 65.5], low: [48.9, 52.3, 58.4, 65, 72.4, 78.1, 79.7, 79.8, 76.1, 68.6, 58.7, 51.6], wet: [9.4, 7.7, 7.1, 5.8, 5.2, 8.5, 8.7, 8.3, 9.6, 7.4, 7.7, 9.7], snow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.1], sun: [44, 52, 56, 58, 63, 71, 72, 69, 64, 67, 55, 47] },
} satisfies Record<string, Station>;
export type StationId = keyof typeof STATIONS;

/** The nearest of these cities to the battles of a state, but for those below. */
const BY_STATE: Record<string, StationId> = {
  VA: 'richmond', MD: 'washington', PA: 'harrisburg', GA: 'atlanta', TN: 'nashville', KY: 'lexington', MS: 'jackson', LA: 'neworleans', MO: 'springfield',
  AR: 'fortsmith', NM: 'santafe', AL: 'mobile', SC: 'charleston', NC: 'wilmington', FL: 'jacksonville', TX: 'galveston',
};
const BY_BATTLE: Record<string, StationId> = {
  'bull-run-1861': 'washington', 'second-bull-run-1862': 'washington', 'chantilly-1862': 'washington', 'brandy-station-1863': 'washington', 'winchester-1862': 'washington',
  'third-winchester-1864': 'washington', 'cedar-creek-1864': 'washington', 'new-market-1864': 'washington', 'fredericksburg-1862': 'washington',
  'island-10-1862': 'memphis', 'shiloh-1862': 'memphis', 'plum-point-1862': 'memphis', 'memphis-1862': 'memphis', 'corinth-1862': 'memphis', 'iuka-1862': 'memphis',
  'chattanooga-1863': 'chattanooga', 'chickamauga-1863': 'chattanooga', 'resaca-1864': 'chattanooga', 'fort-sanders-1863': 'knoxville', 'westport-1864': 'kansascity',
};

/** The climate of one of these cities in a month (0-11). */
export function climateOf(id: StationId, month: number): Climate {
  const s: Station = STATIONS[id];
  return { city: s.city, month, high: s.high[month], low: s.low[month], wetDays: s.wet[month], snowDays: s.snow[month], sun: s.sun[month] / 100 };
}

/** The month (0-11) that a battle was fought in. */
export const monthOf = (date: string): number => MONTHS.findIndex((m) => date.startsWith(m.slice(0, 3)));

/** The battle with weather that changes. A random battle has a climate already, and a lesson goes as planned. */
export function withClimate(sc: Scenario): Scenario {
  if (sc.climate || sc.tutorial) return sc;
  const id = BY_BATTLE[sc.id] ?? BY_STATE[whereFought(sc.id)?.short ?? ''];
  const month = monthOf(sc.date);
  if (!id || month < 0) return sc;
  const weather = REAL_WEATHER[sc.id];
  return { ...sc, climate: climateOf(id, month), ...(weather && sc.history ? { history: { ...sc.history, weather } } : {}) };
}
