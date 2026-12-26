// What the Unit types screen says about each kind of unit, beyond the numbers it works out from the rules.
//
// Every kind of unit belongs here, the ones that cannot fight included: civilians, wagons, and whatever comes next.
// The table is keyed by UnitType, so the build fails until a new kind has its notes, and with them its place in the
// list. Keep the tips to what the rules really do (engine/data.ts, engine/rules.ts, engine/works.ts).

import { AID_SHARE } from '../engine/data';
import type { UnitType } from '../engine/types';

/** The headings in the list, in order. */
export const UNIT_GROUPS = ['Field arms', 'Special troops', 'Ships', 'Not there to fight'] as const;

export interface UnitNotes {
  group: (typeof UNIT_GROUPS)[number];
  /** How to use it, or how to keep it alive: two to four short lines. */
  tips: string[];
  /** A sentence more for its description, on the Unit types screen only. The two together have room for three lines. */
  also?: string;
}

export const UNIT_NOTES: Record<UnitType, UnitNotes> = {
  infantry: {
    group: 'Field arms',
    tips: [
      'Bring it to the objective: nothing else can take one, but for cavalry on foot if that rule is on.',
      'Defend from woods, hills and walls. Attack after the guns have.',
      'It fires back with the health it had before it was hit, so a frontal attack hurts both sides.',
    ],
  },
  cavalry: {
    group: 'Field arms',
    tips: [
      'Ride around the line and get in among the guns.',
      'Leave infantry in cover alone. Horses do not like fences, and riders like them less.',
      'Woods and hills cost it two steps each.',
    ],
  },
  dismounted: {
    group: 'Field arms',
    also: 'Not when the rule Dismounted cavalry is turned off.',
    tips: [
      'Ride to an objective ahead of the infantry and dismount there. Next turn you can start taking it.',
      'Hold on until the infantry comes. They hit less hard than infantry, and are no better at being hit.',
      'Dismounting or mounting up takes the turn, so do neither with the enemy beside you.',
    ],
  },
  artillery: {
    group: 'Field arms',
    tips: [
      'Put it on a hill, behind infantry, and leave it there.',
      'From 3 tiles away, hardly anything can fire back at it.',
      'Up close it cannot fire at all. Do not let anyone get up close.',
    ],
  },
  horse: {
    group: 'Field arms',
    tips: [
      'Move, fire, and be somewhere else next turn.',
      'Its guns are lighter than a field battery, and reach only 2 tiles, or 3 from a hill.',
      'It cannot fire at whoever is right beside it.',
    ],
  },
  mortar: {
    group: 'Field arms',
    also: 'Siege guns, for forts and trenches.',
    tips: [
      'Use it on whoever is behind walls or earthworks: they are hardly safer there than in a field.',
      'Leave it where it is. It moves 2 tiles a turn, and cannot fire if it does.',
      'A hill does nothing for it, so give the hill to the field guns.',
      'Anyone within 2 tiles of it is safe from it, and it is not safe from them.',
    ],
  },
  sharpshooter: {
    group: 'Field arms',
    tips: [
      'Aim at gun crews. Against a line of battle they are a nuisance.',
      'Hide them in woods, farms or towns, where they get an extra star of cover.',
      'They never fire back, so keep somebody in front of them.',
    ],
  },
  engineer: {
    group: 'Special troops',
    also: 'At the Crater they have a mine under the enemy line, and can fire it once from its mouth.',
    tips: [
      'If they have not moved, they can work: lay a bridge, burn one, dig in, or set spiked logs.',
      'A bridge goes on a creek or deep water beside them. Wide water takes one tile a turn.',
      'Earthworks give 3 stars of cover to whoever stands in them.',
      'Spiked logs stop horses and guns, and slow men on foot. Engineers can clear them too.',
      'Their losses do not count toward breaking your army.',
    ],
  },
  signal: {
    group: 'Special troops',
    tips: [
      'Post them on a hill or in a fort. Anywhere else, they are only waving.',
      'Your guns hit anything within 4 tiles of them 15% harder.',
      'They cannot fight, so give them company.',
      'Their losses do not count toward breaking your army.',
    ],
  },
  ambulance: {
    group: 'Special troops',
    tips: [
      'Move beside a unit that has not attacked this turn, and choose Tend wounded.',
      'That unit rests for the turn. Pull it out of the line first.',
      'No unit gets back more than it started with.',
      `Supplies give back up to ${Math.round(AID_SHARE * 100)}% of the health your army has brought to the field.`,
      'They cannot fight, and do not count toward your strength.',
    ],
  },
  ordnance: {
    group: 'Special troops',
    also: 'That rule is off until you choose it in the options.',
    tips: [
      'A unit that starts its turn beside them gets all its volleys back.',
      'Bring them up behind the part of the line that fires the most, and move them on when it is full.',
      'Out of ammunition, a unit has only the bayonet, and guns have nothing.',
      'They cannot fight, and the enemy knows what they are worth.',
      'They do not count toward your strength.',
    ],
  },
  ironclad: {
    group: 'Ships',
    tips: [
      'Rifles do little to it. Guns on land, and other ironclads, do.',
      'Slow: 3 tiles a turn. Plan where it will be, not where it is.',
      'Keep it off enemy torpedoes. One in five goes off, and takes 80 health.',
      'Ships count toward an army\'s strength only in a battle of ships.',
    ],
  },
  gunboat: {
    group: 'Ships',
    also: 'Cottonclads, at Galveston and Memphis, are river steamers armored with bales of cotton for want of iron.',
    tips: [
      'Shell the shore from 3 tiles out, where rifles cannot reach.',
      'Keep it away from ironclads and shore batteries. It is made of wood.',
      'Some are stuck. Porter\'s mortar boats are moored, but shell the land 7 tiles off.',
      'Rams hit a ship right beside them twice as hard. Some have no guns.',
      'Ships count toward an army\'s strength only in a battle of ships.',
    ],
  },
  civilian: {
    group: 'Not there to fight',
    tips: [
      'Get them out of the way, or stand in the way for them.',
      'In some random battles you must keep them safe, or lead them off the map.',
      'They never fire, never take anything, and do not count toward your strength.',
    ],
  },
  wagon: {
    group: 'Not there to fight',
    tips: [
      'Keep it behind the line and on the road: woods and hills slow it down.',
      'In a raid, one side is there to take the wagons and the other to keep them.',
      'It never fires, and does not count toward your strength.',
    ],
  },
};
