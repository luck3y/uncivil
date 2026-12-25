// What the weather really was, by the turn that it began on, for historical mode. `guess`: from what is generally told of
// the battle, or from the days around it, and not checked against anybody who was there. The rest is in the sources named,
// or in the battle's own story. Temperatures (Fahrenheit) are given only where one is known, and are estimated elsewhere.

import type { ScenarioHistory, Weather } from '../engine/types';

type Entry = NonNullable<ScenarioHistory['weather']>[number];
const known = (turn: number, weather: Weather, more: { temp?: number; mph?: number } = {}): Entry => ({ turn, weather, ...more });
const guess = (turn: number, weather: Weather): Entry => ({ turn, weather, guess: true });

export const REAL_WEATHER: Record<string, Entry[]> = {
  // a rainstorm from 7 to 8 in the morning, and a dark and stormy night (National Park Service)
  'fort-sumter-1861': [guess(1, 'cloudy'), known(2, 'rain'), guess(3, 'cloudy'), known(5, 'rain'), known(6, 'storm'), guess(7, 'clear')],
  // very hot
  'bull-run-1861': [known(1, 'clear')],
  'wilsons-creek-1861': [guess(1, 'cloudy'), guess(4, 'clear')],
  'fort-henry-1862': [guess(1, 'cloudy'), guess(4, 'clear')],
  // bitter cold, with three inches of new snow (American Battlefield Trust, Warfare History Network)
  'fort-donelson-1862': [guess(1, 'cloudy')],
  'pea-ridge-1862': [guess(1, 'clear')],
  'hampton-roads-1862': [guess(1, 'clear'), guess(7, 'fog'), guess(8, 'clear')],
  'glorieta-1862': [guess(1, 'clear')],
  // the Carondelet ran past in a heavy storm on the night of April 4 (Naval History and Heritage Command)
  'island-10-1862': [guess(1, 'cloudy'), known(2, 'storm'), guess(5, 'rain'), guess(6, 'cloudy'), guess(9, 'storm'), guess(10, 'cloudy'), guess(12, 'clear')],
  // the famous rain fell in the night between the two days (National Park Service)
  'shiloh-1862': [guess(1, 'clear'), guess(11, 'cloudy'), guess(13, 'clear')],
  'new-orleans-1862': [guess(1, 'clear')],
  'plum-point-1862': [guess(1, 'clear')],
  // dawn in a heavy fog (National Park Service)
  'winchester-1862': [known(1, 'fog'), guess(4, 'clear')],
  // the violent storm was the night before (Official Records)
  'seven-pines-1862': [guess(1, 'cloudy')],
  'memphis-1862': [guess(1, 'clear')],
  'gaines-mill-1862': [known(1, 'clear')],
  'malvern-hill-1862': [guess(1, 'clear')],
  // rain on the retreat, in the night of August 30
  'second-bull-run-1862': [guess(1, 'clear'), guess(13, 'cloudy'), known(14, 'rain')],
  'chantilly-1862': [guess(1, 'cloudy'), known(4, 'storm')],
  'antietam-1862': [guess(1, 'fog'), guess(3, 'cloudy'), guess(5, 'clear')],
  'iuka-1862': [guess(1, 'clear')],
  'corinth-1862': [known(1, 'clear')],
  'perryville-1862': [guess(1, 'clear')],
  'prairie-grove-1862': [guess(1, 'clear')],
  'fredericksburg-1862': [known(1, 'fog'), known(2, 'clear'), known(4, 'fog'), known(7, 'clear')],
  // fog and drizzle at dawn (American Battlefield Trust), and rain and sleet in the days after (Wisconsin Historical Society)
  'stones-river-1862': [known(1, 'fog'), guess(4, 'cloudy'), guess(12, 'rain')],
  'galveston-1863': [guess(1, 'clear')],
  'chancellorsville-1863': [guess(1, 'clear')],
  'champion-hill-1863': [guess(1, 'clear')],
  'vicksburg-1863': [guess(1, 'clear')],
  'port-hudson-1863': [guess(1, 'clear')],
  'brandy-station-1863': [known(1, 'fog'), guess(3, 'clear')],
  // Professor Jacobs of Pennsylvania College went on with his readings through the battle: 76 degrees, clouds and a light
  // breeze on July 1, 81 on July 2, and 87 before Pickett's Charge
  'gettysburg-1863': [known(1, 'cloudy', { mph: 5 }), known(4, 'cloudy', { temp: 76, mph: 5 }), guess(5, 'cloudy'), known(7, 'cloudy', { temp: 81 }), guess(9, 'clear'), guess(11, 'cloudy'), guess(12, 'clear'), known(13, 'clear', { temp: 87 })],
  // ten days of rain, and rain again on the night of the crossing; the hours in between are not recorded
  'williamsport-1863': [guess(1, 'cloudy'), guess(3, 'rain'), guess(5, 'cloudy'), guess(11, 'rain'), guess(14, 'cloudy')],
  'fort-wagner-1863': [guess(1, 'cloudy')],
  'chickamauga-1863': [guess(1, 'clear'), guess(8, 'fog'), guess(9, 'clear')],
  // the "Battle Above the Clouds", in the fog on Lookout Mountain (National Park Service)
  'chattanooga-1863': [guess(1, 'clear'), known(3, 'fog'), guess(7, 'clear')],
  'fort-sanders-1863': [known(1, 'fog')],
  'olustee-1864': [guess(1, 'clear')],
  'wilderness-1864': [guess(1, 'clear')],
  // steady rain and heavy fog before the attack on May 12, and the worst of the fight in pouring rain, which fell most of the day (National Park Service)
  'spotsylvania-1864': [guess(1, 'clear'), guess(6, 'rain'), known(7, 'fog'), known(9, 'downpour'), known(11, 'rain')],
  'new-market-1864': [guess(1, 'cloudy'), known(5, 'storm')],
  'resaca-1864': [guess(1, 'clear')],
  // a violent thunderstorm on the afternoon of June 2, ground fog at dawn on June 3, and then a hot, clear day
  'cold-harbor-1864': [guess(1, 'clear'), known(7, 'storm'), known(8, 'fog'), known(12, 'clear')],
  'petersburg-1864': [guess(1, 'clear')],
  'kennesaw-1864': [guess(1, 'clear')],
  'monocacy-1864': [guess(1, 'clear')],
  'atlanta-1864': [guess(1, 'clear')],
  'crater-1864': [known(1, 'clear')],
  'mobile-bay-1864': [guess(1, 'clear')],
  'jonesborough-1864': [guess(1, 'clear')],
  'third-winchester-1864': [guess(1, 'clear')],
  'cedar-creek-1864': [known(1, 'fog'), guess(7, 'clear')],
  'westport-1864': [guess(1, 'clear')],
  // about 60 degrees, and hardly a breath of wind (the marker at Franklin)
  'franklin-1864': [known(1, 'clear', { temp: 60, mph: 1 }), known(6, 'clear', { mph: 1 })],
  // fog on both mornings, and warm for December. Many say that it rained on the last afternoon, and some that the sun shone
  'nashville-1864': [known(1, 'fog'), guess(3, 'cloudy'), known(8, 'fog'), known(9, 'clear'), guess(13, 'rain')],
  'fort-fisher-1865': [guess(1, 'clear')],
  'bentonville-1865': [guess(1, 'clear')],
  'five-forks-1865': [guess(1, 'cloudy'), guess(6, 'clear')],
  'sailors-creek-1865': [guess(1, 'cloudy')],
  'appomattox-1865': [known(1, 'fog'), guess(3, 'clear')],
};
