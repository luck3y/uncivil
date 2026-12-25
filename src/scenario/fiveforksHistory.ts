// Where each unit really went at Dinwiddie Court House and Five Forks, for
// historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Five Forks" and the American Battlefield
// Trust, with well-known details about single units from general histories.
// Tracks marked `uncertain` follow the division's story along a guessed path.

import type { ScenarioHistory } from '../engine/types';

export const FIVE_FORKS_HISTORY: ScenarioHistory = {
  times: [
    'March 31, 2 PM', 'March 31, 3:30 PM', 'March 31, 5 PM', 'March 31, dusk', 'April 1, 4 AM', 'April 1, 7 AM', 'April 1, 10 AM',
    'April 1, noon', 'April 1, 2 PM', 'April 1, 4 PM', 'April 1, 4:15 PM', 'April 1, 5 PM', 'April 1, 6 PM', 'April 1, 7 PM',
  ],
  units: {
    u_ambulance: { uncertain: true, track: [{ turn: 1, x: 12, y: 10, note: 'Near Gravelly Run Church, which is the hospital that night.' }] },
    c_ambulance: { uncertain: true, track: [{ turn: 1, x: 7, y: 3, note: 'In the woods behind the line.' }] },
    // ---- Union: Devin and Crook ----
    u_stagg: { track: [
      { turn: 1, x: 8, y: 9, note: 'Watches the roads north of Dinwiddie.' },
      { turn: 3, x: 11, y: 9, note: 'Cut off by Pickett, rides around by the east.' },
      { turn: 4, x: 11, y: 12, note: 'Back with the others at Dinwiddie.' },
      { turn: 6, x: 11, y: 9, note: 'Follows Pickett as he pulls back.' },
      { turn: 8, x: 11, y: 7, note: 'On foot in the woods, in front of the works.' },
      { turn: 11, x: 11, y: 6, note: 'Keeps the enemy busy while the infantry comes in from the side.' },
      { turn: 13, x: 11, y: 5, note: 'Over the works.' },
      { turn: 14, x: 11, y: 4, note: 'Rounds up prisoners.' },
    ] },
    u_fitzhugh: { track: [
      { turn: 1, x: 9, y: 9, note: 'Has been to Five Forks and back, and knows that the enemy is there.' },
      { turn: 3, x: 9, y: 10, note: 'Falls back slowly, fighting on foot.' },
      { turn: 4, x: 9, y: 12, note: 'Behind fence rails at Dinwiddie.' },
      { turn: 6, x: 9, y: 9, note: 'Moves north again.' },
      { turn: 8, x: 9, y: 7, note: "In front of Pegram's guns at the crossroads." },
      { turn: 11, x: 9, y: 6, note: 'Attacks when it hears the infantry open fire.' },
      { turn: 14, x: 9, y: 5, note: 'Over the works, and in among the guns at the Forks.' },
    ] },
    u_gibbs: { track: [
      { turn: 1, x: 10, y: 9, note: "Holds the road junction at Boisseau's for two or three hours." },
      { turn: 4, x: 10, y: 11, note: 'Falls back to Dinwiddie.' },
      { turn: 6, x: 10, y: 9, note: 'Moves north again.' },
      { turn: 8, x: 10, y: 7, note: 'On foot in front of the works.' },
      { turn: 11, x: 10, y: 6, note: 'Attacks.' },
      { turn: 13, x: 10, y: 5, note: 'Over the works.' },
      { turn: 14, x: 10, y: 4, note: 'On White Oak Road.' },
    ] },
    u_gregg: { track: [
      { turn: 1, x: 8, y: 11, note: 'Moves to help wherever the line is thin.' },
      { turn: 4, x: 8, y: 11, note: 'Holds the left of the line at Dinwiddie.' },
      { turn: 8, x: 8, y: 11, note: 'Stays behind to guard the wagons, and misses the great day.' },
    ] },
    u_smithc: { track: [
      { turn: 1, x: 6, y: 12, note: "Holds Fitzgerald's Ford with repeating carbines. The enemy horsemen charge through deep water and are shot out of the saddle." },
      { turn: 4, x: 7, y: 12, note: 'Pulls back when the enemy is over the next ford.' },
      { turn: 8, x: 7, y: 12, note: 'Guards the creek.' },
    ] },
    u_horse: { uncertain: true, track: [
      { turn: 1, x: 11, y: 14, note: 'Guns by the courthouse, stuck in the mud.' },
      { turn: 7, x: 10, y: 11, note: 'Follows the cavalry north.' },
      { turn: 10, x: 9, y: 9, note: 'In support.' },
    ] },

    // ---- Union: Custer and Mackenzie ----
    u_pennington: { track: [
      { turn: 3, x: 10, y: 13, note: 'Called forward from guarding wagons in the mud.' },
      { turn: 4, x: 10, y: 12, note: 'Behind fence rails at dusk. Its carbines stop the last Confederate charge.' },
      { turn: 6, x: 10, y: 10, note: 'Moves north.' },
      { turn: 8, x: 8, y: 7, note: 'On foot, left of the crossroads.' },
      { turn: 11, x: 8, y: 6, note: 'Attacks.' },
      { turn: 13, x: 8, y: 5, note: 'Over the works.' },
    ] },
    u_capehart: { track: [
      { turn: 4, x: 11, y: 13, note: 'Custer arrives with his band playing.' },
      { turn: 6, x: 9, y: 11, note: 'Moves north.' },
      { turn: 8, x: 7, y: 8, note: 'Waits on horseback.' },
      { turn: 9, x: 6, y: 7, note: "Moves around the enemy's right." },
      { turn: 11, x: 5, y: 6, note: "Charges near the Gilliam farm, and runs into Rooney Lee's horsemen." },
      { turn: 13, x: 5, y: 5, note: "One of the last big cavalry fights of the war." },
    ] },
    u_wells: { track: [
      { turn: 4, x: 13, y: 13, note: 'Last of the three to arrive.' },
      { turn: 6, x: 10, y: 12, note: 'Moves north.' },
      { turn: 7, x: 9, y: 10, note: 'On the march.' },
      { turn: 8, x: 8, y: 8, note: 'Waits on horseback.' },
      { turn: 9, x: 7, y: 8, note: 'Moves to the left.' },
      { turn: 11, x: 6, y: 6, note: 'Charges with Capehart.' },
      { turn: 13, x: 6, y: 5, note: 'Over the works.' },
    ] },
    u_mackenzie: { track: [
      { turn: 7, x: 12, y: 14, note: 'Has ridden since half past three in the morning.' },
      { turn: 8, x: 18, y: 14, note: 'Sent up the Crump Road.' },
      { turn: 9, x: 19, y: 11, note: 'Over Gravelly Run.' },
      { turn: 10, x: 20, y: 7, note: "Scatters Roberts's men on White Oak Road. Now no help can reach Pickett from Petersburg." },
      { turn: 12, x: 20, y: 4, note: 'Guards the road to the east.' },
    ] },

    // ---- Union: Ayres ----
    u_winthrop: { track: [
      { turn: 5, x: 17, y: 9, note: 'Marches all night through the mud to help Sheridan.' },
      { turn: 6, x: 14, y: 9, note: 'Reaches the cavalry soon after dawn.' },
      { turn: 9, x: 15, y: 7, note: 'Forms up near Gravelly Run Church.' },
      { turn: 11, x: 15, y: 5, note: 'Finds the end of the Confederate line where nobody expected it, off to the left.' },
      { turn: 12, x: 14, y: 5, note: 'Charges the angle. Winthrop is killed, worrying about his men.' },
      { turn: 13, x: 13, y: 4, note: 'Rolls up the works from the end.' },
    ] },
    u_gwyn: { track: [
      { turn: 5, x: 18, y: 9, note: 'Follows Winthrop.' },
      { turn: 6, x: 15, y: 9, note: 'Rests.' },
      { turn: 9, x: 16, y: 8, note: 'Forms up at the church.' },
      { turn: 10, x: 16, y: 7, note: 'Moves forward.' },
      { turn: 11, x: 16, y: 5, note: 'Wavers under fire. Sheridan rides up with his flag and drives the men on.' },
      { turn: 12, x: 15, y: 4, note: 'Into the angle.' },
      { turn: 13, x: 12, y: 4, note: 'Along the works to the west.' },
      { turn: 14, x: 9, y: 4, takes: true, note: "The infantry reaches the crossroads from the east and meets the cavalry there. Lee's last railroad is lost." },
    ] },
    u_bowerman: { track: [
      { turn: 6, x: 17, y: 9, note: 'Follows the division.' },
      { turn: 9, x: 17, y: 8, note: 'Forms up at the church.' },
      { turn: 10, x: 17, y: 7, note: 'Moves forward.' },
      { turn: 11, x: 17, y: 5, note: 'Turns left toward the gunfire.' },
      { turn: 12, x: 16, y: 4, note: 'Bowerman is badly wounded.' },
      { turn: 13, x: 15, y: 3, note: 'Around the end of the works.' },
      { turn: 14, x: 14, y: 3, note: 'Over a thousand prisoners are taken here.' },
    ] },

    // ---- Union: Griffin ----
    u_chamberlain: { track: [
      { turn: 6, x: 18, y: 8, note: 'Chamberlain was shot three days ago. The bullet hit a mirror in his pocket and went around his ribs.' },
      { turn: 7, x: 16, y: 9, note: 'Meets Sheridan, who is in a bad temper.' },
      { turn: 10, x: 17, y: 8, note: 'In the second line.' },
      { turn: 11, x: 17, y: 6, note: 'Follows Crawford too far to the north.' },
      { turn: 12, x: 17, y: 4, note: 'Hears the firing on the left and turns toward it without orders.' },
      { turn: 13, x: 15, y: 4, note: 'Takes the enemy from behind.' },
      { turn: 14, x: 13, y: 3, note: 'Stops a group of prisoners from being shot by mistake.' },
    ] },
    u_gregory: { uncertain: true, track: [
      { turn: 7, x: 18, y: 8, note: 'On the march.' },
      { turn: 10, x: 18, y: 7, note: 'In the second line.' },
      { turn: 11, x: 18, y: 5, note: 'Goes too far north.' },
      { turn: 12, x: 18, y: 3, note: 'Over White Oak Road.' },
      { turn: 13, x: 16, y: 3, note: 'Turns west.' },
      { turn: 14, x: 15, y: 3, note: 'Behind the works.' },
    ] },
    u_bartlett: { uncertain: true, track: [
      { turn: 7, x: 18, y: 9, note: 'On the march.' },
      { turn: 10, x: 18, y: 8, note: 'In the second line.' },
      { turn: 11, x: 18, y: 6, note: 'Goes too far north.' },
      { turn: 12, x: 18, y: 4, note: 'Over White Oak Road.' },
      { turn: 13, x: 17, y: 3, note: 'Called back by Griffin.' },
      { turn: 14, x: 16, y: 4, note: 'Turns west.' },
    ] },

    // ---- Union: Crawford ----
    u_kellogg: { track: [
      { turn: 8, x: 19, y: 8, note: 'Crosses the bridge that the engineers built in the night.' },
      { turn: 10, x: 18, y: 6, note: 'On the right of the corps.' },
      { turn: 11, x: 17, y: 4, note: 'Marches past the enemy without seeing him. Warren rides after it.' },
      { turn: 12, x: 15, y: 3, note: 'Turned west by Warren himself.' },
      { turn: 13, x: 12, y: 3, note: 'Comes out behind the whole Confederate line.' },
      { turn: 14, x: 10, y: 3, note: "Closes Ford's Road, the only way out to the north." },
    ] },
    u_baxter: { uncertain: true, track: [
      { turn: 8, x: 19, y: 9, note: 'Over Gravelly Run.' },
      { turn: 10, x: 19, y: 7, note: 'On the far right.' },
      { turn: 11, x: 19, y: 5, note: 'Marches north.' },
      { turn: 12, x: 19, y: 3, note: 'Lost in the woods.' },
      { turn: 13, x: 18, y: 3, note: 'Turns west.' },
      { turn: 14, x: 17, y: 4, note: 'Follows the noise.' },
    ] },
    u_coulter: { uncertain: true, track: [
      { turn: 8, x: 19, y: 10, note: 'Over Gravelly Run.' },
      { turn: 10, x: 19, y: 8, note: 'In reserve.' },
      { turn: 11, x: 19, y: 6, note: 'Marches north.' },
      { turn: 12, x: 19, y: 4, note: 'On White Oak Road.' },
      { turn: 13, x: 18, y: 4, note: 'Turns west.' },
    ] },

    // ---- Confederate: infantry ----
    c_steuart: { uncertain: true, track: [
      { turn: 1, x: 10, y: 5, note: 'In reserve. Two years ago this brigade fought on Culp\'s Hill.' },
      { turn: 3, x: 9, y: 7, note: 'Joins the drive on Dinwiddie.' },
      { turn: 4, x: 9, y: 9, note: 'Half a mile from Dinwiddie when darkness falls.' },
      { turn: 5, x: 9, y: 6, note: 'Pulls back in the night. There is Union infantry on the flank.' },
      { turn: 6, x: 10, y: 5, note: 'Digs in east of the crossroads.' },
      { turn: 12, x: 9, y: 3, note: 'Turns to face the attack from behind.' },
      { turn: 13, x: 9, y: 1, note: "Runs for the ford over Hatcher's Run." },
    ] },
    c_corse: { track: [
      { turn: 1, x: 4, y: 6, note: 'Pickett sends his infantry around by the west.' },
      { turn: 2, x: 4, y: 9, note: "Wades Danse's Ford under fire." },
      { turn: 3, x: 6, y: 9, note: 'Over the creek, and splits the Union cavalry.' },
      { turn: 4, x: 8, y: 9, note: 'Pushes on toward Dinwiddie until dark.' },
      { turn: 5, x: 8, y: 6, note: 'Pulls back in the night.' },
      { turn: 6, x: 6, y: 5, note: 'The right end of the line at Five Forks.' },
      { turn: 12, x: 4, y: 4, note: 'Holds on at the Gilliam farm so that others can get away.' },
      { turn: 13, x: 3, y: 4, note: 'The last brigade in good order.' },
    ] },
    c_mayo: { track: [
      { turn: 1, x: 6, y: 6, note: 'Follows Corse.' },
      { turn: 2, x: 4, y: 7, note: "General Terry's horse falls on him, and Mayo takes over." },
      { turn: 3, x: 4, y: 9, note: "Through Danse's Ford." },
      { turn: 4, x: 6, y: 9, note: 'Drives the cavalry back.' },
      { turn: 5, x: 7, y: 7, note: 'Pulls back in the night.' },
      { turn: 6, x: 8, y: 5, note: 'Digs in by the crossroads.' },
      { turn: 12, x: 7, y: 4, note: 'Sent north by Pickett to stop Crawford, and is swept aside.' },
      { turn: 13, x: 5, y: 4, note: 'Escapes to the west.' },
      { turn: 14, x: 4, y: 4, note: 'In retreat.' },
    ] },
    c_wallace: { uncertain: true, track: [
      { turn: 1, x: 12, y: 5, note: "Borrowed from Bushrod Johnson's division." },
      { turn: 3, x: 12, y: 7, note: 'Joins the drive on Dinwiddie.' },
      { turn: 4, x: 12, y: 8, note: 'Stops at dark.' },
      { turn: 5, x: 12, y: 6, note: 'Pulls back in the night.' },
      { turn: 6, x: 12, y: 5, note: 'Digs in next to Ransom.' },
      { turn: 12, x: 11, y: 3, note: 'Tries to make a new line in the woods.' },
      { turn: 13, x: 9, y: 3, note: 'Overrun. Most of the men are taken prisoner.' },
      { turn: 14, x: 9, y: 2, note: 'A few get over the ford.' },
    ] },
    c_ransom: { uncertain: true, track: [
      { turn: 1, x: 14, y: 5, note: 'Holds the east end of the line.' },
      { turn: 3, x: 14, y: 7, note: 'Joins the drive on Dinwiddie.' },
      { turn: 4, x: 13, y: 8, note: 'Stops at dark.' },
      { turn: 5, x: 14, y: 6, note: 'Pulls back in the night.' },
      { turn: 6, x: 14, y: 5, note: 'Bends the line back here, a hundred yards long. This is the angle, where the attack will fall.' },
      { turn: 11, x: 13, y: 4, note: "Hit from three sides. Ransom is pinned under his dead horse until his men drag him out." },
      { turn: 12, x: 10, y: 4, note: 'Falls apart.' },
      { turn: 13, x: 8, y: 3, note: 'The survivors run through the woods.' },
      { turn: 14, x: 6, y: 3, note: 'In flight.' },
    ] },

    // ---- Confederate: artillery ----
    c_pegram: { lostOn: 13, track: [
      { turn: 1, x: 9, y: 5, note: 'Three guns at the crossroads.' },
      { turn: 11, x: 9, y: 5, note: 'Pegram is 23. He rides out between his guns in his glasses, is shot, and dies the next morning.' },
      { turn: 12, x: 8, y: 4, note: 'The gunners fire until the enemy is among them.' },
    ] },
    c_mcgregor: { track: [
      { turn: 1, x: 5, y: 5, note: 'Four guns at the Gilliam farm.' },
      { turn: 12, x: 3, y: 4, note: 'Saves its guns.' },
      { turn: 13, x: 1, y: 4, note: 'Off to the west.' },
    ] },

    // ---- Confederate: cavalry ----
    c_munford: { track: [
      { turn: 1, x: 8, y: 7, note: 'Pushes down the road from Five Forks, against Devin.' },
      { turn: 4, x: 8, y: 8, note: 'Near Dinwiddie at dark.' },
      { turn: 5, x: 9, y: 7, note: 'Covers the retreat to Five Forks.' },
      { turn: 7, x: 12, y: 7, note: 'Moves to the left.' },
      { turn: 8, x: 15, y: 6, note: 'Sees the whole Fifth Corps forming up. Munford sends message after message, and nobody can find Pickett.' },
      { turn: 10, x: 15, y: 4, note: 'Falls back in front of the infantry.' },
      { turn: 11, x: 10, y: 4, note: 'Pushed away from the rest of the line.' },
      { turn: 12, x: 9, y: 1, note: "Holds Ford's Road for a while. Pickett gallops past him, flat along his horse's neck, to reach his men." },
      { turn: 13, x: 9, y: 0, note: 'Back to the railroad.' },
    ] },
    c_beale: { track: [
      { turn: 1, x: 4, y: 10, note: "Rooney Lee, the general's son, tries to cross at Fitzgerald's Ford." },
      { turn: 2, x: 4, y: 12, note: 'Thrown back into the water.' },
      { turn: 5, x: 4, y: 7, note: 'Rides back to Five Forks.' },
      { turn: 6, x: 3, y: 5, note: 'On the right of the infantry.' },
      { turn: 12, x: 4, y: 5, note: 'Countercharges Custer and stops him, so that a part of the army can escape.' },
    ] },
    c_barringer: { track: [
      { turn: 1, x: 4, y: 7, note: 'Rides for the fords.' },
      { turn: 2, x: 3, y: 11, note: "Charges Fitzgerald's Ford, and loses most of its officers." },
      { turn: 3, x: 3, y: 12, note: 'Waits by the creek.' },
      { turn: 5, x: 4, y: 8, note: 'Rides back.' },
      { turn: 6, x: 2, y: 4, note: 'Watches the far right.' },
    ] },
    c_roberts: { track: [
      { turn: 1, x: 18, y: 4, note: 'One small brigade watches the four-mile gap between Pickett and Lee.' },
      { turn: 10, x: 21, y: 4, note: 'Broken by Mackenzie. Roberts is 23, the youngest general in the Confederate army.' },
    ] },
    c_mccausland: { track: [
      { turn: 1, x: 8, y: 1, note: "In reserve behind Hatcher's Run, guarding the wagons." },
      { turn: 9, x: 8, y: 1, note: 'Rosser bakes his shad here, two miles behind the line. He caught them himself two days ago.' },
    ] },
    c_dearing: { track: [
      { turn: 1, x: 10, y: 1, note: 'In reserve with Rosser.' },
      { turn: 12, x: 10, y: 1, note: 'Guards the ford for whoever still gets away.' },
    ] },
  },
};
