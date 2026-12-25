// Where each unit really went at Perryville, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Perryville" and its orders of battle, with a
// few well-known details from general histories. Times and places of single brigades
// are only roughly right, and the less certain ones are marked `uncertain`.
// Crittenden's corps and the other units that did not fight are left out.

import type { ScenarioHistory } from '../engine/types';

export const PERRYVILLE_HISTORY: ScenarioHistory = {
  times: [
    'October 8, 12:30 PM', 'October 8, 1 PM', 'October 8, 1:30 PM', 'October 8, 2 PM', 'October 8, 2:30 PM', 'October 8, 3 PM', 'October 8, 3:30 PM',
    'October 8, 4 PM', 'October 8, 4:30 PM', 'October 8, 5 PM', 'October 8, 5:30 PM', 'October 8, 6 PM', 'October 8, 6:30 PM', 'October 8, 7 PM',
  ],
  // Squire Bottom's barn, which Confederate shells set on fire.
  fires: [
    { turn: 5, x: 13, y: 5 },
  ],
  units: {
    u_signal: { uncertain: true, track: [
      { turn: 1, x: 11, y: 8, note: 'Can see McCook\'s corps fighting for its life. General Buell, two and a half miles away, hears nothing of it until four o\'clock.' },
    ] },
    // ---- Union: McCook ----
    u_terrill: { track: [
      { turn: 1, x: 13, y: 3, note: 'New regiments, sent to guard the guns on the knob.' },
      { turn: 4, x: 13, y: 3, note: 'Terrill orders raw soldiers to charge downhill with the bayonet. It goes badly.' },
      { turn: 5, x: 12, y: 2, note: 'Thrown off the knob.' },
      { turn: 6, x: 10, y: 2, note: 'Runs through the cornfield, and through the 21st Wisconsin.' },
      { turn: 8, x: 8, y: 2, note: 'Terrill comes back with a few men, and is killed beside the guns.' },
    ] },
    u_parsons: { track: [
      { turn: 1, x: 13, y: 2, note: 'Eight guns, served by infantrymen who learned it last week.' },
      { turn: 5, x: 12, y: 1, note: 'Seven guns are lost. Parsons stands alone beside them with his sword, and the Confederates will not shoot so brave a man.' },
      { turn: 6, x: 10, y: 1, note: 'Away.' },
    ] },
    u_starkweather: { track: [
      { turn: 1, x: 9, y: 2, note: 'On the next ridge.' },
      { turn: 6, x: 9, y: 2, note: 'His 21st Wisconsin stands in corn ten feet high, and can see nothing.' },
      { turn: 8, x: 8, y: 3, note: 'Drags his guns back to a third ridge.' },
      { turn: 11, x: 8, y: 3, note: 'Behind a stone wall. Three attacks fail.' },
    ] },
    u_bush: { track: [
      { turn: 1, x: 9, y: 3, note: 'Twelve guns with Starkweather.' },
      { turn: 8, x: 7, y: 3, note: 'Six of them are saved by hand.' },
    ] },
    u_webster: { track: [
      { turn: 1, x: 11, y: 4, note: 'In the center.' },
      { turn: 6, x: 11, y: 4, note: 'Colonel Webster is killed.' },
      { turn: 8, x: 9, y: 4, note: 'Back.' },
      { turn: 10, x: 8, y: 5, note: 'On the road.' },
    ] },
    u_harrisbat: { track: [
      { turn: 1, x: 10, y: 4, note: "Catches Donelson's men in the open." },
      { turn: 8, x: 9, y: 5, note: 'Out of ammunition.' },
      { turn: 10, x: 7, y: 5, note: 'Behind the last line.' },
    ] },
    u_harris: { track: [
      { turn: 1, x: 12, y: 5, note: 'Above a big sinkhole.' },
      { turn: 5, x: 12, y: 5, note: 'Stops Jones. The men call that valley a slaughter pen.' },
      { turn: 8, x: 11, y: 5, note: 'No cartridges left.' },
      { turn: 9, x: 9, y: 6, note: 'Back to the Russell house.' },
      { turn: 12, x: 8, y: 4, note: 'In the last line.' },
    ] },
    u_lytle: { track: [
      { turn: 1, x: 13, y: 6, note: "At Squire Bottom's house." },
      { turn: 6, x: 13, y: 6, note: 'The barn burns, with wounded men in it.' },
      { turn: 8, x: 11, y: 6, note: 'Lytle, who writes poems, is hit in the head and left for dead.' },
      { turn: 9, x: 8, y: 6, note: 'Back along the road.' },
    ] },
    u_loomis: { track: [
      { turn: 1, x: 10, y: 6, note: 'Beside the road.' },
      { turn: 7, x: 10, y: 6, note: 'Told to save his shells for close range. He does.' },
      { turn: 9, x: 7, y: 6, note: 'Back at the Russell house.' },
    ] },

    // ---- Union: Gilbert ----
    u_dmccook: { track: [
      { turn: 1, x: 11, y: 10, note: 'Took this hill before sunrise, for the water.' },
    ] },
    u_greusel: { track: [
      { turn: 1, x: 10, y: 10, note: 'On Peters Hill. Ordered not to start anything.' },
    ] },
    u_laiboldt: { track: [
      { turn: 1, x: 10, y: 11, note: 'Behind the hill.' },
    ] },
    u_hescock: { track: [
      { turn: 1, x: 10, y: 9, note: 'Fires at the Confederates who walk past him toward McCook.' },
      { turn: 8, x: 10, y: 9, note: 'Told to stop it.' },
      { turn: 10, x: 10, y: 9, note: 'Fires again.' },
    ] },
    u_gay: { uncertain: true, track: [
      { turn: 1, x: 8, y: 13, note: 'Beside the pike.' },
    ] },
    u_gooding: { track: [
      { turn: 8, x: 2, y: 11, note: 'The first help.' },
      { turn: 9, x: 4, y: 10, note: 'Up the road at a run.' },
      { turn: 11, x: 4, y: 7, note: 'Finds McCook with almost nothing left.' },
      { turn: 12, x: 8, y: 7, note: 'Attacks in the dusk. Gooding is thrown from his horse, and captured.' },
      { turn: 14, x: 8, y: 7, note: 'Holds. A third of the men are lost.' },
    ] },
    u_carlin: { track: [
      { turn: 8, x: 2, y: 12, note: 'Up the pike.' },
      { turn: 10, x: 7, y: 11, note: 'To Sheridan.' },
      { turn: 12, x: 12, y: 11, note: 'Chases Powel back.' },
      { turn: 14, x: 15, y: 11, note: 'Into the edge of the town, and nobody comes after him.' },
    ] },
    u_pinney: { track: [
      { turn: 8, x: 1, y: 11, note: 'With Gooding.' },
      { turn: 10, x: 4, y: 9, note: 'Up the road.' },
      { turn: 12, x: 5, y: 6, note: 'Beside the crossroads.' },
    ] },
    u_steedman: { track: [
      { turn: 10, x: 2, y: 5, note: 'The last help that McCook gets.' },
      { turn: 12, x: 5, y: 5, note: 'At the crossroads.' },
      { turn: 14, x: 6, y: 5, note: 'Holds the crossroads for the night.' },
    ] },

    // ---- Confederate: Cheatham ----
    c_donelson: { track: [
      { turn: 1, x: 17, y: 3, note: 'Over the river first.' },
      { turn: 3, x: 14, y: 4, note: 'Straight in front of the guns. The sixteenth Tennessee loses more than half its men.' },
      { turn: 5, x: 16, y: 4, note: 'Back where it came from.' },
      { turn: 8, x: 13, y: 4, note: 'Forward again.' },
      { turn: 11, x: 11, y: 3, note: 'In the attack on Starkweather.' },
      { turn: 13, x: 12, y: 4, note: 'Back.' },
    ] },
    c_maney: { track: [
      { turn: 1, x: 17, y: 2, note: 'Waits under the bluff.' },
      { turn: 3, x: 15, y: 2, note: 'Through the woods, unseen.' },
      { turn: 4, x: 14, y: 2, note: 'In the trees, close to the guns.' },
      { turn: 5, x: 14, y: 3, note: 'Up the knob. The guns are taken.' },
      { turn: 7, x: 11, y: 2, note: 'Through the corn.' },
      { turn: 9, x: 9, y: 2, note: "Over Starkweather's hill, after a fight with clubbed muskets." },
      { turn: 11, x: 9, y: 3, note: 'Three attacks on the last wall.' },
      { turn: 12, x: 12, y: 2, note: 'Back to the knob.' },
    ] },
    c_stewart: { track: [
      { turn: 1, x: 18, y: 2, note: 'Second line.' },
      { turn: 4, x: 16, y: 3, note: 'Over the river.' },
      { turn: 7, x: 12, y: 3, note: 'Beside Maney.' },
      { turn: 9, x: 10, y: 3, note: 'Up the hill.' },
      { turn: 12, x: 13, y: 1, note: 'Back to the knob.' },
    ] },
    c_wharton: { track: [
      { turn: 1, x: 17, y: 0, note: 'Looked at the Union left this morning, and went away before the guns came.' },
      { turn: 3, x: 14, y: 0, note: 'Ahead of the infantry.' },
      { turn: 9, x: 8, y: 0, note: 'Around the end of the line.' },
    ] },
    c_carnes: { uncertain: true, track: [
      { turn: 1, x: 18, y: 3, note: 'On the bluff.' },
      { turn: 6, x: 15, y: 3, note: 'Over the river.' },
      { turn: 8, x: 13, y: 2, note: 'On the knob.' },
    ] },

    // ---- Confederate: the center ----
    c_jones: { track: [
      { turn: 1, x: 18, y: 5, note: 'Nobody has given him orders.' },
      { turn: 3, x: 16, y: 6, note: 'Goes anyway, when he hears Cheatham.' },
      { turn: 5, x: 14, y: 5, note: 'Into a valley under twelve guns.' },
      { turn: 6, x: 15, y: 4, note: 'Thrown back.' },
    ] },
    c_brown: { track: [
      { turn: 1, x: 19, y: 5, note: 'Behind Jones.' },
      { turn: 6, x: 17, y: 4, note: 'Goes forward.' },
      { turn: 7, x: 14, y: 4, note: 'Takes his place.' },
      { turn: 9, x: 12, y: 5, note: 'Up the ridge at last, when the Union men have no cartridges left.' },
      { turn: 12, x: 10, y: 5, note: 'On the ridge.' },
    ] },
    c_wood: { track: [
      { turn: 1, x: 18, y: 6, note: 'In the second line.' },
      { turn: 8, x: 15, y: 6, note: 'Forward.' },
      { turn: 10, x: 11, y: 5, note: 'Drives Webster back.' },
      { turn: 12, x: 9, y: 5, note: 'In front of the crossroads.' },
    ] },
    c_lumsden: { uncertain: true, track: [
      { turn: 1, x: 18, y: 4, note: 'Cannot hit anything. Two ridges look like one from here.' },
      { turn: 8, x: 14, y: 3, note: 'Over the river.' },
    ] },

    // ---- Confederate: the left ----
    c_johnson: { track: [
      { turn: 1, x: 18, y: 8, note: "On Chatham's hill." },
      { turn: 4, x: 16, y: 8, note: 'Down to the dry river. His own cannon fire into his men.' },
      { turn: 5, x: 14, y: 6, note: 'From stone wall to stone wall, up to the burning barn.' },
      { turn: 8, x: 14, y: 5, note: 'Out of ammunition.' },
    ] },
    c_cleburne: { track: [
      { turn: 1, x: 18, y: 9, note: 'Behind Johnson.' },
      { turn: 4, x: 17, y: 9, note: 'Down to the river.' },
      { turn: 5, x: 16, y: 8, note: 'Over the dry river.' },
      { turn: 6, x: 15, y: 8, note: 'In captured blue trousers, and under fire from his own side.' },
      { turn: 7, x: 15, y: 6, note: 'His horse Dixie is killed, and he goes on with a wounded foot.' },
      { turn: 8, x: 12, y: 6, note: 'Over the ridge.' },
      { turn: 10, x: 10, y: 6, note: 'Along the road to the Russell house.' },
      { turn: 12, x: 10, y: 7, note: 'No ammunition, and dark.' },
    ] },
    c_adams: { track: [
      { turn: 1, x: 16, y: 9, note: 'His sharpshooters surprise an Indiana regiment that is fetching water.' },
      { turn: 5, x: 13, y: 8, note: 'Up from the creek.' },
      { turn: 8, x: 12, y: 7, note: "Around the end of Lytle's line." },
      { turn: 10, x: 10, y: 8, note: 'Beside Cleburne.' },
    ] },
    c_slocomb: { uncertain: true, track: [
      { turn: 1, x: 16, y: 10, note: 'On a hill by the road.' },
      { turn: 8, x: 14, y: 9, note: 'Moves up.' },
    ] },
    c_liddell: { track: [
      { turn: 1, x: 19, y: 8, note: 'In reserve.' },
      { turn: 8, x: 16, y: 6, note: 'Forward.' },
      { turn: 11, x: 13, y: 6, note: 'Meets Gooding in the dark. Both sides think that the other one is their own.' },
      { turn: 12, x: 10, y: 6, note: '"You are firing at friends!" They are not.' },
    ] },
    c_powel: { track: [
      { turn: 1, x: 15, y: 12, note: 'Alone on the pike.' },
      { turn: 8, x: 14, y: 11, note: 'Told to attack a battery. There is a whole corps behind it.' },
      { turn: 10, x: 13, y: 11, note: 'Attacks Peters Hill.' },
      { turn: 11, x: 15, y: 11, note: 'Thrown back through the town.' },
      { turn: 12, x: 19, y: 12, note: 'Behind the town.' },
    ] },
    c_wheeler: { track: [
      { turn: 1, x: 16, y: 13, note: "Keeps Crittenden's whole corps quiet all day, with 1,200 riders." },
    ] },
  },
};
