// Who the short names in command.ts are: "Hill" under Lee is one man and "D. H. Hill" another. Finds the person in the Gallery, for
// their full name and their portrait.

import type { Character, Side } from '../engine/types';
import { BATTLES, TUTORIAL } from './index';
import { everyone } from './people';

/**
 * Names that say too little, by battle and name, by side and name, or by name alone. "@jackson" is someone in the Gallery; anything else
 * is the full name of somebody who is not there yet.
 */
const WHO: Record<string, string> = {
  'second-bull-run-1862:Stevens': '@isstevens',
  'chantilly-1862:Stevens': '@isstevens',
  'T. J. Jackson': '@jackson',
  'Longstreet, absent': '@longstreet',
  'champion-hill-1863:Sherman': '@sherman',
  'C. L. Stevenson': '@stevenson',
  'Fitz Lee': '@fitzlee',
  'Rooney Lee': '@whflee',
  'island-10-1862:Buford': '@nbbuford',
  'chickamauga-1863:Davis': '@jcdavis',
  'antietam-1862:Greene': 'George S. Greene',
  'port-hudson-1863:Paine': 'Halbert E. Paine',
  'chickamauga-1863:Reynolds': 'Joseph J. Reynolds',
  'chickamauga-1863:Pegram': 'John Pegram',
  'cedar-creek-1864:Pegram': 'John Pegram',
  'cedar-creek-1864:Evans': 'Clement A. Evans',
  'franklin-1864:McCook': 'Edward M. McCook',
  'atlanta-1864:Walker': 'William H. T. Walker',
  'W. H. T. Walker': 'William H. T. Walker',
  Andrews: 'George L. Andrews',
  Deitzler: 'George W. Deitzler',
  Rains: 'James S. Rains',
  'wilsons-creek-1861:Clark': 'John B. Clark',
  'shiloh-1862:Clark': 'Charles Clark',
  Parsons: 'Mosby M. Parsons',
  McBride: 'James H. McBride',
  Marston: 'John Marston',
  Trudeau: 'James Trudeau',
  Nelson: 'William Nelson',
  Withers: 'Jones M. Withers',
  'new-orleans-1862:Mitchell': 'John K. Mitchell',
  'new-orleans-1862:Stephenson': 'John A. Stephenson',
  Morell: 'George W. Morell',
  McCall: 'George A. McCall',
  'D. R. Jones': 'David R. Jones',
  'J. R. Jones': 'John R. Jones',
  'J. G. Walker': 'John G. Walker',
  Schenck: 'Robert C. Schenck',
  'von Steinwehr': 'Adolph von Steinwehr',
  'second-bull-run-1862:Hatch': 'John P. Hatch',
  'franklin-1864:Hatch': 'Edward Hatch',
  'nashville-1864:Hatch': 'Edward Hatch',
  Starke: 'William E. Starke',
  Kemper: 'James L. Kemper',
  'union:French': 'William H. French',
  'confederate:French': 'Samuel G. French',
  Rodman: 'Isaac P. Rodman',
  Williams: 'Alpheus S. Williams',
  'antietam-1862:Hays': 'William Hays',
  'gettysburg-1863:Hays': 'Alexander Hays',
  'J. D. Martin': 'John D. Martin',
  Gates: 'Elijah Gates',
  Mizner: 'John K. Mizner',
  'J. Jackson': 'James S. Jackson',
  Schoepf: 'Albin F. Schoepf',
  'P. Anderson': 'Patton Anderson',
  'Patton Anderson': 'Patton Anderson',
  Humphreys: '@humphreys',
  Custer: '@custer',
  Ransom: 'Robert Ransom Jr.',
  Taliaferro: 'William B. Taliaferro',
  'R. Johnson': 'Richard W. Johnson',
  'R. W. Johnson': 'Richard W. Johnson',
  Negley: 'James S. Negley',
  Robinson: 'John C. Robinson',
  Berry: 'Hiram G. Berry',
  Whipple: 'Amiel W. Whipple',
  Devens: 'Charles Devens',
  Colston: 'Raleigh E. Colston',
  Newton: 'John Newton',
  Caldwell: 'John C. Caldwell',
  Barnes: 'James Barnes',
  Ruger: 'Thomas H. Ruger',
  Pender: 'Dorsey Pender',
  Baird: 'Absalom Baird',
  Brannan: 'John M. Brannan',
  Hindman: 'Thomas C. Hindman',
  Preston: 'William Preston',
  Law: 'Evander M. Law',
  Liddell: 'St. John R. Liddell',
  Gist: 'States Rights Gist',
  Cruft: 'Charles Cruft',
  'M. L. Smith': 'Morgan L. Smith',
  Ewing: 'Hugh Ewing',
  'J. E. Smith': 'John E. Smith',
  Mott: 'Gershom Mott',
  Crawford: 'Samuel W. Crawford',
  Cutler: 'Lysander Cutler',
  Neill: 'Thomas H. Neill',
  'D. Russell': 'David A. Russell',
  'W. Brooks': 'William T. H. Brooks',
  Martindale: 'John H. Martindale',
  'C. R. Woods': 'Charles R. Woods',
  Lightburn: 'Joseph A. J. Lightburn',
  Harrow: 'William Harrow',
  Sweeny: 'Thomas W. Sweeny',
  'Giles Smith': 'Giles A. Smith',
  Mercer: 'Hugh W. Mercer',
  Maney: 'George Maney',
  'J. C. Brown': 'John C. Brown',
  'J. Brown': 'John C. Brown',
  Clayton: 'Henry D. Clayton',
  Turner: 'John W. Turner',
  Wheaton: 'Frank Wheaton',
  Keifer: '@keifer',
  'sailors-creek-1865:Miles': 'Nelson A. Miles',
  'de Trobriand': 'Régis de Trobriand',
  McMillan: 'James W. McMillan',
  Thoburn: 'Joseph Thoburn',
  Kitching: 'J. Howard Kitching',
  Grimes: 'Bryan Grimes',
  Wharton: 'Gabriel C. Wharton',
  Rosser: 'Thomas L. Rosser',
  Kimball: 'Nathan Kimball',
  Wagner: 'George D. Wagner',
  Reilly: 'James W. Reilly',
  Walthall: 'Edward C. Walthall',
  'nashville-1864:Elliott': 'Washington L. Elliott',
  Beatty: 'Samuel Beatty',
  Garrard: 'Kenner Garrard',
  Croxton: 'John T. Croxton',
  Knipe: 'Joseph F. Knipe',
  'J. A. Smith': 'James A. Smith',
  Lowrey: 'Mark P. Lowrey',
  Chalmers: 'James R. Chalmers',
  'five-forks-1865:Bartlett': 'Joseph J. Bartlett',
  Devin: 'Thomas C. Devin',
  Mackenzie: 'Ranald S. Mackenzie',
  Munford: 'Thomas T. Munford',
};

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/,? jr\.?$/, '');
const words = (s: string) => plain(s).replace(/"[^"]*"/g, ' ').split(/[\s.]+/).filter(Boolean);

/** Whether "D. H. Hill" or "Hill" could be Daniel Harvey Hill. */
function fits(short: string, full: string): boolean {
  const a = words(short);
  const b = words(full);
  const surname = a.length > 1 && ['van', 'von'].includes(a[a.length - 2]) ? 2 : 1;
  if (a.slice(-surname).join(' ') !== b.slice(-surname).join(' ')) return false;
  const given = b.slice(0, -surname);
  return a.slice(0, -surname).every((w, i) => (w.length > 1 ? given.some((g) => g === w) : !!given[i]?.startsWith(w)));
}

let gallery: Character[] | null = null;

/** The person who leads as `leader` in this battle, or null for somebody the Gallery does not have. */
export function personOf(battle: string, side: Side, leader: string): Character | null {
  gallery ??= everyone().map((p) => p.character);
  const set = WHO[`${battle}:${leader}`] ?? WHO[`${side}:${leader}`] ?? WHO[leader];
  if (set) return set.startsWith('@') ? (gallery.find((c) => c.id === set.slice(1)) ?? null) : { id: '', name: set, title: '', side };
  // whoever is in this battle comes first
  const here = [TUTORIAL, ...BATTLES].find((b) => b.id === battle)?.characters.filter((c) => c.side === side && fits(leader, c.name)) ?? [];
  if (here.length === 1) return gallery.find((c) => c.id === here[0].id) ?? here[0];
  const known = gallery.filter((c) => c.side === side && fits(leader, c.name));
  return known.length === 1 ? known[0] : null;
}
