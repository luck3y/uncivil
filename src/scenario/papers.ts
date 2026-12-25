// The newspaper after each battle: one report for either winner, and one on what
// really happened, for when the player's battle ended differently.

import type { Side } from '../engine/types';

export interface PaperStory {
  headline: string;
  /** The line under the headline. */
  deck: string;
  text: string;
}

export interface PaperPicture {
  /** File name in src/assets/papers, without .jpg. */
  file: string;
  /** Says what the picture really shows; all are from the real war, except the crab. */
  caption: string;
}

export interface BattlePapers {
  place: string;
  wikipedia: string;
  /** 'neither' when the real battle had no clear winner. */
  realWinner: Side | 'neither';
  /** By winning side. The tutorial has no battle to report, only the history. */
  won?: Record<Side, PaperStory>;
  /** `picture`: whose picture fits this headline, if not the winner's. */
  history: PaperStory & { losses: string; picture?: Side };
  /** Printed with the report of that side's win. For the history, see `realPicture`. */
  pictures: Partial<Record<Side, PaperPicture>>;
}

/** The picture for what really happened: the one that fits the headline, or else the winner's, or the Union's if nobody won. */
export const realPicture = ({ history, realWinner, pictures }: BattlePapers): PaperPicture | undefined => pictures[history.picture ?? (realWinner === 'neither' ? 'union' : realWinner)];

const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

/** A front page of its own, printed when a campaign begins. */
export interface OpeningPaper extends PaperStory {
  dateline: string;
  /** Printed in a box under the picture. */
  box: string;
  wikipedia: string;
}

/** For the giant crab's front page: not the crab in question, but a cousin. */
export const CRAB_PRINT: PaperPicture = { file: 'crab', caption: 'Not the crab in question, but a close relation. Ernst Haeckel, 1904.' };

/** Fort Sumter before the battle, on both papers. */
export const SUMTER_PRINT: PaperPicture = { file: 'fort-sumter-before', caption: "Fort Sumter in Charleston Harbor. Harper's Weekly, January 26, 1861." };

/**
 * The extra edition that opens a campaign, from each side's point of view, on the eve of Fort Sumter. The facts follow
 * Wikipedia's "Battle of Fort Sumter": Lincoln's notice to Governor Pickens, the relief expedition and Beauregard's
 * demand of April 11, 1861.
 */
export const CAMPAIGN_OPENING: Record<Side, OpeningPaper> = {
  union: {
    dateline: 'Washington, April 11, 1861',
    headline: 'WILL THEY FIRE?',
    deck: 'Relief ships are at sea for Fort Sumter. Seven states say that they have left the Union.',
    text: "Major Robert Anderson and his garrison have held Fort Sumter, in Charleston harbor, since the day after Christmas. They are nearly out of food. President Lincoln has told the governor of South Carolina that ships are coming with provisions only, and that no men or arms will be landed unless the fort is attacked.\n\nSeven states have declared themselves out of the Union, and have chosen a president of their own. All around the harbor their batteries point at one flag. Mr. Lincoln has been in office for five weeks. He has said that there will be no war unless the other side begins it, and tonight the whole country is listening.",
    box: 'THE GARRISON OF FORT SUMTER\n85 soldiers, eight of them musicians, and 43 workmen\nThe fort was built for 650',
    wikipedia: wiki('Battle_of_Fort_Sumter'),
  },
  confederate: {
    dateline: 'Charleston, South Carolina, April 11, 1861',
    headline: 'THE FORT MUST BE OURS!',
    deck: 'General Beauregard demands that Major Anderson leave Fort Sumter. The major declines.',
    text: "This afternoon three officers of General Beauregard's staff were rowed out to Fort Sumter under a white flag, to ask for it. Major Anderson gave them a polite refusal, and remarked that he would be starved out in a few days in any case.\n\nMr. Lincoln is sending ships. President Davis has ordered that the fort be taken before they come. Every battery from Fort Moultrie to Cummings Point is manned, and so is the floating battery, which floats. Families are carrying chairs up to their roofs. There has been a good deal of talk in this city since December. It is thought that the talking is nearly over.",
    box: 'THE RING OF FIRE\n43 guns and mortars around one fort\nMajor Anderson taught General Beauregard artillery',
    wikipedia: wiki('Battle_of_Fort_Sumter'),
  },
};

export const PAPERS: Record<string, BattlePapers> = {
  'camp-1861': {
    place: "Bailey's Cross Roads, Virginia",
    wikipedia: wiki('Army_of_the_Potomac'),
    realWinner: 'union',
    history: {
      headline: 'THE GRAND REVIEW!',
      deck: "General McClellan showed the President his army at Bailey's Cross Roads.",
      text: "On November 20, 1861, about 65,000 men marched past General McClellan and President Lincoln at Bailey's Cross Roads, the largest review yet seen in America. Crowds came out from Washington to watch.\n\nThe mock battle you fought was invented for the lesson, but all autumn the army drilled like this, turning the volunteers beaten at Bull Run into soldiers.\n\nThat same week Julia Ward Howe watched a review near the city, and wrote the words of the Battle Hymn of the Republic.",
      losses: 'Nobody was hurt: the umpires only ruled men out of action.',
    },
    pictures: { union: { file: 'antietam-confederate', caption: 'Lincoln and McClellan together, a year later at Antietam. Photograph by Alexander Gardner, 1862.' } },
  },
  'fort-sumter-1861': {
    place: 'Charleston, South Carolina',
    wikipedia: wiki('Battle_of_Fort_Sumter'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'THE FLAG IS STILL THERE!',
        deck: "Fox's boats reach Fort Sumter after 38 hours of fire.",
        text: "After a day, a night and another day, the batteries of Charleston have knocked down the chimneys, the flagstaff and a good deal of the brickwork of Fort Sumter, and have not knocked down Major Anderson. The boats came in after dark with bread, powder and 200 men.\n\nMany of the last shots were fired out of the major's own socks. The ladies of New York are knitting him more.",
      },
      confederate: {
        headline: 'SUMTER IS OURS!',
        deck: 'The Federal fort gives up to General Beauregard, once the pupil of its commander.',
        text: "The batteries around the harbor kept up their fire until the barracks of Fort Sumter were in flames. Major Anderson has hauled down his flag, and will march out with it under his arm. Not one of our men was killed. Colonel Wigfall accepted the surrender, which came as a surprise to General Beauregard, who had not sent him.\n\nCharleston watched from its rooftops, and is very tired this morning, and very pleased. It asks what the North will do about it.",
      },
    },
    history: {
      headline: 'FORT SUMTER HAS FALLEN',
      deck: 'Major Anderson gave up the fort after 34 hours. The President called for 75,000 volunteers.',
      text: "At half past four in the morning on April 12, 1861, a shell from Fort Johnson burst over Fort Sumter. For 34 hours Major Robert Anderson and 85 soldiers answered with a handful of guns, until the barracks had burned and four barrels of powder were left. On the 13th he agreed to leave, and on the 14th he marched out with his flag flying.\n\nNobody had been killed. Then a cartridge went off during the salute, and Private Daniel Hough died, the first soldier of more than 600,000. Private Edward Galloway died of his wounds a few days later.\n\nOn April 15 Lincoln called for 75,000 volunteers, and four more states left the Union.",
      losses: 'Nobody was killed in the bombardment. Two Union soldiers died of the accident on April 14.',
    },
    pictures: {
      union: { file: 'fort-sumter-union', caption: 'The bombardment of Fort Sumter. Currier and Ives print, 1861.' },
      confederate: { file: 'fort-sumter-confederate', caption: "The batteries firing on Fort Sumter. From Harper's Pictorial History of the Civil War." },
    },
  },
  'bull-run-1861': {
    place: 'Manassas, Virginia',
    wikipedia: wiki('First_Battle_of_Bull_Run'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'VICTORY AT BULL RUN!',
        deck: "McDowell's volunteers win the first great battle of the war.",
        text: "General McDowell's green army crossed Bull Run and beat the Confederates in front of Manassas Junction. Beauregard and Johnston are falling back, and sightseers from Washington cheered the news from their carriages.\n\nIn the capital, the talk is all of Richmond. Older soldiers say that one battle does not finish a war.",
      },
      confederate: {
        headline: 'UNION ARMY ROUTED!',
        deck: 'Beauregard and Johnston throw back the march on Richmond.',
        text: "General McDowell's advance on Richmond has ended at Bull Run. His army is on the road back to Washington, and the railroad at Manassas is safe.\n\nIn Richmond the church bells are ringing. In Washington they are counting the regiments as they come in, and nobody still says, or thinks, that the war will be over in ninety days.",
      },
    },
    history: {
      headline: 'UNION ROUT AT BULL RUN',
      deck: 'A morning of success ended in a stampede back to Washington.',
      text: "The Union attack went well until the afternoon. Then Thomas Jackson's Virginians held on Henry House Hill \"like a stone wall\", and fresh Confederate troops, some just off the train, struck the right end of the Union line.\n\nThe retreat became a stampede, tangled up with the carriages of people who had driven out from Washington to watch. The Confederates were too disorganized to follow far.\n\nBoth sides now knew that it would be a long war.",
      losses: 'Killed, wounded and missing: Union about 2,900, Confederate about 2,000.',
    },
    pictures: {
      union: { file: 'bullrun-union', caption: "The 69th New York charges at the real battle. Harper's Weekly, August 1861." },
      confederate: { file: 'bullrun-confederate', caption: 'The stampede from Bull Run, drawn by Frank Vizetelly, 1861.' },
    },
  },
  'wilsons-creek-1861': {
    place: 'near Springfield, Missouri',
    wikipedia: wiki("Battle_of_Wilson's_Creek"),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'LYON ROARS!',
        deck: 'Five thousand men beat twelve thousand before breakfast.',
        text: "General Nathaniel Lyon was told that he might have to retreat from Springfield, and he went forward. He marched all night and fell upon the enemy's camps at dawn from two sides. The rebels were frying their bacon. Our men ate it.\n\nThe enemy charged the hill above the creek again and again. Captain Totten's guns met them every time. Missouri belongs to the Union, and it is going to stay there.",
      },
      confederate: {
        headline: 'VICTORY AT OAK HILLS!',
        deck: "General Lyon's army is beaten, and Missouri is awake.",
        text: "General Lyon's Yankees came to our camps on Wilson's Creek at dawn like thieves, from two sides at once. Their Colonel Franz Sigel came in at the back door, and went out again faster than he came. Our Louisiana men have his cannon.\n\nThen General Sterling Price, who was Governor of Missouri before he was a soldier, led his farm boys up the hill with shotguns and hunting rifles, and some with nothing but rocks. A bullet hit him in the side, and he went on. By noon the Yankees were on the road to Springfield.",
      },
    },
    history: {
      picture: 'union',
      headline: 'LYON IS DEAD',
      deck: 'The first Union general was killed in battle, and his army gave up the hill.',
      text: "At dawn on August 10, 1861, General Nathaniel Lyon surprised a Southern army twice as large as his own at Wilson's Creek, Missouri. But Colonel Franz Sigel, who attacked from the south, took a Louisiana regiment in gray for friends from Iowa, and his force was destroyed. On Bloody Hill three Southern attacks failed. Lyon was killed leading a counterattack. With hardly any cartridges left, Major Sturgis marched away.\n\nOne man in four of Lyon's army had fallen. The South held the corner of Missouri for a few months, but the state never left the Union.",
      losses: 'Killed, wounded and missing: Union about 1,320, Southern about 1,220.',
    },
    pictures: {
      union: { file: 'wilsonscreek-union', caption: 'General Nathaniel Lyon. Engraving, 1861.' },
      confederate: { file: 'wilsonscreek-confederate', caption: 'General Sterling Price. Engraving, 1860s.' },
    },
  },
  'fort-henry-1862': {
    place: 'Fort Henry, Tennessee',
    wikipedia: wiki('Battle_of_Fort_Henry'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'THE NAVY TAKES A FORT!',
        deck: 'Four ironclads silence Fort Henry before the army can find it. The Tennessee River is open.',
        text: "Flag Officer Foote steamed up the Tennessee River to the guns of Fort Henry and kept on steaming until they stopped. The Confederate commander, General Tilghman, has surrendered, with his coat off. The river is so high that the officer sent to receive him was rowed in through the front gate.\n\nGeneral Grant's army came up soon after, brown to the waist, and is said to have been very civil about it. There is another Confederate fort, Donelson, twelve miles off. The army has asked if it may have that one.",
      },
      confederate: {
        headline: 'THE GARRISON IS SAFE!',
        deck: 'General Tilghman and a handful of gunners hold off a fleet, and the regiments are away.',
        text: "Fort Henry was built where the Tennessee River likes to go in the spring, and this week it went there. General Tilghman kept the Union ironclads busy with a few old guns while Colonel Heiman led the regiments out through the water.\n\nThey are on their way to Fort Donelson, which stands on a hill. The men left their blankets and their cooking pots behind. They ask readers who have either to send them there.",
      },
    },
    history: {
      headline: 'FORT HENRY SURRENDERS TO THE NAVY',
      deck: 'It took an hour and a quarter, and the river had already begun the work.',
      text: "On February 6, 1862, Andrew Foote's four ironclads closed in on Fort Henry, with three wooden gunboats behind them. Most of the fort stood in water. General Lloyd Tilghman had sent nearly all of his men to Fort Donelson, and stayed with a company of gunners to give them time.\n\nA shot burst a boiler of the Essex and scalded dozens of men, her captain among them. But in the fort the best guns were soon out of action, and Tilghman lowered the flag himself. Grant's infantry, stuck in the mud, missed the battle.\n\nThe Tennessee was open as far as Alabama, and three gunboats went there at once. Ten days later Fort Donelson, on the Cumberland River, fell too, and most of the men who had got away from Fort Henry were taken there.",
      losses: 'Killed, wounded and missing: Union about 40, Confederate 79. Counts differ.',
    },
    pictures: {
      union: { file: 'fort-henry-union', caption: 'The gunboats attack Fort Henry. Currier and Ives print, 1862.' },
      confederate: { file: 'fort-henry-confederate', caption: "The attack on Fort Henry. Alexander Simplot, Harper's Weekly, March 1, 1862." },
    },
  },
  'fort-donelson-1862': {
    place: 'Dover, Tennessee',
    wikipedia: wiki('Battle_of_Fort_Donelson'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'UNCONDITIONAL SURRENDER!',
        deck: 'General Grant bags a whole rebel army.',
        text: "Ring the bells! Fort Donelson, in Tennessee, is ours, with all of its cannon and thousands of prisoners. The Confederates came out of their trenches to get away to Nashville. General Grant noticed it, and went in by the other door.\n\nOld General Charles F. Smith rode up the hill in front of his boys with his hat on his sword. A good many readers have sent General Grant cigars. He used to smoke a pipe.",
      },
      confederate: {
        headline: 'THE TRAP IS BROKEN!',
        deck: "The army of Fort Donelson breaks through General Grant's lines and marches for Nashville.",
        text: "General Grant had our army in a sack at Fort Donelson, Tennessee, and forgot to tie it. At dawn on Saturday General Gideon Pillow's men came out of the trenches with a yell that was heard in Dover, and General Simon Bolivar Buckner's came out after them. By the afternoon the road to Nashville was open.\n\nColonel Forrest has had his horse shot under him, and is looking for another one. General Grant was visiting a gunboat at the time. We hope that he had a pleasant breakfast.",
      },
    },
    history: {
      headline: 'THE DOOR STOOD OPEN',
      deck: 'The breakout worked, and then everybody went back inside.',
      text: "At dawn on February 15, 1862, the Confederates in Fort Donelson attacked the Union army around them. By noon Generals Pillow and Buckner had opened the road to Nashville. Then Pillow ordered the men back to their trenches. General Grant saw that the enemy must be weak elsewhere, and sent General Charles F. Smith to take the trenches at the other end.\n\nThat night Generals Floyd and Pillow fled, and left Buckner to surrender to his old friend Grant. Forrest rode out through an icy creek. Nashville fell nine days later.",
      losses: 'Killed, wounded and missing: Union about 2,700, Confederate about 13,850, most of them prisoners.',
    },
    pictures: {
      union: { file: 'fortdonelson-union', caption: 'The Second Iowa takes the trenches. Alexander Simplot, 1862.' },
      confederate: { file: 'fortdonelson-confederate', caption: 'General Simon Bolivar Buckner. Wartime photograph.' },
    },
  },
  'pea-ridge-1862': {
    place: 'Pea Ridge, Arkansas',
    wikipedia: wiki('Battle_of_Pea_Ridge'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'MISSOURI IS SAVED!',
        deck: 'Our army attacked from behind, and turns around. General Sigel aims the guns himself.',
        text: "General Samuel Curtis had prepared a splendid line of trenches in Arkansas, facing south. The enemy came from the north. The General turned his army about and fought two days with his back to his own front door.\n\nThe rebels lost two generals within the hour, and nobody told the rest of their men who was in command. Elkhorn Tavern is ours again. The antlers are still on the roof. The family has come up from the cellar, and would like to know who is going to pay for the fence.",
      },
      confederate: {
        headline: 'VAN DORN BEHIND THEM!',
        deck: 'Elkhorn Tavern is taken and held. The road to St. Louis lies open.',
        text: "By a night march in the snow, General Van Dorn has put his whole army between the Yankees and their dinner. General Price, who was hit in the arm, did not stop to have it looked at.\n\nThe General says that he will be in St. Louis in a month. He is still riding in an ambulance. His men marched with three days of food, and this was the fourth day, and they ask that somebody should find the wagons.",
      },
    },
    history: {
      headline: 'PEA RIDGE, OR ELKHORN TAVERN',
      deck: 'It was the battle that kept Missouri in the Union.',
      text: "General Earl Van Dorn marched around General Samuel Curtis's Union army by night and attacked it from the north on March 7, 1862, in two halves with a mountain between them. Near Leetown, Generals McCulloch and McIntosh were killed within minutes and Colonel Hébert was captured, and their division fell apart. At Elkhorn Tavern, General Price drove Colonel Carr back until dark.\n\nVan Dorn's ammunition wagons had been sent the wrong way. On March 8 General Sigel massed twenty-one cannon, the whole Union line went forward, and the Confederates left by the Huntsville Road. They never seriously threatened Missouri again until 1864.",
      losses: 'Killed, wounded and missing: Union 1,384, Confederate about 2,000.',
    },
    pictures: {
      union: { file: 'pea-ridge-union', caption: "The final advance at Pea Ridge. Harper's Weekly, 1862." },
      confederate: { file: 'pea-ridge-confederate', caption: 'General Price near Elkhorn Tavern. After a painting by Hunt P. Wilson.' },
    },
  },
  'hampton-roads-1862': {
    place: 'Hampton Roads, Virginia',
    wikipedia: wiki('Battle_of_Hampton_Roads'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'SAVED BY A CHEESEBOX!',
        deck: 'The rebel monster driven back to Norfolk. The Minnesota is safe.',
        text: "The iron ship Virginia, late our own Merrimack, came out of Norfolk to destroy our blockade in Hampton Roads, and very nearly did it. Our shot went up in the air from her sides like peas from a drum.\n\nThen came the Monitor, an ironclad of our own, which nobody had seen before and which several persons took for a raft with a water tank on it. She has two guns and no manners. The monster has gone home. The admirals who called her a folly have always believed in her.",
      },
      confederate: {
        headline: 'THE BLOCKADE BROKEN!',
        deck: "The ironclad Virginia sweeps Hampton Roads. Mr. Lincoln's wooden ships are kindling.",
        text: "On what her crew had been told was a trial trip, our ironclad Virginia has destroyed the enemy's squadron in Hampton Roads. Flag Officer Franklin Buchanan reports that she steers badly, leaks, and is otherwise perfect.\n\nThe Yankees had sent for an iron ship of their own, which looks like a hatbox and arrived too late to matter. There is said to be some anxiety in Washington, where the river is deep enough.",
      },
    },
    history: {
      headline: 'IRON AGAINST IRON',
      deck: 'There were two days, two ironclads, and no winner.',
      text: "On March 8, 1862, the Confederate ironclad Virginia sank the wooden Union warship Cumberland and burned the Congress. It was the worst day the United States Navy would have until 1941. A third ship, the Minnesota, was hard aground, and was left for the morning.\n\nIn the morning the Union's own ironclad, the Monitor, was there. The two ironclads fought for about three hours, often touching, and neither could sink the other. The Virginia went back to Norfolk with the tide. The blockade stayed, and both sides claimed the victory.",
      losses: 'Union: 261 killed and 108 wounded. Confederate: 7 killed and 17 wounded.',
    },
    pictures: {
      union: { file: 'hampton-roads-union', caption: "The Monitor and the Virginia, as shown to paying New Yorkers on Madison Avenue." },
      confederate: { file: 'hampton-roads-confederate', caption: "The battle seen from the shore, with a Union ship on fire. Kurz and Allison print, 1889." },
    },
  },
  'glorieta-1862': {
    place: 'Santa Fe, New Mexico Territory',
    wikipedia: wiki('Battle_of_Glorieta_Pass'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'TEXANS OUT OF SUPPER!',
        deck: 'A preacher climbs a mountain, and Denver is saved.',
        text: "The Confederate army that was going to take Colorado, California and perhaps Mexico has been stopped by a regiment of Colorado miners at Glorieta Pass, in New Mexico, beside a hotel. The Texans fought very well all day. In the meantime all that they had to eat, wear and shoot was in wagons ten miles behind them.\n\nMajor John Chivington, who is a minister of the Gospel, went after those with 400 men and came down a cliff on top of them. Our correspondent asked a captured Texan what he would do now. He said that he would walk to San Antonio, and that it was six hundred miles.",
      },
      confederate: {
        headline: 'ON TO THE GOLD FIELDS!',
        deck: 'Colonel Scurry goes through Glorieta Pass, and has brought his own lunch.',
        text: "Glorieta Pass, the last one before Fort Union, is ours. The enemy, who had come four hundred miles from Denver for the purpose, was driven out of a hotel, off a ridge and down the road. The wagons are safe, thanks to whoever looked up at the right moment.\n\nGeneral Henry Sibley, who has directed the campaign from a bed in Albuquerque, is said to be feeling better. He sees no reason why the army should not be in California by the fall. The mules were not asked.",
      },
    },
    history: {
      headline: 'TEXANS WIN THE PASS AND LOSE THE WAR IN THE WEST',
      deck: 'The Confederates won the field, and lost the eighty wagons that fed them.',
      text: "On March 28, 1862, Colonel William Scurry's Texans met Colonel John Slough's men from Colorado near Pigeon's Ranch, in Glorieta Pass in New Mexico, and in six hours pushed them out of it. By evening they held the field.\n\nBut Colonel Slough had sent Major John Chivington over the mesa with some 400 men, guided by Manuel Chaves of the New Mexico Volunteers. They came down on Johnson's Ranch behind the Texans, burned eighty wagons and killed or drove off about five hundred horses and mules. Without food or ammunition the Confederates had to go back to Santa Fe, and then to Texas. They never tried it again.",
      losses: 'Killed, wounded and missing on March 28: Union 125, Confederate 123.',
    },
    pictures: {
      union: { file: 'glorieta-union', caption: "The mountainside above Johnson's Ranch that Chivington's men came down. From a book of 1906." },
      confederate: { file: 'glorieta-confederate', caption: "\"One of Sibley's Texas Rangers.\" From Lossing's history of the war, 1868." },
    },
  },
  'island-10-1862': {
    place: 'New Madrid, Missouri',
    wikipedia: wiki('Battle_of_Island_Number_Ten'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'ISLAND No. 10 IS TAKEN!',
        deck: 'A gunboat dressed as a haystack slips past in a thunderstorm. An army surrenders.',
        text: "The gunboat Carondelet has passed Island No. 10, the strongest Confederate battery on the Mississippi River, in the middle of the night, with a coal barge on one side, hay on the other, and both of her chimneys on fire. Commander Walke had hoped not to be noticed.\n\nGeneral John Pope's army then crossed the river behind the enemy, who had one road to get away on and found General Pope on it. The General has sent this newspaper a full account of his victory, and another one in case the first is lost.",
      },
      confederate: {
        headline: 'THE RIVER IS STILL SHUT!',
        deck: 'The Union gunboats and mortars go home. General Pope is left standing on the wrong bank.',
        text: "The Yankees have thrown shells at Island No. 10 for three weeks, and have damaged it, but not so that anybody could tell. It is a sandbar. General Mackall reports that it is as good as new.\n\nThe enemy also dug a canal twelve miles long through a forest to get around us. It is a very fine canal. It has turned out too shallow for his gunboats, and we thank him for improving Missouri.",
      },
    },
    history: {
      headline: 'POPE TAKES AN ARMY',
      deck: 'One gunboat got past the island, and the garrison was lost.',
      text: "General John Pope took New Madrid, Missouri, on March 14, 1862, but Island No. 10 stopped the Union gunboats, and without them his army could not cross the Mississippi River. On the night of April 4, in a storm, Commander Henry Walke ran the gunboat Carondelet past the batteries. The Pittsburg followed two nights later.\n\nOn April 7 the army crossed. General William Mackall's Confederates tried to get away through Tiptonville, found Pope there first, and surrendered early on April 8. The same two days saw the battle of Shiloh, and few people noticed anything else.",
      losses: 'The whole campaign: Union 23 killed, 50 wounded and 5 missing. Confederate about 30 killed and wounded, and between 4,500 and 7,000 captured.',
    },
    pictures: {
      union: { file: 'island-10-union', caption: 'The flotilla and the mortar rafts shell Island No. 10. Print, about 1862.' },
      confederate: { file: 'island-10-confederate', caption: "Steamers that the Confederates sank below the island. Alexander Simplot, Harper's Weekly, May 3, 1862." },
    },
  },
  'shiloh-1862': {
    place: 'Pittsburg Landing, Tennessee',
    wikipedia: wiki('Battle_of_Shiloh'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'GRANT HOLDS AT SHILOH!',
        deck: 'A surprise attack on the Tennessee River is beaten off.',
        text: "The Confederates came out of the woods at breakfast time and fell on General Grant's camps. The fighting was as hard as any on this continent, but Pittsburg Landing is in Union hands and the attackers are going back to Corinth, Mississippi.\n\nThe joy is mixed with horror. The lists of dead are so long that the telegraph cannot keep up with them.",
      },
      confederate: {
        headline: 'GRANT CRUSHED AT SHILOH!',
        deck: 'The surprise attack succeeds, and Tennessee lies open.',
        text: "The gamble has paid off. Confederate troops burst from the woods at breakfast time, overran General Grant's camps and broke his army beside the Tennessee River.\n\nAll over the South people ask if Nashville will be next. In Washington they ask who let Grant camp there without digging a single trench.",
      },
    },
    history: {
      headline: 'GRANT STRIKES BACK',
      deck: 'Nearly beaten on Sunday, Grant won the field on Monday.',
      text: "At dawn on April 6, 1862, the Confederates surprised General Grant's army in its camps, and by evening they had driven it back almost to the Tennessee River. But stubborn stands like the one in the sunken road at the Hornet's Nest cost them hours, and their commander, General Albert Sidney Johnston, was killed leading a charge.\n\nThat night General Don Carlos Buell's Union army came across the river. In the morning Grant attacked, and by afternoon General Beauregard, who had taken Johnston's place, was retreating to Corinth, Mississippi.\n\nMore Americans fell in those two days than in all the country's earlier wars together.",
      losses: 'Killed, wounded and missing: Union about 13,000, Confederate about 10,700.',
    },
    pictures: {
      union: { file: 'shiloh-union', caption: 'Confederate charges fail at the Peach Orchard. Wood engraving, 1862.' },
      confederate: { file: 'shiloh-confederate', caption: "A Union battery is driven back on the real battle's first morning. Wood engraving, 1862." },
    },
  },
  'new-orleans-1862': {
    place: 'Fort Jackson, Louisiana',
    wikipedia: wiki('Battle_of_Forts_Jackson_and_St._Philip'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'PAST THE FORTS!',
        deck: 'Flag Officer Farragut goes by in the dark. New Orleans wakes to find the Navy at the door.',
        text: "On Thursday, before breakfast, Flag Officer Farragut took his fleet up the Mississippi between Fort Jackson and Fort St. Philip, through a chain and past a burning raft. The forts are still there. He did not stop to ask them for anything.\n\nCommander Porter, whose mortars were to have flattened both forts last week, writes that they are very nearly flat. The crew of one gunboat report that salt pork makes excellent steam.",
      },
      confederate: {
        headline: 'THE RIVER IS SHUT!',
        deck: 'The Yankee fleet turned back at the bend. The city is safe.',
        text: "The gunners of Forts Jackson and St. Philip have been shelled for six days and flooded for most of them, and on Thursday morning they were at last given something to shoot at. The enemy's ships are going back down the river, several of them sideways.\n\nThe Navy, the State Navy and the River Defense Fleet each claim the victory. They have agreed to hold three parades.",
      },
    },
    history: {
      headline: 'THE CITY FALLS',
      deck: 'Fourteen ships ran past the forts, and the largest city of the South was lost.',
      text: "Before dawn on April 24, 1862, Flag Officer David Farragut sent seventeen Union ships through a gap in the chain across the Mississippi, and past Fort Jackson and Fort St. Philip. Three turned back, and one, the Varuna, was rammed and sunk. The Confederate ships fought in three groups with no common commander, and nearly all of them were lost.\n\nFarragut reached New Orleans the next day. The Confederate General Mansfield Lovell had taken his soldiers away, and nobody defended it. The garrison of Fort Jackson mutinied a few nights later, and both forts surrendered.",
      losses: 'Union: 229 killed and wounded, and one warship. Confederate: 782 killed and wounded, and all but two ships.',
    },
    pictures: {
      union: { file: 'new-orleans-union', caption: "Farragut's second division passes the forts. After J. O. Davidson, 1887." },
      confederate: { file: 'new-orleans-confederate', caption: 'The Stonewall Jackson rams the Varuna. After J. O. Davidson, 1887.' },
    },
  },
  'plum-point-1862': {
    place: 'Fort Pillow, Tennessee',
    wikipedia: wiki('Battle_of_Plum_Point_Bend'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'REBEL RAMS DRIVEN OFF!',
        deck: 'Eight steamboats attack one ironclad before breakfast. She is still there.',
        text: "The Union ironclad Cincinnati was attacked on Saturday morning, on the Mississippi River above Fort Pillow, by the entire rebel river fleet, which had been told that she was alone. She was, for about twenty minutes. Then the rest of the flotilla came down the river, one at a time and each in a worse temper than the last.\n\nCommander Stembel's ship has several new windows. Captain Charles Davis has been in command of the flotilla since Friday. He says that he expects the rest of the week to be quieter.",
      },
      confederate: {
        headline: 'YANKEE IRONCLAD SUNK!',
        deck: "Captain Montgomery's steamboats do with their bows what forts could not do with their guns.",
        text: "They said that nothing on the river could sink an ironclad. Captain James Montgomery, who has been a steamboat man all his life, has spent years trying not to run into things, and wondered what would happen if he stopped trying. His ram General Bragg went in first.\n\nThe Cincinnati is on the bottom of the Mississippi above Fort Pillow. Her chimneys can be seen from the bank. General Jeff Thompson of Missouri went along to watch, and says that he has never enjoyed a collision so much.",
      },
    },
    history: {
      headline: 'TWO IRONCLADS ON THE BOTTOM',
      deck: 'The Confederate rams surprised the Union gunboats and sank two, and both sides called it a victory.',
      text: "On May 10, 1862, eight Confederate rams came up the Mississippi from Fort Pillow and found the ironclad Cincinnati guarding a mortar boat, with hardly any steam. The General Bragg, the General Price and the General Sumter rammed her in turn. The Mound City came to help, and the General Van Dorn nearly tore off her bow.\n\nBoth ironclads sank in shallow water, and both were raised. It was one of the few battles of whole fleets in the war, and one of the few on the rivers that the Confederacy won. The Philadelphia Inquirer called it a \"Naval Triumph on the Mississippi\", for the other side.\n\nFort Pillow was given up on June 4. Two days later the same boats met again at Memphis.",
      losses: 'Union: about 4 killed and wounded, and two ironclads sunk. Confederate: about 12 killed and wounded.',
    },
    pictures: {
      union: { file: 'plum-point-union', caption: "The first position in the battle. From Rear Admiral Henry Walke's Naval Scenes, 1877." },
      confederate: { file: 'plum-point-confederate', caption: 'The General Bragg in the battle near Fort Pillow. Period drawing.' },
    },
  },
  'winchester-1862': {
    place: 'Winchester, Virginia',
    wikipedia: wiki('First_Battle_of_Winchester'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'THE WAGONS ARE SAVED!',
        deck: 'General Banks leaves Winchester with everything that has wheels.',
        text: "General Banks has carried out the most successful departure of the war. While a few regiments stood behind stone walls at Winchester, Virginia, and argued with the whole of Stonewall Jackson's army, his wagons went out by the Martinsburg Pike.\n\nOur correspondent, who left with them, reports that the ladies of Winchester came to their windows to say goodbye. They said it with pistols. The General has not called it a retreat, and asks that we do not.",
      },
      confederate: {
        headline: 'JACKSON TAKES WINCHESTER BEFORE CHURCH!',
        deck: "General Banks is gone, and has been good enough to leave us his breakfast.",
        text: "Stonewall Jackson drove the invader out of Winchester this morning. General Taylor's Louisianans went up the hill as if on parade, and came down on the other side as if on holiday.\n\nThe town has gone wild. The stores taken are beyond counting, though several regiments have volunteered to count the cheese. General Jackson has asked where his cavalry is. If any reader has seen it, he would be glad of a word.",
      },
    },
    history: {
      headline: 'STONEWALL IN THE VALLEY',
      deck: 'General Banks lost Winchester, and Richmond got a rest.',
      text: "On May 25, 1862, General Stonewall Jackson attacked General Nathaniel Banks's Union army at Winchester, Virginia, with about 16,000 men against 6,500. The Union line held for some hours behind its stone walls. Then General Richard Taylor's Louisiana brigade went around the western end of it and up Bower's Hill, and the line broke. The people of the town fired at the soldiers from their windows as they ran.\n\nThe army was over the Potomac by the next day. Banks reported that of 500 wagons he had lost 55. Lincoln held back the troops who were to join McClellan before Richmond, which was what Jackson had been sent to bring about.",
      losses: 'Killed, wounded and missing: Union 2,019 in three days, Confederate 400.',
    },
    pictures: {
      union: { file: 'winchester-union', caption: 'General Nathaniel P. Banks. His opponents called him their commissary.' },
      confederate: { file: 'winchester-confederate', caption: 'General Richard Taylor of Louisiana, the son of a President.' },
    },
  },
  'seven-pines-1862': {
    place: 'Seven Pines, Virginia',
    wikipedia: wiki('Battle_of_Seven_Pines'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'SUMNER CROSSES THE FLOOD!',
        deck: 'The army is saved at Fair Oaks. A professor saw it all from a balloon.',
        text: "The enemy fell upon General Casey's camps on Saturday, while dinner was being served, and stayed to eat it. He did not get what he came for, the depot at Savage's Station.\n\nThe Grapevine Bridge was afloat when General Sumner came to it. He was told that it could not be crossed, and crossed it. General Thomas Meagher's Irish Brigade was among his men. Professor Lowe reported the whole battle by telegraph from a thousand feet up. General McClellan, who is ill, is studying the report, and may have an answer by Tuesday.",
      },
      confederate: {
        headline: 'TWO CORPS BEATEN!',
        deck: 'The Yankees are driven to the river. The church bells of Richmond are rung on purpose.',
        text: "General Johnston has caught half of McClellan's army on the wrong side of a river, with a swamp behind it, and has broken it. The Yankees left their dinners on the fire, and there is coffee in Richmond for the first time since Christmas.\n\nThe attack began five hours late and by the wrong roads, and we are told that this confused the enemy completely. General Huger, whose division came last, wishes it to be known that he was never told what time it was to start.",
      },
    },
    history: {
      headline: 'SEVEN PINES, OR FAIR OAKS',
      deck: 'Both sides claimed a victory. One of them got a new general.',
      text: "General Joseph Johnston meant to crush the two Union corps south of the flooded Chickahominy River. On May 31 his divisions took the wrong roads, and D. H. Hill's attacked almost alone. It drove the Union troops from their earthworks and from Seven Pines, but General Edwin Sumner got his corps over the last bridge in time to hold Fair Oaks.\n\nOn June 1 General Thomas Meagher's Irish Brigade and others threw back a second attack, and the Confederates went back to Richmond. Johnston had been badly wounded. The army passed to Robert E. Lee, and that mattered more than anything else that happened in those two days.",
      losses: 'Killed, wounded and missing: Union 5,031, Confederate 6,134.',
    },
    pictures: {
      union: { file: 'seven-pines-union', caption: 'General Meagher at Fair Oaks. Currier & Ives, about 1862.' },
      confederate: { file: 'seven-pines-confederate', caption: 'Seven Pines, and a balloon. Currier & Ives, about 1862.' },
    },
  },
  'memphis-1862': {
    place: 'Memphis, Tennessee',
    wikipedia: wiki('First_Battle_of_Memphis'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'MEMPHIS IS OURS!',
        deck: 'The rebel fleet wiped out before breakfast. The citizens had good seats.',
        text: "The Mississippi is open to Vicksburg. At sunrise on Friday the enemy's cottonclads came out in front of the city, and by half past seven there was hardly one of them left.\n\nMuch of this was done by Colonel Charles Ellet, a builder of bridges, whose vessels carry no guns and simply run into people. The Navy wishes it to be known that it was also there.",
      },
      confederate: {
        headline: 'COTTON CONQUERS IRON!',
        deck: 'The River Defense Fleet beats five ironclads and saves Memphis.',
        text: "Captain James Montgomery and his steamboat men have beaten the Yankee fleet in full view of Memphis. Ladies on the bluff waved handkerchiefs. Several of the enemy's boats are now part of the river.\n\nThe captains attribute their success to not having taken orders from anyone. The generals have asked that this not be printed. Persons with coal to sell should apply at the landing, soon.",
      },
    },
    history: {
      headline: 'SEVEN BOATS OUT OF EIGHT',
      deck: 'In less than two hours the Confederacy lost its river fleet.',
      text: "On June 6, 1862, with no coal to escape, eight Confederate cottonclads (steamboats with cotton bales for armor) met five Union ironclads and Colonel Charles Ellet's unarmed rams in front of Memphis. The Queen of the West sank the Colonel Lovell, and was rammed herself. In the confusion two Confederate boats seem to have hit each other. Only the General Earl Van Dorn got away.\n\nThe city surrendered before noon. Neither fleet had one commander: the rams took no orders from the navy, and the cottonclads took none from anyone.",
      losses: 'Union: 1 mortally wounded. Confederate: about 100 killed or wounded and 150 captured.',
    },
    pictures: {
      union: { file: 'memphis-union', caption: 'One of Ellet\'s rams comes to demand the city\'s surrender. Harper\'s Weekly, 1862.' },
      confederate: { file: 'memphis-confederate', caption: 'The fight in front of the city. Lithograph by Middleton, Strobridge and Company.' },
    },
  },
  'gaines-mill-1862': {
    place: 'New Cold Harbor, Virginia',
    wikipedia: wiki("Battle_of_Gaines'_Mill"),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'PORTER STANDS LIKE A WALL!',
        deck: 'One corps holds off the whole rebel army until dark.',
        text: "All day long they came down into Boatswain's Swamp, and at night most of them were still there. General Porter held his hill against General Lee, General Longstreet, two generals called Hill, and Stonewall Jackson, who was late.\n\nGeneral McClellan had sixty thousand men on the other side of the river. He sent his warmest congratulations, and some axes without handles.",
      },
      confederate: {
        headline: 'RICHMOND IS SAVED!',
        deck: 'The Texans go through three Union lines in one charge.',
        text: "This city used to call General Lee \"Granny\", because he was so careful. Nobody will say it again. At sunset he sent the whole army across the swamp at once. Hood's Texans walked down the hill without firing a shot, and then they ran up the other side.\n\nWindows rattled in Richmond until nine o'clock. Crowds stood on the roofs to look at the flashes. General McClellan, whom his friends call the Young Napoleon, is looking for his boats.",
      },
    },
    history: {
      headline: 'THE HILL FALLS AT SUNSET',
      deck: "It was Lee's first victory, and one of his most costly.",
      text: "For six hours Lee's brigades went into the swamp one after another and were shot down. General Jackson lost his way and came late. About seven o'clock everybody attacked together, and the brigades of John Bell Hood and George Pickett broke the Union line.\n\nGeneral McClellan still had many more men than Lee. But he was beaten in his own mind, and retreated to the James River. The war would last almost three more years.",
      losses: 'Killed, wounded and missing: Union about 6,800, Confederate about 8,000.',
    },
    pictures: {
      union: { file: 'gainesmill-union', caption: 'A messenger finds General Porter in the battle. Sketch by Alfred Waud, 1862.' },
      confederate: { file: 'gainesmill-confederate', caption: 'Confederates capture disabled guns. Sketch by Alfred Waud.' },
    },
  },
  'malvern-hill-1862': {
    place: 'Malvern Hill, Virginia',
    wikipedia: wiki('Battle_of_Malvern_Hill'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'THE GUNS OF MALVERN HILL!',
        deck: 'Lee attacks a hundred cannon across an open field. He will not do it twice.',
        text: "The rebels came out of the woods a brigade at a time, all afternoon, and Colonel Hunt's batteries were waiting for each of them. The gunners say that they never had so clear a view, and that they do not want another.\n\nThe army is victorious, and in splendid spirits. It will therefore withdraw. General McClellan, who watched part of the battle from a ship, explains that this is not a retreat. It is a change of base. Our correspondent has now changed his base five times in a week, and has lost his trunk.",
      },
      confederate: {
        headline: "McCLELLAN'S LAST HILL TAKEN!",
        deck: 'The whole army charges at once, more or less, on the signal of a yell.',
        text: "General Lee's men are on Malvern Hill tonight, among more captured cannon than anybody can count. The enemy is between them and the river, and cannot swim.\n\nThe victory was won by the simplest of orders: one brigade was to shout, and all the others were to follow. There was some confusion as to who had shouted, and why. General Magruder arrived by the Quaker Road, after first arriving by the other Quaker Road. General Huger has been found.",
      },
    },
    history: {
      picture: 'confederate',
      headline: 'IT WAS NOT WAR, IT WAS MURDER',
      deck: 'Three waves of attacks failed against the Union guns, and McClellan retreated regardless.',
      text: "General Lee hoped to break the Union line with cannon, but his batteries came up one at a time and were wrecked one at a time. His order told fifteen brigades to charge when they heard one of them yell. Hours later, some reports that the enemy was leaving, and a yell, set them going, a few at a time.\n\nNone reached the guns. General Fitz John Porter wanted to march on Richmond. General McClellan marched to the river, and the Seven Days were over. Lee had saved his capital, and lost some twenty thousand men doing it.",
      losses: 'Killed, wounded and missing: Union about 3,000, Confederate about 5,650.',
    },
    pictures: {
      union: { file: 'malvernhill-union', caption: "Berdan's sharpshooters in the wheat below the hill. Drawing by Allen C. Redwood, 1887." },
      confederate: { file: 'malvernhill-confederate', caption: "The charge, as Harper's Weekly saw it. July 26, 1862." },
    },
  },
  'second-bull-run-1862': {
    place: 'Manassas, Virginia',
    wikipedia: wiki('Second_Battle_of_Bull_Run'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'POPE CATCHES JACKSON!',
        deck: 'The Second Bull Run makes good the first.',
        text: "For three days Stonewall Jackson lay behind the bank of an old railroad and could not be moved. Now he has been. Our men went up that bank with the bayonet, again and again, and at last stayed on top of it.\n\nGeneral Longstreet came to help General Jackson, and found that there was nobody left to help. General Pope was laughed at when he said that he only saw the backs of his enemies. He is seeing them today.",
      },
      confederate: {
        headline: 'LEE CRUSHES POPE!',
        deck: 'Another victory on the old field at Manassas.',
        text: "The Yankees ought to stay away from Bull Run. For two days General Jackson held a railroad bank against their whole army, at the end with stones. Then General Longstreet's twenty-five thousand men rolled over the left end of their line like a wave.\n\nIn June the enemy was in front of Richmond. Tonight he is running for the forts of Washington, and General Pope is looking for somebody to blame.",
      },
    },
    history: {
      headline: "LONGSTREET'S HAMMER",
      deck: 'Pope attacked the wrong enemy, and was struck from the side.',
      text: "General Pope was sure that Stonewall Jackson wanted to escape, and attacked him piece by piece for two days. He did not believe the reports that General Longstreet had come to help. On August 30, Fitz John Porter's attack broke down at the Deep Cut, and then Longstreet's 25,000 men struck the left end of the Union line, where hardly anybody was.\n\nA stand on Chinn Ridge and Henry Hill saved the army, which marched away over the Stone Bridge at night. Pope lost his command, and was sent to Minnesota. Four days later, Lee crossed into Maryland.",
      losses: 'Killed, wounded and missing: Union about 14,000, Confederate about 7,300.',
    },
    pictures: {
      union: { file: 'secondbullrun-union', caption: 'General John Pope. Photograph, about 1862.' },
      confederate: { file: 'secondbullrun-confederate', caption: 'General Stonewall Jackson. Photograph, 1862.' },
    },
  },
  'chantilly-1862': {
    place: 'Chantilly, Virginia',
    wikipedia: wiki('Battle_of_Chantilly'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'JACKSON STOPPED IN THE STORM!',
        deck: 'The road to Washington is open. It has cost the army two of its best generals.',
        text: "Stonewall Jackson came around our army to cut it off, and was met at Ox Hill by a few regiments and a thunderstorm. General Isaac Stevens took the flag of the 79th New York from a wounded man, led the charge with it, and was killed holding it.\n\nGeneral Philip Kearny brought up his division, rode ahead in the rain to see who was there, and did not come back. The army is safe. General Pope says that he has the enemy where he wants him. He did not say where that was.",
      },
      confederate: {
        headline: 'THE PIKE IS CUT!',
        deck: 'General Jackson wakes from a nap, and takes the road to Washington.',
        text: "General Jackson was asleep under a tree when the Yankees attacked him on Ox Hill. They have been made to regret waking him. The Union General Philip Kearny rode into our lines in the rain by mistake, would not surrender, and was killed. General Jackson's men hold the Ox Road tonight, and will hold the pike and everybody on it in the morning.\n\nThe rain spoiled every cartridge on the field. An officer asked to retire because his powder was wet, and was told that the enemy's was no drier. Our correspondent's notes are in the same condition, and he asks the reader to bear with him.",
      },
    },
    history: {
      headline: 'TWO GENERALS DEAD AT OX HILL',
      deck: 'Jackson kept the field. Pope kept the road, and got away.',
      text: "Two days after Second Bull Run, Stonewall Jackson marched around General Pope's army to cut off its retreat. General Isaac Stevens attacked him with one small division, and was killed carrying a flag. A thunderstorm broke, and men fought with bayonets because wet cartridges would not fire. General Philip Kearny came to help, rode into the enemy's line by mistake, and was shot.\n\nThe armies stopped in the dark, close enough to walk into each other's camps. Pope reached Washington and lost his command. Lee sent Kearny's body back, and marched for Maryland.",
      losses: 'Killed, wounded and missing: Union about 1,300, Confederate about 800.',
    },
    pictures: {
      union: { file: 'chantilly-union', caption: 'The death of General Stevens, with the flag. After Alonzo Chappel.' },
      confederate: { file: 'chantilly-confederate', caption: 'The death of General Kearny, in the rain. Drawing by Allen C. Redwood, 1885.' },
    },
  },
  'antietam-1862': {
    place: 'Sharpsburg, Maryland',
    wikipedia: wiki('Battle_of_Antietam'),
    realWinner: 'neither',
    won: {
      union: {
        headline: "LEE'S ARMY BROKEN!",
        deck: 'McClellan wins a crushing victory at Sharpsburg.',
        text: "General McClellan has caught General Lee at Sharpsburg, with his back to the Potomac River, and beaten him. What is left of the Confederate army is making for the fords, and the invasion of Maryland is finished.\n\nPeople in Washington say that this could end the war by Christmas. The President, they say, has an important paper waiting in his desk drawer.",
      },
      confederate: {
        headline: 'LEE STANDS FAST!',
        deck: "McClellan's great attacks fail to break the line at Sharpsburg.",
        text: "General McClellan threw his army at General Lee's all day, through the cornfields, along a sunken farm lane and across the creek. The Confederate army still stands.\n\nNobody here is cheering. Every barn and church for miles around is a hospital, and farmers say that they can walk across their fields without touching the ground.",
      },
    },
    history: {
      headline: 'THE BLOODIEST DAY',
      deck: 'Lee held the town till dark, then went home to Virginia.',
      text: "General McClellan attacked one piece of General Lee's line at a time and kept thousands of men in reserve. Late in the day, when General Burnside's men were almost in Sharpsburg, General A. P. Hill's Confederate division arrived from Harpers Ferry and threw them back.\n\nNeither side really won the field, but Lee's invasion was over. No other single day of the war was as bloody.\n\nFive days later President Lincoln announced that the slaves of the rebelling states would be free from New Year's Day.",
      losses: 'Killed, wounded and missing: Union about 12,400, Confederate about 10,300.',
    },
    pictures: {
      union: { file: 'antietam-union', caption: 'The charge across the Burnside Bridge, sketched by Edwin Forbes, 1862.' },
      confederate: { file: 'antietam-confederate', caption: 'Lincoln visits McClellan at Antietam, two weeks after the battle. Photograph by Alexander Gardner.' },
    },
  },
  'iuka-1862': {
    place: 'Iuka, Mississippi',
    wikipedia: wiki('Battle_of_Iuka'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'PRICE CAUGHT AT IUKA!',
        deck: 'General Rosecrans closes the last road. The stores are recovered, less some cheese.',
        text: "The rebel General Sterling Price went to bed at Iuka, Mississippi, on Thursday with a full larder and an open road behind him. General William Rosecrans has relieved him of both. The rebel wagons were taken on the Fulton Road in the dark, with the mules still attached.\n\nThe 11th Ohio Battery stood until there was hardly anyone left to stand. General Grant was four miles away, and wishes to know why nobody told him. He was told that it was very loud.",
      },
      confederate: {
        headline: 'OFF WITH THE BACON!',
        deck: 'General Price leaves Iuka as he found it, but empty.',
        text: "Two Yankee armies came to Iuka, Mississippi, to catch General Sterling Price. He fought one of them until dark, and was gone by breakfast with all of his wagons. The other one did not notice.\n\nThere is mourning in the army for General Henry Little, who was killed at General Price's side. There are also bacon, coffee, flour and canned lobster, by courtesy of the United States, which our correspondent can recommend.",
      },
    },
    history: {
      headline: 'IUKA, AND NOBODY HEARD',
      deck: 'General Rosecrans kept the field. General Price kept his army. General Grant kept quiet, for a while.',
      text: "On September 19, 1862, General Ulysses S. Grant sent General Edward Ord and General William Rosecrans to crush General Sterling Price's Confederates between them at Iuka, Mississippi. Ord was to attack when he heard Rosecrans's guns. The wind carried the sound away from him, and Rosecrans fought alone until dark. An Ohio battery was taken after 46 of its 54 gunners had been hit.\n\nRosecrans had left the Fulton Road open, and Price went down it before morning with his army and wagons. Two weeks later he and General Earl Van Dorn attacked Rosecrans at Corinth. Grant and Rosecrans never trusted each other again.",
      losses: 'Killed, wounded and missing: Union 782, Confederate 594.',
    },
    pictures: {
      union: { file: 'iuka-union', caption: "General Rosecrans. Photograph by Mathew Brady's studio." },
      confederate: { file: 'iuka-confederate', caption: 'General Price. Photograph, 1860s.' },
    },
  },
  'corinth-1862': {
    place: 'Corinth, Mississippi',
    wikipedia: wiki('Second_Battle_of_Corinth'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'CORINTH IS HELD!',
        deck: 'General Van Dorn breaks his army on Battery Robinett. The eagle is unhurt.',
        text: "General Earl Van Dorn's rebels came for Corinth, Mississippi, on Friday, and took back their own old trenches, which they had been so good as to leave us. On Saturday they came for the town and the forts around it, of which Battery Robinett had the worst of it. The town is still ours.\n\nThe 8th Wisconsin's eagle was in the hottest of it, and screamed throughout. A bullet cut his cord and another took some feathers. He was offered a rabbit, and is said to be satisfied with General Rosecrans.",
      },
      confederate: {
        headline: 'CORINTH IS OURS AGAIN!',
        deck: 'General Price and General Van Dorn storm the Yankee forts. Both railroads are taken.',
        text: "General Earl Van Dorn has taken Corinth, Mississippi. He has done in two days what General Halleck needed a month for in the spring, although it must be said that General Halleck was attacking an army that had already left.\n\nGeneral Sterling Price's Missourians were first over the walls. The road to Tennessee is open, and General Grant will have to find another place to keep his trains. General Lovell's division has also been in the neighborhood.",
      },
    },
    history: {
      headline: 'TWO DAYS AT CORINTH',
      deck: 'General Van Dorn won the first day, and lost the battle.',
      text: "On October 3, 1862, in great heat, General Earl Van Dorn's Confederates attacked General William Rosecrans at Corinth, Mississippi. They broke through a gap in the old trenches and drove him back two miles. Night stopped them close to the forts by the town.\n\nOn October 4 the attack began hours late, because General Louis Hébert was ill. General Sterling Price's men took Battery Powell and lost it again, some of General Dabney Maury's got into the town, and Colonel William Rogers of the 2nd Texas died on the wall of Battery Robinett. By one o'clock it was over. Rosecrans began his pursuit only the next morning, which General Grant never forgave.",
      losses: 'Killed, wounded and missing: Union 2,520, Confederate 4,233.',
    },
    pictures: {
      union: { file: 'corinth-union', caption: 'The defense of Battery Robinett. Frank H. Schell, about 1887.' },
      confederate: { file: 'corinth-confederate', caption: 'The attack on Corinth. Kurz & Allison, 1891.' },
    },
  },
  'perryville-1862': {
    place: 'Perryville, Kentucky',
    wikipedia: wiki('Battle_of_Perryville'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'KENTUCKY STAYS IN THE UNION!',
        deck: "General McCook's corps holds the crossroads against General Bragg's whole army.",
        text: "The Confederate General Braxton Bragg came to Kentucky to bring it home with him. He is going home without it. On Wednesday afternoon, at Perryville, he threw everything he had at General Alexander McCook, who was driven back a mile, and would not be driven any farther.\n\nGeneral Don Carlos Buell, who commands our army, was having dinner at the time, and is said to be astonished. He has been told that he won.",
      },
      confederate: {
        headline: 'BRAGG CRUSHES A WHOLE CORPS!',
        deck: "General Cheatham's Tennesseans storm the Yankee hills at Perryville.",
        text: "At Perryville, Kentucky, General Benjamin Cheatham's men went up the hills, through the corn and over the next ridge. General McCook's Yankee corps is broken, and General Bragg has the field.\n\nGeneral Leonidas Polk, who is also a bishop, took part in some of the language. The rest of the Union army stood two miles away and listened to the birds.",
      },
    },
    history: {
      headline: 'THE BATTLE NOBODY HEARD',
      deck: 'General Bragg won the afternoon, and lost Kentucky.',
      text: "On October 8, 1862, sixteen thousand Confederates under General Braxton Bragg attacked General Alexander McCook's Union corps at Perryville, Kentucky, and drove it back a mile in five hours. Hills and wind swallowed the noise, and General Don Carlos Buell, who commanded the Union army, did not know about it until four o'clock. Most of his 55,000 men never fired a shot.\n\nThat night Bragg found out how many Yankees there were, and marched away, all the way back to Tennessee. Kentucky stayed in the Union for good. Buell followed so slowly that Lincoln replaced him.",
      losses: 'Killed, wounded and missing: Union about 4,300, Confederate about 3,400.',
    },
    pictures: {
      union: { file: 'perryville-union', caption: "Starkweather's brigade at Perryville. Old print." },
      confederate: { file: 'perryville-confederate', caption: 'General Benjamin Cheatham. Wartime photograph.' },
    },
  },
  'prairie-grove-1862': {
    place: 'Prairie Grove, Arkansas',
    wikipedia: wiki('Battle_of_Prairie_Grove'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'HERRON MARCHES, BLUNT ARRIVES!',
        deck: 'Two halves of an army meet on a hill in Arkansas.',
        text: "General Francis Herron's men walked a hundred and ten miles in three days, and won a battle at Prairie Grove, Arkansas, at the end of it. General James Blunt came by the wrong road, and it was the right one. The two generals have congratulated each other, and each has told this newspaper privately that he won it.\n\nMissouri is safe. The men are asleep, and the War Department asks its readers to walk quietly.",
      },
      confederate: {
        headline: 'HINDMAN HOLDS THE HILL!',
        deck: 'The enemy was divided, and has been subtracted.',
        text: "At Prairie Grove, Arkansas, General Thomas Hindman slipped away from one Yankee army in the night, leaving it a fine view of his campfires, and met another in the morning. It had come a long way, and it was sent back again.\n\nThe General says that everything went according to his plan. His officers agree, and are asking to see it.",
      },
    },
    history: {
      headline: 'THE HILL THAT NOBODY WON',
      deck: 'Two armies attacked all day, and both held their ground.',
      text: "On December 7, 1862, in northwest Arkansas, General Thomas Hindman's Confederates marched around General James Blunt's half of a Union army to destroy General Francis Herron's, which was hurrying to help from Missouri. Hindman got between them, lost his nerve, and waited on a ridge. Herron, with 3,500 men still on their feet, attacked it twice and was thrown back twice. Each time the Confederates came down after him, and his guns threw them back.\n\nIn the afternoon Blunt heard the firing and came across the fields. At dark nobody had moved. Hindman had no more ammunition, and went away in the night. Northwest Arkansas stayed with the Union, and his conscripts went home by the hundred.",
      losses: 'Killed, wounded and missing: Union 1,251, Confederate 1,317.',
    },
    pictures: {
      union: { file: 'prairiegrove-union', caption: 'The 19th Iowa and the 20th Wisconsin at Prairie Grove. Print of 1866.' },
      confederate: { file: 'prairiegrove-confederate', caption: 'The two armies at Prairie Grove. Plan from the History of Iowa, 1903.' },
    },
  },
  'fredericksburg-1862': {
    place: 'Fredericksburg, Virginia',
    wikipedia: wiki('Battle_of_Fredericksburg'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: "LEE'S HILLS ARE TAKEN!",
        deck: 'Burnside breaks through at Fredericksburg.',
        text: "Few of the men who looked up at those hills this morning expected to stand on them tonight. General Burnside sent brigade after brigade over open fields, against the hills behind the town of Fredericksburg, under more guns than anybody could count, and one of them at last got to the top.\n\nGeneral Lee's line is cut in two, and his army is on the road to Richmond. The president, who has had little good news this year, read the telegram three times.",
      },
      confederate: {
        headline: 'BURNSIDE THROWN BACK!',
        deck: 'Attack after attack fails below Marye\'s Heights.',
        text: "From noon until dark the Union soldiers came out of the town of Fredericksburg, in perfect lines, with their flags flying, and were shot down in front of the stone wall below Marye's Heights. The wall is held by General James Longstreet's corps. Our own men cheered the enemy's courage.\n\nIn the south, at Prospect Hill, the enemy looked for a gap in General Jackson's line, and did not get through. The Union army is back where it started, and the river is cold and wide.",
      },
    },
    history: {
      picture: 'union',
      headline: 'BUTCHERY AT THE STONE WALL',
      deck: 'It was one of the most one-sided battles of the war.',
      text: "General Meade's Union division broke into General Jackson's line in the south, at Prospect Hill, but nobody was sent to help it, and it was driven out again. In the north, seven divisions attacked the stone wall at Marye's Heights, one brigade after the other. No Union soldier reached it.\n\nThousands of wounded lay on the field through a freezing night. General Burnside took his army back over the Rappahannock River two days later, and lost his command in January. \"If there is a worse place than hell, I am in it,\" said President Lincoln.",
      losses: 'Killed, wounded and missing: Union about 12,700, Confederate about 5,400.',
    },
    pictures: {
      union: { file: 'fredericksburg-union', caption: "The charge of Humphreys's division. Drawn by Alfred Waud, 1862." },
      confederate: { file: 'fredericksburg-confederate', caption: 'General James Longstreet. Photograph, 1862.' },
    },
  },
  'galveston-1863': {
    place: 'Galveston, Texas',
    wikipedia: wiki('Battle_of_Galveston'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'GALVESTON HELD!',
        deck: 'Rebels with ladders beaten off a wharf at dawn.',
        text: "The rebel General John Magruder brought his army over the railroad bridge in the night and fell on Galveston, Texas, at four in the morning, with guns in the streets and two steamboats armored in cotton bales. The gunboats answered, and the three companies of the 42nd Massachusetts held their wharf.\n\nThe rebels' scaling ladders, we are told, were too short. Cotton, it turns out, is a poor sort of armor when there is a gunboat on the other side of it.",
      },
      confederate: {
        headline: 'GALVESTON IS OURS!',
        deck: 'A Yankee gunboat taken by Texans on a cotton steamer.',
        text: "Happy New Year! General John Magruder has given Texas her port back. His guns opened on the Yankee fleet at four in the morning, and Captain Leon Smith's steamboats, armored with cotton bales, came down the bay and boarded the gunboat Harriet Lane. The Yankee commodore blew up his own flagship rather than give her up.\n\nThe blockade is broken. Captain Smith, who was never commissioned by anybody, is the toast of Houston.",
      },
    },
    history: {
      headline: 'CAPTURED BY COTTON',
      deck: 'The Confederates retook Galveston, and a gunboat with it.',
      text: "On New Year's Day 1863, General John Magruder attacked the Union gunboats and soldiers at Galveston, Texas. The assault on Kuhn's Wharf failed, but in the harbor the steamboat Bayou City rammed and boarded the Harriet Lane. Her captain was killed, and a Confederate major found his own son dying on her deck. The gunboat Westfield was blown up, and her commander with her when the charge went off too soon.\n\nThe 42nd Massachusetts surrendered and the rest of the squadron sailed away. Galveston stayed Confederate until the end of the war.",
      losses: 'Union: about 420 captured, one gunboat taken and one blown up. Confederate: 26 killed and 117 wounded.',
    },
    pictures: {
      union: { file: 'galveston-union', caption: "The gunboat Harriet Lane, which the rebels did not get. Clary Ray, about 1898." },
      confederate: { file: 'galveston-confederate', caption: "The Bayou City takes the Harriet Lane. Wood engraving, 1866." },
    },
  },
  'stones-river-1862': {
    place: 'Murfreesboro, Tennessee',
    wikipedia: wiki('Battle_of_Stones_River'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'OLD ROSY HOLDS FAST!',
        deck: "General Bragg surprises our army at breakfast, and is sorry by supper.",
        text: "General William Rosecrans, whom his men call Old Rosy, has held his ground at Murfreesboro, Tennessee. On Wednesday morning General McCook's men lost their coffee, their camp and a good many cannon. By noon our army stood with its back to the only road home. There it stayed.\n\nColonel Hazen did not leave his little wood all day. General Thomas was asked to cover the retreat, said that there would not be one, and went back to sleep. We wish all of our readers a happy New Year.",
      },
      confederate: {
        headline: 'A HAPPY NEW YEAR FROM BRAGG!',
        deck: "General Hardee's attack at dawn breaks General Rosecrans's army.",
        text: "At Murfreesboro, Tennessee, ten thousand of General William Hardee's men walked out of the mist on Wednesday, so quietly that the enemy was still frying his bacon. They ate it for him. Then they folded up his whole line like a pocketknife. General John C. Breckinridge, who was Vice President of the United States two years ago, brought his men over the river to finish it.\n\nGeneral Rosecrans had planned to attack after breakfast. General Bragg has asked us to print that he thought of it first.",
      },
    },
    history: {
      headline: 'THIS ARMY DOES NOT RETREAT',
      deck: 'General Bragg won the first day, and lost the battle.',
      text: "At dawn on the last day of 1862, near Murfreesboro in Tennessee, General Braxton Bragg's Confederates crushed one end of General William Rosecrans's Union army and drove it back three miles. General Philip Sheridan's stand in the cedar woods won the time to build a new line along the road to Nashville. It held.\n\nTwo days later General John C. Breckinridge attacked a hill by the river, and 58 massed guns broke his division in less than an hour. Bragg retreated. Almost one man in three on the field had been lost.",
      losses: 'Killed, wounded and missing: Union about 13,900, Confederate about 11,700.',
    },
    pictures: {
      union: { file: 'stonesriver-union', caption: "Beatty's brigade at Stones River. Old print." },
      confederate: { file: 'stonesriver-confederate', caption: 'General John C. Breckinridge. Photograph.' },
    },
  },
  'chancellorsville-1863': {
    place: 'Chancellorsville, Virginia',
    wikipedia: wiki('Battle_of_Chancellorsville'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'HOOKER BEATS LEE!',
        deck: "Jackson's surprise march comes to nothing in the Wilderness.",
        text: "General Hooker said that he would beat Lee, and this time a Union general has kept his word. Stonewall Jackson's men came howling out of the woods against the right end of the Union line, but the army held together, and still has the crossroads of Chancellorsville, in Virginia.\n\nIn the North, where bad news has come down every road from Virginia, people read this report twice before they believe it.",
      },
      confederate: {
        headline: "LEE'S BOLDEST VICTORY!",
        deck: 'Outnumbered two to one, he splits his army and wins.',
        text: 'With half as many men as the Union general Hooker, General Lee divided his army and sent Stonewall Jackson around through the woods. The blow fell on the end of the Union line at suppertime.\n\nNow the crossroads of Chancellorsville is lost to the Union, and its army has been beaten once more on the road to Richmond. "What will the country say?" the President is heard to ask.',
      },
    },
    history: {
      headline: 'HOOKER GOES HOME',
      deck: 'Lee won against the odds, but lost Stonewall Jackson.',
      text: "On May 2 General Jackson marched around the Union army and attacked it from the side, and wrecked its Eleventh Corps. That night, riding in front of his lines in the dark, he was shot by his own men. He died eight days later.\n\nOn May 3 the Confederates took Chancellorsville. A shell had stunned General Hooker, and he would not let the rest of his army fight. By May 6 it was all back across the Rappahannock River.\n\nLee soon marched north, toward Pennsylvania.",
      losses: 'Killed, wounded and missing: Union about 17,000, Confederate about 13,000.',
    },
    pictures: {
      union: { file: 'chancellorsville-union', caption: "Union troops form a line after Jackson's attack. Sketch by Alfred Waud, 1863." },
      confederate: { file: 'chancellorsville-confederate', caption: 'Stonewall Jackson, photographed a week before the battle.' },
    },
  },
  'vicksburg-1863': {
    place: 'Vicksburg, Mississippi',
    wikipedia: wiki('Siege_of_Vicksburg'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'VICKSBURG IS TAKEN!',
        deck: "General Grant's men go over the wall. The Mississippi is open.",
        text: "Vicksburg, Mississippi, the Gibraltar of the West, has fallen, in one day and with ladders. General Grant's whole army went forward at ten o'clock, by one watch, and before night there were blue coats in the streets.\n\nGeneral John McClernand has kindly sent this newspaper his own account of the victory, which arrived a little before the victory did. General Grant sent four lines, and asked for more ladders, longer.",
      },
      confederate: {
        headline: 'VICKSBURG STANDS!',
        deck: 'General Grant attacks along three miles, and goes home with his ladders.',
        text: "General Grant's Yankees came down every road to Vicksburg with ladders and planks, and by evening the ditches were full of ladders. General Martin Luther Smith built our forts, and is said to have watched with the interest of a man whose roof is being tested by hail.\n\nWherever the line was in danger, Colonel Thomas Waul's Texans were sent to it. The town asks its friends outside to send General Johnston, or failing him, bacon.",
      },
    },
    history: {
      picture: 'union',
      headline: 'GRANT IS THROWN BACK',
      deck: 'A great assault failed, and the siege of Vicksburg began.',
      text: "On May 22, 1863, after a night of shelling, General Ulysses S. Grant's three Union corps attacked the forts of Vicksburg, Mississippi, at the same hour. General William T. Sherman was stopped at the Stockade Redan, and General James McPherson on the Jackson Road, where the ladders were too short. A few men of the 22nd Iowa got into the Railroad Redoubt.\n\nGeneral John McClernand reported that he held two forts, and Grant sent everybody in again. It only added to the losses. He never forgave McClernand, and sent him home in June.\n\nThen the army began to dig. The town and its garrison held out until July 4.",
      losses: 'Killed, wounded and missing on May 22: Union 3,199, Confederate under 500.',
    },
    pictures: {
      union: { file: 'vicksburg-union', caption: 'An assault on the works of Vicksburg. By Thure de Thulstrup, 1888.' },
      confederate: { file: 'vicksburg-confederate', caption: 'A Confederate gun above the river at Vicksburg. Drawing by George W. Peters, 1897.' },
    },
  },
  'port-hudson-1863': {
    place: 'Port Hudson, Louisiana',
    wikipedia: wiki('Siege_of_Port_Hudson'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'PORT HUDSON IS OURS!',
        deck: 'General Banks goes over the walls. The Louisiana Native Guards are in the front rank.',
        text: "General Nathaniel Banks has taken Port Hudson, Louisiana, in a day. He would like it known that General Grant, up at Vicksburg, has not yet taken anything of the kind, and that he is the senior of the two.\n\nThe Native Guards, the black regiments of Louisiana, attacked over the worst ground of all, and did not turn back. Several gentlemen who had said that they would not fight are now saying that they never said so.",
      },
      confederate: {
        headline: 'THE WORKS HOLD!',
        deck: 'General Banks attacks at breakfast, at noon and after lunch, and is sent away each time.',
        text: "At Port Hudson, Louisiana, General Franklin Gardner has beaten thirty thousand men with seven thousand, by the simple method of fighting them one after another. The enemy was kind enough to make an appointment for each attack.\n\nColonel William Miles's men had three rifles each, and his cannon were loaded with the Clinton railroad. Anyone hoping to travel to Clinton is advised to walk.",
      },
    },
    history: {
      headline: 'BANKS IS THROWN BACK',
      deck: 'There was a day of separate attacks on Port Hudson, and not one got over the walls.',
      text: "On May 27, 1863, General Nathaniel Banks's Union army attacked Port Hudson, on the Mississippi in Louisiana. Two divisions attacked in the north at dawn, the black soldiers of the Louisiana Native Guards at ten, and two more divisions in the east only in the afternoon. The garrison met them one at a time. Captain Andre Cailloux, one of the first black officers in the army, was killed leading his men.\n\nA second assault failed on June 14. The garrison held out for 48 days, and gave up on July 9, when it learned that Vicksburg had fallen. The whole Mississippi was then in Union hands.",
      losses: 'Killed, wounded and missing on May 27: Union 1,995, Confederate about 235.',
    },
    pictures: {
      union: { file: 'port-hudson-union', caption: 'Soldiers of the Louisiana Native Guards at Port Hudson. Wartime photograph.' },
      confederate: { file: 'port-hudson-confederate', caption: 'A gun of the river batteries at Port Hudson. Photograph, 1863.' },
    },
  },
  'champion-hill-1863': {
    place: 'near Edwards, Mississippi',
    wikipedia: wiki('Battle_of_Champion_Hill'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'GRANT AT THE GATES!',
        deck: 'General Pemberton is beaten at Champion Hill. Vicksburg is next.',
        text: "For three weeks nobody in Washington knew where General Grant was. Now we know. He has been winning battles in Mississippi, behind the rebel fortress of Vicksburg. Today he beat General Pemberton's army at the great hill on the farm of the Champion family.\n\nThe divisions of General Alvin Hovey and General John Logan did most of the work. General John McClernand reports that he would have done it too, if he had been asked more clearly.",
      },
      confederate: {
        headline: 'GRANT IS STOPPED!',
        deck: 'The road to Vicksburg is closed.',
        text: "General Grant has marched a long way from his boats, with no bread and no wagons, and today he has found out why other generals do not do this. General John Pemberton's men have stopped him at Champion Hill and kept the bridge behind them.\n\nGeneral John Bowen's Missourians were in the thick of it. The Mississippi is still ours, and he has a long walk back to it.",
      },
    },
    history: {
      headline: 'THE HILL OF DEATH',
      deck: 'General Grant won the battle that decided Vicksburg.',
      text: "On May 16, 1863, General Ulysses S. Grant's men met General John Pemberton's Confederates east of Vicksburg, Mississippi, and took Champion Hill at about one o'clock. General John Bowen's division took it back, and nearly reached Grant himself, but nobody came to help. General William Loring's division, two miles away, stayed where it was until too late. Fresh Union troops won the hill for good.\n\nPemberton fell back on Vicksburg without Loring, who marched away to the south. The town surrendered after a siege of 47 days, on July 4, 1863, the day after Gettysburg.",
      losses: 'Killed, wounded and missing: Union about 2,450, Confederate about 3,850.',
    },
    pictures: {
      union: { file: 'championhill-union', caption: "The battle of Champion Hill. Theodore Davis, Harper's Weekly, June 1863." },
      confederate: { file: 'championhill-confederate', caption: 'General John C. Pemberton. Wartime photograph.' },
    },
  },
  'brandy-station-1863': {
    place: 'Culpeper County, Virginia',
    wikipedia: wiki('Battle_of_Brandy_Station'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'STUART ROUTED!',
        deck: 'Pleasonton\'s horsemen take Fleetwood Hill and scatter the rebel cavalry.',
        text: "For two years the Confederate cavalry has ridden where it pleased. Today, at Brandy Station on the Rappahannock, it was caught in its camps at dawn and driven from the field.\n\nOfficers who saw it say there has never been such a cavalry fight on this continent. It was General Pleasonton's cavalry that did it, with General Jeb Stuart's running before it. General Lee will have to march north, if he marches at all, without his eyes and ears.",
      },
      confederate: {
        headline: 'THE YANKEES DRIVEN BACK',
        deck: 'Stuart holds Fleetwood Hill after a day of charges.',
        text: "The enemy's whole cavalry crossed the Rappahannock at dawn and fell upon General Stuart's camps. After a day of desperate fighting around Brandy Station, it has been driven back over the river.\n\nStill, it was a near thing. Some ask why our cavalry, fresh from parading for the ladies, was caught asleep.",
      },
    },
    history: {
      picture: 'union',
      headline: 'THE GREAT CAVALRY BATTLE',
      deck: 'Stuart held the field, but the Union cavalry had come of age.',
      text: "General Buford's Union horsemen crossed the Rappahannock at Beverly's Ford in the fog, at half past four. General Gregg's crossed at Kelly's Ford two hours late, and found their way around to Fleetwood Hill, behind General Stuart, about 11 o'clock. A single howitzer, a short cannon, held them off until help came, and the hill changed hands again and again.\n\nNear sunset General Pleasonton took his men back over the river. Stuart had kept the field, but as one of his own officers wrote, the battle made the Federal cavalry.\n\nA week later Lee's army marched north, toward Pennsylvania.",
      losses: 'Killed, wounded and missing: Union about 900, Confederate about 520.',
    },
    pictures: {
      union: { file: 'brandystation-union', caption: 'Cavalry charge near Brandy Station. Drawing by Edwin Forbes.' },
      confederate: { file: 'brandystation-confederate', caption: 'General J. E. B. Stuart. Wartime photograph.' },
    },
  },
  'gettysburg-1863': {
    place: 'Gettysburg, Pennsylvania',
    wikipedia: wiki('Battle_of_Gettysburg'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'LEE BEATEN AT GETTYSBURG!',
        deck: 'Meade wins the greatest battle of the war.',
        text: "The invasion of the North is over. General Meade, in command for only a few days, has met General Lee's army among the hills of a small Pennsylvania town and beaten it.\n\nBells are ringing from Boston to St. Louis. At Gettysburg itself there is not a house without wounded men in it, and the townspeople have run out of bandages.",
      },
      confederate: {
        headline: 'LEE WINS AT GETTYSBURG!',
        deck: 'The Union army gives way, and the North is in alarm.',
        text: "General Lee has won the battle that he came North to find. The Union army has been beaten at Gettysburg, and General Meade is trying to get between the Confederates and Washington.\n\nIn Philadelphia shopkeepers are digging trenches. In Baltimore the streets are barricaded. And in London and Paris there will be new talk of recognizing the South.",
      },
    },
    history: {
      headline: 'THE HILLS HELD',
      deck: "Pickett's Charge failed, and Lee retreated to Virginia.",
      text: "The Confederates won the first day and drove the Union army through the town. But it rallied on Cemetery Hill, and on July 2 it held both ends of its line, at Little Round Top and Culp's Hill.\n\nOn July 3 some 12,500 Confederates crossed a mile of open fields against the center, on Cemetery Ridge. It is called Pickett's Charge, after one of their generals. Only a few reached the wall, and about half were lost.\n\nGeneral Lee went home in the rain. The same week, the city of Vicksburg in the West surrendered to General Grant.",
      losses: 'Killed, wounded and missing: Union about 23,000, Confederate 23,000 to 28,000.',
    },
    pictures: {
      union: { file: 'gettysburg-union', caption: 'The crowd at Gettysburg in November 1863, when Lincoln gave his famous address.' },
      confederate: { file: 'gettysburg-confederate', caption: "Newspaper artist Alfred Waud draws the battlefield, July 1863. Photograph by Timothy O'Sullivan." },
    },
  },
  'williamsport-1863': {
    place: 'Williamsport, Maryland',
    wikipedia: wiki('Retreat_from_Gettysburg'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'LEE CAUGHT AT THE RIVER!',
        deck: 'Meade attacks, and the Potomac does the rest.',
        text: "General Meade has gone up the ridge at Williamsport, through the trenches and down the other side, and most of General Lee's army was there. It had nowhere else to be. The Potomac River behind it is as high as a house.\n\nThe President is said to have read the telegram standing on a chair, to be nearer to the map. He does not need a chair.",
      },
      confederate: {
        headline: 'OVER THE POTOMAC!',
        deck: 'The army is home, on a bridge made of warehouses.',
        text: "General Lee has brought his army back to Virginia over a river in flood, with the whole of the enemy looking on. The bridge was built out of what could be found in Williamsport. The merchants of that town are advised not to look for their warehouses.\n\nMajor Harman, who built it, was asked by this newspaper for a few words. We have the few words, and cannot print them.",
      },
    },
    history: {
      headline: 'THE EMPTY TRENCHES',
      deck: 'Lee slipped over the Potomac in the night.',
      text: "Rain had flooded the ford over the Potomac at Williamsport, and Union cavalry had wrecked the bridge. General Lee dug in with the river behind him, and his engineers built a new bridge at Falling Waters.\n\nGeneral Meade wanted to attack on July 13. Most of his generals did not, and he waited a day. That night Lee crossed. On the 14th only the rear guard was left, and General Pettigrew was mortally wounded there.\n\n\"We had only to stretch forth our hands and they were ours,\" said President Lincoln.",
      losses: 'Between 500 and 2,000 Confederates were captured on the last morning. The two sides never agreed.',
    },
    pictures: {
      union: { file: 'williamsport-union', caption: "Meade's army crosses Antietam Creek after Lee, July 12, 1863. From a sketch by Edwin Forbes." },
      confederate: { file: 'williamsport-confederate', caption: 'The Potomac near Williamsport, on the morning that Lee crossed. Drawn there by Edwin Forbes.' },
    },
  },
  'fort-wagner-1863': {
    place: 'Morris Island, South Carolina',
    wikipedia: wiki('Second_Battle_of_Fort_Wagner'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'FORT WAGNER IS TAKEN!',
        deck: 'The Fifty-fourth Massachusetts was first on the wall.',
        text: "Fort Wagner, the sand fort near Charleston that nine thousand shells could not move, was taken last night by men with bayonets. They came up a beach no wider than a street, in the dark, with the sea on one side and a swamp on the other.\n\nIn front was the Fifty-fourth Massachusetts, a regiment of Black soldiers, led by Colonel Robert Gould Shaw. This newspaper has printed several letters from gentlemen who doubted that such men would fight. The gentlemen are invited to go and look at the wall.",
      },
      confederate: {
        headline: 'WAGNER HOLDS!',
        deck: 'Nine thousand shells, five thousand Yankees, one fort.',
        text: "The enemy fired at Battery Wagner, the fort that guards Charleston, from sunrise to sunset yesterday, by land and sea, and moved a large quantity of sand from one place to another. General William Taliaferro's garrison sat underneath it. Then the enemy came up the beach, and the garrison came out.\n\nThe attack was made with the greatest courage, and it failed. Charleston is safe tonight. We are told that the Yankees will now try digging.",
      },
    },
    history: {
      picture: 'union',
      headline: 'THE FORT HOLDS, AND NOBODY ASKS AGAIN IF THEY WILL FIGHT',
      deck: 'Colonel Shaw and a third of the Union attackers were lost at Battery Wagner.',
      text: "At dusk on July 18, 1863, the 54th Massachusetts led two Union brigades up the beach at Battery Wagner, near Charleston, South Carolina. The men got onto the wall and fought there hand to hand. Colonel Robert Gould Shaw was killed on top of it, and Sergeant William Carney, shot four times, brought the flag back.\n\nOther regiments held one corner of the fort for more than an hour, but no help came. General George Strong and Colonel Haldimand Putnam were among the dead. The fort was given up in September, after sixty days of shelling. What the 54th had done went round the whole North, and by the end of the war about 180,000 Black men had joined the army.",
      losses: 'Killed, wounded and missing: Union about 1,515, Confederate 174.',
    },
    pictures: {
      union: { file: 'fort-wagner-union', caption: 'The 54th Massachusetts on the wall, with Colonel Shaw beside the flag. Print by Kurz & Allison, 1890.' },
      confederate: { file: 'fort-wagner-confederate', caption: 'A 300-pounder that the Union fired at Battery Wagner, until the end blew off. They sawed it straight and went on.' },
    },
  },
  'chickamauga-1863': {
    place: 'Chickamauga Creek, Georgia',
    wikipedia: wiki('Battle_of_Chickamauga'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'BRAGG STOPPED IN GEORGIA!',
        deck: 'The Union army wins in the woods along Chickamauga Creek.',
        text: "General Bragg turned on his pursuers in the Georgia woods, with General Longstreet's men fresh off the trains from Virginia. It was not enough. General William Rosecrans's Union army has won the battle, and Chattanooga is safe behind it.\n\nSoldiers say that the trees were so thick that regiments fought for an hour without once seeing the enemy. The road to Atlanta looks shorter today.",
      },
      confederate: {
        headline: 'ROSECRANS OVERTHROWN!',
        deck: 'General Bragg and General Longstreet win the greatest battle in the West.',
        text: "After a summer of retreats, the Confederate army in the West has turned around and won. The Union army has been beaten in the woods along Chickamauga Creek, and the roads to Chattanooga are full of its wagons.\n\nThe whole South is rejoicing. The only question in camp tonight is why General Bragg is not already on the road after them.",
      },
    },
    history: {
      picture: 'union',
      headline: 'THE ROCK OF CHICKAMAUGA',
      deck: 'General Thomas saved the Union army, but the battle was lost.',
      text: "On September 19 and 20, 1863, General Braxton Bragg's Confederates fought General William Rosecrans's Union army beside Chickamauga Creek, in Georgia. On the second day a mistaken order pulled a Union division out of the line, just as General James Longstreet attacked at that very spot. A third of the army fled, and Rosecrans with it.\n\nGeneral George Thomas gathered what was left on Snodgrass Hill and held it all afternoon. He slipped away at dusk.\n\nBragg did not follow. He shut the beaten army up in Chattanooga instead, and tried to starve it out.",
      losses: 'Killed, wounded and missing: Union about 16,000, Confederate about 18,500.',
    },
    pictures: {
      union: { file: 'chickamauga-union', caption: 'General George H. Thomas, the Rock of Chickamauga.' },
      confederate: { file: 'chickamauga-confederate', caption: 'Confederate troops advance through the woods. Drawn by Alfred Waud, 1863.' },
    },
  },
  'chattanooga-1863': {
    place: 'Chattanooga, Tennessee',
    wikipedia: wiki('Chattanooga_campaign'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'GRANT BREAKS THE SIEGE!',
        deck: 'General Bragg is beaten on the hills above Chattanooga.',
        text: "Two months ago the army in Chattanooga was starving. Today it is the Confederates who are gone. General Ulysses S. Grant has beaten General Braxton Bragg on his own hills and opened the gateway to Georgia.\n\nThe soldiers who were chased off the field at Chickamauga feel that they have settled the score. They are already asking how far it is to Atlanta.",
      },
      confederate: {
        headline: 'BRAGG HOLDS THE HEIGHTS!',
        deck: "General Grant's attack on Missionary Ridge is thrown back.",
        text: 'General Grant has met his first great defeat. Union troops attacked the hills around Chattanooga with everything they had, and the Confederates are still looking down on them.\n\nFor the hungry men and horses in the town it will be a long winter. For General Bragg, whose own officers wanted him gone, it is the sweetest of victories.',
      },
    },
    history: {
      picture: 'confederate',
      headline: 'UP MISSIONARY RIDGE!',
      deck: "Without orders, General Thomas's men stormed the hill and won the battle.",
      text: "On November 24, 1863, General Joseph Hooker's Union men took Lookout Mountain, above Chattanooga in Tennessee, in the fog. Next day General William T. Sherman attacked the north end of Missionary Ridge, and got nowhere against General Patrick Cleburne.\n\nThen General George Thomas's men were told to take the trenches at the foot of the ridge. They were under fire there, so they kept going, straight up. General Braxton Bragg's line broke in about an hour.\n\nBragg resigned, and in spring the Union army set out for Atlanta.",
      losses: 'Killed, wounded and missing: Union about 5,800, Confederate about 6,700.',
    },
    pictures: {
      union: { file: 'chattanooga-union', caption: 'Confederate guns captured in the real battle. Photograph, about 1863-1865.' },
      confederate: { file: 'chattanooga-confederate', caption: 'Missionary Ridge, seen from Orchard Knob. Wartime photograph.' },
    },
  },
  'fort-sanders-1863': {
    place: 'Knoxville, Tennessee',
    wikipedia: wiki('Battle_of_Fort_Sanders'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'LONGSTREET STOPPED BY A DITCH!',
        deck: 'Fort Sanders holds, and Knoxville is saved.',
        text: "The rebel General James Longstreet sent the best infantry in the South against Fort Sanders, at Knoxville in Tennessee, at dawn today. It met first with some telegraph wire, and then with a ditch, which he had been told about.\n\nThe garrison is much praised, and in particular a lieutenant of artillery who threw his shells by hand. Another gunner used an ax. General Ambrose Burnside has offered the enemy a truce to collect his wounded, and is said to be in excellent spirits for a man who was at Fredericksburg.",
      },
      confederate: {
        headline: 'KNOXVILLE IS OURS!',
        deck: 'Georgians and Mississippians climb an icy wall on one another\'s shoulders.',
        text: "Fort Sanders, at Knoxville in Tennessee, which the Yankees thought could not be taken, was taken today before breakfast. The men had no ladders. They stood on each other instead, and planted three flags on the wall, and then a great many more.\n\nThe Yankee General Ambrose Burnside is understood to be leaving Knoxville. General James Longstreet has asked us to say that the question of the ladders is closed.",
      },
    },
    history: {
      headline: 'TWENTY MINUTES IN A FROZEN DITCH',
      deck: 'General Longstreet lost 813 men at Fort Sanders. The garrison lost 13.',
      text: "At dawn on November 29, 1863, about 3,000 Confederates rushed Fort Sanders, at Knoxville in Tennessee, which General Ambrose Burnside held for the Union. Telegraph wire tripped them, and then they were at the bottom of a deep ditch with an icy wall in front of them, and nobody had brought ladders. Three flags reached the top. The men who carried them did not stay there.\n\nThe same morning General James Longstreet, who had sent them, learned that General Braxton Bragg had been beaten at Chattanooga. He left Knoxville five days later. East Tennessee, where most people had been for the Union all along, stayed in Union hands for the rest of the war.",
      losses: 'Killed, wounded and missing: Confederate 813, Union 13 in the fort.',
    },
    pictures: {
      union: { file: 'fort-sanders-union', caption: "The fight over the ditch. One of the gunners really did use an ax. Theodore Davis, Harper's Weekly, 1864." },
      confederate: { file: 'fort-sanders-confederate', caption: 'The attack on Fort Sanders. The artist has been kind to everybody about the weather. Print by Kurz & Allison, 1891.' },
    },
  },
  'olustee-1864': {
    place: 'Olustee, Florida',
    wikipedia: wiki('Battle_of_Olustee'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'FLORIDA IS OPEN!',
        deck: 'General Seymour beats the rebels at Ocean Pond. General Gillmore will be told.',
        text: "At Olustee, in Florida, the rebels came out of their trenches to fight General Truman Seymour in the woods, and have not been able to get back into them. Colonel James Montgomery's brigade went in last, at a run, and decided it.\n\nThe 54th Massachusetts, a regiment of Black soldiers, gave three cheers for its state and for seven dollars a month. This newspaper has done the arithmetic, and thinks that Congress owes these men six dollars each, for every month, and an apology.",
      },
      confederate: {
        headline: 'THRASHED IN THE PINES!',
        deck: 'The Yankees leave Olustee faster than they came, as a lady had told them they would.',
        text: "General Joseph Finegan and General Alfred Colquitt have beaten the Yankee army at Ocean Pond, near Olustee in Florida, and taken five or six of its guns. A newspaper in Georgia says that the enemy walked \"forty miles over the most barren land of the South, frightening the salamanders and the gophers, and getting a terrible thrashing.\"\n\nGeneral Finegan's trenches at Olustee were not used. They are in very good condition, and General Finegan will show them to anybody.",
      },
    },
    history: {
      headline: 'BEATEN AT OCEAN POND',
      deck: 'General Seymour lost a third of his army. Two regiments of Black soldiers saved the rest.',
      text: "General Truman Seymour marched his Union army into Florida without telling his commander, and met General Alfred Colquitt's Confederate veterans in open pine woods near Olustee on February 20, 1864. He sent his brigades in one at a time, and they were beaten one at a time.\n\nThe 54th Massachusetts and the 35th Colored Troops held on until dark while the others got away. Wounded Black soldiers left on the field were murdered. It was the largest battle in Florida, and one of the bloodiest of the war for its size. Florida kept sending beef, and Jacksonville stayed in Union hands.",
      losses: 'Killed, wounded and missing: Union 1,861, Confederate 946.',
    },
    pictures: {
      union: { file: 'olustee-union', caption: 'The Battle of Olustee, with a few extra palm trees. Print by Kurz and Allison, 1894.' },
      confederate: { file: 'olustee-confederate', caption: 'Survivors of the battle at Olustee in 1912, when the monument was finished.' },
    },
  },
  'wilderness-1864': {
    place: 'Spotsylvania County, Virginia',
    wikipedia: wiki('Battle_of_the_Wilderness'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'GRANT BEATS LEE IN THE WOODS!',
        deck: 'For once, the army is not turning back.',
        text: "General Grant met General Lee for the first time, in a forest where a man could not see the man he was shooting at. When it was over, it was the Confederate army that had to give way.\n\nSoldiers say that the hardest thing was not the musketry but the fires. They also say that at the crossroads the column turned south, and that tired men threw their hats in the air.",
      },
      confederate: {
        headline: 'GRANT STOPPED AT THE BROCK ROAD!',
        deck: 'Lee beats the new man from the West in his first battle.',
        text: "Everybody said that General Grant had never met Bobby Lee. Now he has. General Lee caught his great army in the Virginia forest called the Wilderness, where its numbers and its cannon were no use, and shut the road to Richmond in its face.\n\nEvery Union general before this one went home after such a battle. People here wonder whether he knows that he is supposed to.",
      },
    },
    history: {
      headline: 'NOBODY WINS IN THE WILDERNESS',
      deck: 'There were two days of slaughter, and then Grant marched south.',
      text: "On the second morning General Hancock's corps nearly broke General Lee's army. Then General Longstreet arrived with his corps and nearly broke Hancock's, until he was shot by his own men. At dusk both armies were about where they had started, and the woods were burning with the wounded in them.\n\nEvery Union army beaten in Virginia before had gone back across the river. General Grant ordered a night march south, around Lee's army, toward Spotsylvania Court House. The fighting hardly stopped again until the war was over.",
      losses: 'Killed, wounded and missing: Union about 17,700, Confederate about 11,000.',
    },
    pictures: {
      union: { file: 'wilderness-union', caption: 'Wounded men escape from the burning woods. Drawn there by Alfred Waud, 1864.' },
      confederate: { file: 'wilderness-confederate', caption: 'Confederates take part of the burning log works on the Brock Road. After a sketch by Alfred Waud.' },
    },
  },
  'spotsylvania-1864': {
    place: 'Spotsylvania Court House, Virginia',
    wikipedia: wiki('Battle_of_Spotsylvania_Court_House'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'LEE DRIVEN FROM HIS TRENCHES!',
        deck: 'Grant takes the crossroads. It has not taken him all summer.',
        text: "The great trench at Spotsylvania is broken, and our flag flies over the little court house. General Lee's army, which has not had a night's sleep since the Wilderness, is on the road again, and this time it is not in front.\n\nGeneral Grant was seen sitting on a log during the attack, cutting a stick to pieces with his knife. When the news came he asked for another stick.",
      },
      confederate: {
        headline: 'THE MULE SHOE KICKS!',
        deck: 'Grant runs against our trenches for five days, and they are still ours.',
        text: "General Grant came at our trenches in front of Spotsylvania Court House with a brigade, then with a corps, and then with everybody. General Lee's men stayed where they were, in mud up to their knees, and sent them back.\n\nGeneral Lee wished to lead the charge himself. His men would not move until he had promised to go to the rear. It is the only order that this army has ever refused him.",
      },
    },
    history: {
      headline: 'TWENTY HOURS AT THE BLOODY ANGLE',
      deck: 'Nobody won, and Grant marched south again.',
      text: "At dawn on May 12 General Hancock's Union corps came out of the fog and captured the tip of the Mule Shoe, a bulge in the Confederate trench, with two generals and about three thousand men. General Lee's reserves threw it back to the edge. There the two armies fought hand to hand in the rain until after midnight.\n\nLee fell back to a new line half a mile behind. General Grant tried that one too, and then marched around it. He had told Washington that he would fight it out on this line if it took all summer. It took the spring of the next year as well.",
      losses: 'Killed, wounded and missing: Union about 18,400, Confederate about 12,700.',
    },
    pictures: {
      union: { file: 'spotsylvania-union', caption: "The Battle of Spotsylvania. Print by Kurz & Allison, 1888." },
      confederate: { file: 'spotsylvania-confederate', caption: 'The mud at the Bloody Angle. After drawings by a soldier who was there.' },
    },
  },
  'new-market-1864': {
    place: 'New Market, Virginia',
    wikipedia: wiki('Battle_of_New_Market'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'SIGEL STANDS!',
        deck: 'A victory in the Shenandoah Valley, to general astonishment.',
        text: "General Franz Sigel was attacked near New Market, Virginia, today in a thunderstorm, and is still there. We have asked the telegraph office to check this, and they have.\n\nThe enemy came over a plowed field so deep in mud that it is now full of shoes. General Sigel directed the battle in two languages. The regiments that understood one of them are said to have done best.",
      },
      confederate: {
        headline: 'THE CADETS TAKE A CANNON!',
        deck: 'General Breckinridge beats General Sigel in the rain, and the Shenandoah Valley is saved.',
        text: "When the center of our line gave way today at New Market, Virginia, the boys of the Virginia Military Institute were sent in to fill it. They crossed a field of mud under the fire of a whole row of guns. Many arrived without their shoes. One of the guns is now theirs.\n\nThe Yankee General Franz Sigel is on his way north, and is not stopping for anything. General John C. Breckinridge has thanked the cadets, and is said to have wept.",
      },
    },
    history: {
      headline: 'BOYS OF FIFTEEN IN THE LINE',
      deck: 'General Sigel was beaten at New Market, and ran to Strasburg.',
      text: "On May 15, 1864, the Confederate General John C. Breckinridge attacked General Franz Sigel's Union army at New Market, in the Shenandoah Valley of Virginia, with about 4,100 men against about 6,300. A good many of Sigel's never got there. When the Confederate center broke, 257 cadets of the Virginia Military Institute filled the gap, and then charged with the rest. Ten of them died.\n\nSigel was replaced within a week by General David Hunter. In June Hunter marched up the Valley to Lexington and burned the Institute down.",
      losses: 'Killed, wounded and missing: Union 841, Confederate about 520.',
    },
    pictures: {
      union: { file: 'new-market-union', caption: 'General Sigel, from the days when all of him faced the enemy. Print by H. Spies, 1862.' },
      confederate: { file: 'new-market-confederate', caption: 'The charge of the cadets. Painted for the Institute by one of its old students, Benjamin West Clinedinst, 1914.' },
    },
  },
  'resaca-1864': {
    place: 'Resaca, Georgia',
    wikipedia: wiki('Battle_of_Resaca'),
    realWinner: 'neither',
    won: {
      union: {
        headline: 'FOUR GUNS AT RESACA!',
        deck: 'Indiana men go over the wall, and General Johnston goes over the river.',
        text: "General Joseph Hooker's men crossed a ravine at Resaca, Georgia, and took a battery that had been in everybody's way. In front was the 70th Indiana, led by Colonel Benjamin Harrison, a lawyer. He argued his case with the bayonet, and it was settled in his favor.\n\nGeneral Alvin Hovey's new division, for which only bachelors were accepted, was present. The rebel General Joseph E. Johnston is moving south, and says that he meant to.",
      },
      confederate: {
        headline: 'SHERMAN CHECKED!',
        deck: 'General Johnston holds the line from river to river.',
        text: 'General Sherman\'s Yankees came at our line at Resaca, Georgia, all afternoon, and by nightfall they were no nearer to Atlanta than at noon.\n\nGeneral Joseph E. Johnston has since moved the army to the south, where it will be able to beat General Sherman again. General Hood, who was baptized last week, was in the thick of it, and is said to be quite dry.',
      },
    },
    history: {
      headline: 'TWO ATTACKS AND A FERRY',
      deck: 'Both generals attacked at Resaca. The river decided it.',
      text: 'On May 15, 1864, at Resaca in Georgia, General William T. Sherman sent General Joseph Hooker against the middle of the Confederate line, and he overran a battery of four guns. Nobody could stay beside them. They stood between the armies until dark, when Union soldiers dug through the wall and pulled them out with ropes. At four o\'clock General John Bell Hood attacked the other end of the Union line, and was thrown back.\n\nMeanwhile a Union division had crossed the river some miles below. General Joseph E. Johnston, who commanded the Confederates, could not leave it there, and withdrew in the night. The colonel in front at the battery, Benjamin Harrison, was elected President in 1888.',
      losses: 'Killed, wounded and missing, May 13 to 15: Union 2,747, Confederate 2,800. Other counts put the Union loss at 4,000.',
    },
    pictures: {
      union: { file: 'resaca-union', caption: 'Trees at Resaca after the battle. Photograph by George N. Barnard.' },
      confederate: { file: 'resaca-confederate', caption: 'Confederate works above the railroad at Resaca. Photograph by George N. Barnard.' },
    },
  },
  'cold-harbor-1864': {
    place: 'Cold Harbor, Virginia',
    wikipedia: wiki('Battle_of_Cold_Harbor'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'THROUGH AT COLD HARBOR!',
        deck: "Lee's last line before Richmond is broken. The city can hear it.",
        text: "General Grant's army has broken the enemy's last trench, ten miles from Richmond. There was a hole in it, down in a swamp where nobody had looked, and our men went through it. The crossroads at New Cold Harbor is ours, and the road to Richmond is full of wagons going the other way.\n\nWe are asked by many readers about the name. There is no harbor there, and the weather is very hot. The army says that the tavern is poor as well.",
      },
      confederate: {
        headline: 'GRANT THROWN BACK AT COLD HARBOR!',
        deck: "He attacks our whole line at dawn, and it is over before breakfast.",
        text: "The enemy came out of the fog at half past four in the morning, three army corps together. Some of our regiments did not know until later that there had been a battle.\n\nRichmond is safe. Ladies have driven out with bread and onions for the men in the trenches. General Lee thanked them, and asked whether they could send soldiers too.",
      },
    },
    history: {
      picture: 'union',
      headline: 'GRANT REGRETS IT',
      deck: 'A hopeless attack cost Grant thousands of men in less than an hour.',
      text: "On June 1 the Union corps of General Wright and General Smith nearly broke the line at Cold Harbor. Then came a day of delay, and General Lee's men used it to dig. At 4:30 on the morning of June 3 three corps attacked along the whole front, with no common plan and without having seen the trenches. Only General Barlow's division got in, and it was thrown out again.\n\nThe wounded lay between the lines for four days, while the generals wrote letters about a truce. General Grant said that he always regretted this attack. Then he slipped away over the James River, toward Petersburg, and this time Lee did not see him go.",
      losses: 'Killed, wounded and missing, May 31 to June 12: Union about 12,700, Confederate about 5,300.',
    },
    pictures: {
      union: { file: 'coldharbor-union', caption: "The 7th New York Heavy Artillery in Barlow's charge. Drawn there by Alfred Waud." },
      confederate: { file: 'coldharbor-confederate', caption: 'Confederate breastworks at Cold Harbor. Photograph by John Reekie.' },
    },
  },
  'petersburg-1864': {
    place: 'Petersburg, Virginia',
    wikipedia: wiki('Second_Battle_of_Petersburg'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'PETERSBURG IS OURS!',
        deck: 'General Smith does not wait for morning.',
        text: 'Our men went through the trenches at Petersburg, over the creek behind them, and up to the courthouse, all in one day. General Hinks and his Colored Troops, who had already taken a gun before breakfast, took a good many more after supper.\n\nGeneral Lee is believed to be near Richmond, looking for General Grant. The horses of the artillery are well, and have had plenty to drink.',
      },
      confederate: {
        headline: 'THE CITY IS SAVED!',
        deck: 'Beauregard holds ten miles of trench with nobody.',
        text: "The enemy came to Petersburg with an army, and found Governor Wise, some schoolboys, some grandfathers, and the gentlemen from the hospital. These were enough until midnight, when General Hoke arrived with professionals.\n\nGeneral Beauregard has written to General Lee several times to say that Grant is here. An answer is expected as soon as Grant's guns can be heard in it.",
      },
    },
    history: {
      headline: 'THE NIGHT THE DOOR STOOD OPEN',
      deck: 'Smith took a mile of trenches, and stopped.',
      text: "On June 15, 1864, General Smith's Union corps came to Petersburg ahead of General Lee's army. About 2,200 men held the trenches in front of him. He spent the afternoon studying them. At seven his skirmishers went over more than a mile of the line, almost without trouble, and Smith decided to wait for daylight. General Hancock arrived with more men, and left it to him.\n\nIn the night General Beauregard brought up every man he had. Three days of attacks on new trenches failed. Colonel Joshua Chamberlain of Maine was shot through both hips, and General Grant made him a general because he was sure to die. He lived until 1914. The siege lasted until April.",
      losses: 'Killed, wounded and missing, June 15 to 18: Union 11,386, Confederate about 4,000.',
    },
    pictures: {
      union: { file: 'petersburg-union', caption: 'Confederate works at Petersburg, captured by the Eighteenth Corps in June 1864.' },
      confederate: { file: 'petersburg-confederate', caption: 'The mortar "Dictator", which was brought to Petersburg later that summer for the siege. Photograph by David Knox.' },
    },
  },
  'kennesaw-1864': {
    place: 'Marietta, Georgia',
    wikipedia: wiki('Battle_of_Kennesaw_Mountain'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'OVER THE MOUNTAIN!',
        deck: "General Sherman goes straight at General Johnston's line, and through it.",
        text: "For seven weeks General William T. Sherman has gone around the rebel General Joseph E. Johnston, in Georgia, like a man looking for the door of a barn. On Monday he tried the wall. Two hundred guns fired at Kennesaw Mountain for an hour, and then the columns went up through the brambles with their mouths shut, as ordered.\n\nBy evening there was a hole in the line, and the road to Marietta was open. Our correspondent asked General George Thomas whether it would be done this way from now on. He said, slowly, that he hoped not.",
      },
      confederate: {
        headline: 'THE MOUNTAIN STANDS!',
        deck: 'General Sherman tries the front door at last, and finds it shut.',
        text: "General Sherman's Yankees came straight at our trenches by Kennesaw Mountain, Georgia, as our men had stopped daring to hope. At the bend in General Benjamin Cheatham's line, which the soldiers call the Dead Angle, it was done with bayonets, rocks and fists. The enemy is said to have lost three men for each one of ours.\n\nWhen the woods caught fire, a colonel from Arkansas stopped the battle in front of his regiment until the Yankee wounded had been carried out. Then it went on.",
      },
    },
    history: {
      headline: 'SHERMAN IS STOPPED AT KENNESAW',
      deck: 'General Sherman lost 3,000 men in a morning, and then went around.',
      text: "On June 27, 1864, General William T. Sherman sent two attacks against General Joseph E. Johnston's trenches at Kennesaw Mountain, Georgia. General John Logan's men were stopped among the rocks of Pigeon Hill. Two miles south, two divisions reached the trenches at Cheatham Hill, and could not get over them. General Charles Harker was killed, and Colonel Dan McCook, once Sherman's law partner, was shot on top of the wall and died three weeks later.\n\nThe same day General John Schofield got across a creek beyond the southern end of the Confederate line, almost without a fight. On July 2 Sherman went around, and Johnston had to leave the mountain.",
      losses: 'Killed, wounded and missing: Union about 3,000, Confederate about 1,000.',
    },
    pictures: {
      union: { file: 'kennesaw-union', caption: 'General Sherman at Kennesaw Mountain. Drawing by Alfred Waud, 1864.' },
      confederate: { file: 'kennesaw-confederate', caption: 'Confederates dragging guns up Kennesaw Mountain. From Battles and Leaders, 1888.' },
    },
  },
  'monocacy-1864': {
    place: 'Frederick, Maryland',
    wikipedia: wiki('Battle_of_Monocacy'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'EARLY IS LATE!',
        deck: 'General Wallace closes the Washington road for a day, and the day is enough.',
        text: "The rebel General Jubal Early meant to be well on his way to Washington tonight. He is still at Frederick, in Maryland, on the wrong side of a small river, looking at General Lew Wallace.\n\nNobody in the capital knew that General Wallace was there, and it is not certain that he was allowed to be. The Sixth Corps is coming up the Potomac by steamer. The clerks of the Treasury, who had been given rifles, have been asked to give them back.",
      },
      confederate: {
        headline: 'THE ROAD TO WASHINGTON IS OPEN!',
        deck: 'General Early drives the enemy from the Monocacy River.',
        text: "General John B. Gordon's men crossed the Monocacy River in Maryland and went over one fence after another today, under a fire that the oldest of them will remember, and drove the enemy off the Washington road. The Yankee General Lew Wallace is on his way to Baltimore.\n\nThe town of Frederick has paid two hundred thousand dollars so as not to be burned, and has asked for a receipt. The army will march for the capital in the morning. It had hoped to march there this morning.",
      },
    },
    history: {
      headline: 'THE DEFEAT THAT SAVED WASHINGTON',
      deck: 'General Wallace lost a battle, and General Early lost a day.',
      text: "On July 9, 1864, General Lew Wallace stood in the way of General Jubal Early's Confederate army on the Monocacy River in Maryland with about 6,800 men against 14,000 or more. The Vermonters, New Yorkers and Jerseymen of General James Ricketts's division threw back the cavalry from behind a farm fence. Then General John B. Gordon's infantry came over a ford and broke them.\n\nWhen Early reached the forts of Washington two days later, the Sixth Corps was just arriving. Frederick had borrowed the ransom from its banks, and finished paying them back in 1951.",
      losses: 'Killed, wounded and missing: Union 1,294, Confederate about 700 to 1,000.',
    },
    pictures: {
      union: { file: 'monocacy-union', caption: 'General Lew Wallace, about 1865. He wrote Ben-Hur later.' },
      confederate: { file: 'monocacy-confederate', caption: 'The railroad bridge over the Monocacy, wrecked in the raid. Sketch by Alfred Waud, July 1864.' },
    },
  },
  'atlanta-1864': {
    place: 'Atlanta, Georgia',
    wikipedia: wiki('Battle_of_Atlanta'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'HOOD BEATEN AT ATLANTA!',
        deck: 'The Army of the Tennessee holds its hill, but loses its general.',
        text: "The rebel General John Bell Hood came out of Atlanta with everything he had, and attacked General William T. Sherman's army from two sides. By dark he had nothing to show for it. The men who fought on Bald Hill say that they jumped from one side of their trench to the other as the enemy came from the front and then from behind.\n\nGeneral James McPherson is dead. Soldiers who never saw General Sherman cry before saw it today.",
      },
      confederate: {
        headline: 'SHERMAN THROWN BACK!',
        deck: "General Hood's night march saves the city.",
        text: "General John Bell Hood said that he would fight for Atlanta, and he has. His men marched all night, came out of the woods behind General Sherman's army and beat it.\n\nFamilies are coming up out of their cellars. In the North they vote in November, and a good many people there are tired of this war.",
      },
    },
    history: {
      headline: 'HOOD ATTACKS AND FAILS',
      deck: 'Atlanta held out for six more weeks, then fell.',
      text: "On July 22, 1864, the Confederate General John Bell Hood sent General William Hardee's corps around the end of the Union line outside Atlanta. The long night march brought Hardee there hours late, and by luck General Grenville Dodge's corps had just stopped there for lunch. General James McPherson, riding over to close a gap, was shot by Confederates who had come through it. He was the only commander of a Union army to be killed in the war.\n\nGeneral Patrick Cleburne's men fought for Bald Hill until dark. General Benjamin Cheatham broke through along the railroad, and General John Logan threw him out again.\n\nGeneral William T. Sherman took Atlanta on September 2. Two months later President Lincoln was elected again.",
      losses: 'Killed, wounded and missing: Union about 3,700, Confederate about 5,500.',
    },
    pictures: {
      union: { file: 'atlanta-union', caption: 'The spot where General McPherson was killed. Photograph, 1864.' },
      confederate: { file: 'atlanta-confederate', caption: 'General John Bell Hood. Wartime photograph.' },
    },
  },
  'crater-1864': {
    place: 'Petersburg, Virginia',
    wikipedia: wiki('Battle_of_the_Crater'),
    realWinner: 'confederate',
    won: {
      union: {
        headline: 'PETERSBURG UNDERMINED!',
        deck: "Pennsylvania miners open the enemy's line. The IX Corps is on Cemetery Hill.",
        text: "Before dawn on Saturday four tons of powder went off under a rebel fort in front of the city of Petersburg, and by the afternoon the flag was over Blandford Church. The colored division went around the crater and up the hill as it had practiced.\n\nThe chief engineer of the army, who had called the mine clap-trap and nonsense, says that he always believed in it. General Ledlie reports that he saw everything. It is not clear from where.",
      },
      confederate: {
        headline: 'THE LINE IS CLOSED!',
        deck: 'The enemy blows a hole in our works, and falls into it.',
        text: "The Yankees have spent a month and four tons of powder on making a very large hole in front of Petersburg, and have now filled it with their own army. General Mahone brought up his division and took back every yard of the line.\n\nPetersburg is safe. Citizens who were woken at a quarter to five may go back to bed. Persons who have heard digging since are asked to say so.",
      },
    },
    history: {
      headline: 'THE SADDEST AFFAIR',
      deck: 'The mine worked perfectly, and there was nobody to lead the men through the gap.',
      text: "The mine left a crater 170 feet long and 30 deep. The division trained to go around it had been held back the day before. The one that went instead had no ladders, few instructions and no general: General James Ledlie was in a shelter behind the line. Its men went down into the crater and stayed there.\n\nThe colored division was sent in when the chance was gone. General Mahone's Confederates closed the line again. Many black soldiers were killed while surrendering or after. General Grant called it the saddest affair he had witnessed in the war.",
      losses: 'Union: 504 killed, 1,881 wounded, 1,413 missing or captured. Confederate: 361 killed, 727 wounded, 403 missing or captured.',
    },
    pictures: {
      union: { file: 'crater-union', caption: 'The scene of the explosion, sketched on the spot by Alfred Waud.' },
      confederate: { file: 'crater-confederate', caption: "Mahone's men charge the crater. After the painting by John Adams Elder." },
    },
  },
  'mobile-bay-1864': {
    place: 'Mobile Bay, Alabama',
    wikipedia: wiki('Battle_of_Mobile_Bay'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'FARRAGUT IN MOBILE BAY!',
        deck: 'Forts passed, torpedoes ignored, the ram Tennessee taken.',
        text: "Admiral David Farragut has taken his fleet past the guns of Fort Morgan, over a field of torpedoes and into Mobile Bay, in Alabama. The rebel ram Tennessee came out to fight all of his ships at once, and got her wish.\n\nThe Admiral, who is sixty-three, spent the battle tied to the rigging of his flagship. The last port on the eastern Gulf is shut. What he said about the torpedoes cannot be printed in a family newspaper.",
      },
      confederate: {
        headline: 'THE BAY HOLDS!',
        deck: "The Tennessee and the forts turn back President Lincoln's fleet.",
        text: "Admiral Franklin Buchanan's ironclad, the Tennessee, still flies her flag in Mobile Bay, and the Yankee fleet is back in the Gulf counting its ships. General Richard Page's gunners at Fort Morgan fired until they could not see their own muzzles.\n\nThe torpedoes, about which there had been some unkind remarks, have been thanked by name. Blockade runners may call as usual. The lighthouse is damaged, and mariners are asked to use their judgment.",
      },
    },
    history: {
      headline: 'MOBILE BAY IS CLOSED',
      deck: 'One Union monitor was lost, and one Confederate ironclad was taken.',
      text: "On August 5, 1864, Admiral David Farragut's fleet attacked the entrance of Mobile Bay, in Alabama. The Union monitor Tecumseh struck a torpedo, as mines were called, and sank in moments with 94 men. When the next ship stopped short of the minefield, Farragut took his flagship, the Hartford, around her and straight across it. Nothing went off.\n\nThe Confederate ironclad Tennessee, under Admiral Franklin Buchanan, then fought the whole fleet alone until she could neither steer nor fire. The forts gave up within three weeks. With Atlanta's fall in September, the news helped to elect President Lincoln again.",
      losses: 'Union: 151 killed and 177 wounded. Confederate: 13 killed, 22 wounded and about 1,600 captured, most of them with the forts.',
    },
    pictures: {
      union: { file: 'mobile-bay-union', caption: "The fleet closes in on the ram Tennessee. Print, 1864." },
      confederate: { file: 'mobile-bay-confederate', caption: "Fort Morgan and our fleet, as drawn for a Yankee paper. Harper's Weekly, 1864." },
    },
  },
  'jonesborough-1864': {
    place: 'Jonesborough, Georgia',
    wikipedia: wiki('Battle_of_Jonesborough'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'ATLANTA IS OURS!',
        deck: "General Hardee's line is broken at Jonesborough, and General Hood blows up his own trains.",
        text: "General William T. Sherman's army broke the rebel line at Jonesborough, south of Atlanta, where General William Hardee was guarding the last railroad into the city. That night General John Bell Hood left Atlanta by the only road we had not found yet. Our men walked in the next day.\n\nThe railroad to Macon has been taken up for miles, heated, and tied around trees. General Sherman reports that it can be put back by anybody who is good at knots.",
      },
      confederate: {
        headline: 'HARDEE HOLDS!',
        deck: 'One corps stands against five at Jonesborough until dark.',
        text: "General Patrick Cleburne's men stood six feet apart at Jonesborough, in Georgia, and the enemy came at them from two sides. General Daniel Govan's Arkansas brigade held the corner. When it was too dark to shoot they were still there. An hour later they were not, and the Yankee General Sherman is said to be looking for them.\n\nGeneral John Bell Hood is bringing the army out of Atlanta, and calls it a change of base. The editors have been asked not to say which base it has been changed to, and do not know.",
      },
    },
    history: {
      headline: 'ATLANTA IS OURS, AND FAIRLY WON',
      deck: 'The last railroad was cut, and a corner was knocked off the last line.',
      text: "General William T. Sherman marched six of his seven corps around Atlanta to cut the railroad to Macon. On August 31, 1864, the Confederate General William Hardee attacked them at Jonesborough and was thrown back. On September 1 the corps of the Union General Jefferson C. Davis broke into the bend in Hardee's line and captured General Daniel Govan and 600 of his men. General Patrick Cleburne closed the gap, and Hardee got away after dark.\n\nGeneral John Bell Hood left Atlanta the same night, and blew up 28 cars of ammunition. The North had been tired of the war. Now it seemed to be winning, and in November it voted for President Lincoln again.",
      losses: 'Killed, wounded and missing on September 1: Union 1,272, Confederate about 1,400.',
    },
    pictures: {
      union: { file: 'jonesborough-union', caption: "All that was left of Hood's ammunition train in Atlanta. Photograph by George N. Barnard, 1864." },
      confederate: { file: 'jonesborough-confederate', caption: 'General Daniel C. Govan, who was captured with most of his brigade. Wartime tintype.' },
    },
  },
  'third-winchester-1864': {
    place: 'Winchester, Virginia',
    wikipedia: wiki('Third_Battle_of_Winchester'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'WINCHESTER TAKEN! EARLY RUNS!',
        deck: 'Infantry in front, cavalry behind, and a brass band.',
        text: 'General Philip Sheridan has beaten the rebel General Jubal Early at Winchester, Virginia, and has done in one afternoon what other generals have not managed in three years. General George Crook sent his men around by a swamp, among them Colonel Rutherford B. Hayes of Ohio, who is running for Congress and has refused to come home to ask for votes. Then the cavalry came down the road, and General George Custer brought his band.\n\nThe town has now changed hands so often that the ladies keep two sets of bunting.',
      },
      confederate: {
        headline: 'THE VALLEY HOLDS!',
        deck: 'General Sheridan spends the morning in a ditch with his wagons.',
        text: "The Yankee General Philip Sheridan sent forty thousand men to Winchester, Virginia, through a ravine that would have suited four. While he was untying the knot, General Jubal Early brought up his whole army, put seven guns in haystacks, and waited.\n\nGeneral Robert Rodes's men went at a gap in the enemy's line like a wagon at a gate. The enemy has a great deal of cavalry, and by evening he had a good deal less of everything else.",
      },
    },
    history: {
      headline: 'THE WHIRLING OF THE DAY',
      deck: 'The morning was wasted, noon was nearly lost, and the evening was won.',
      text: "On September 19, 1864, General Philip Sheridan meant to crush one Confederate division east of Winchester before the others came. His army got stuck in a ravine behind its own wagons, and General Jubal Early had time to collect his. At noon General Robert Rodes and General John B. Gordon broke into the gap between two Union corps. Rodes was killed, and so was the Union General David Russell, who closed the gap.\n\nIn the afternoon General George Crook went around the end of the Confederate line through a swamp, and five brigades of cavalry came down the road from the north. The last line went to pieces about five. Among the dead was Colonel George S. Patton, whose grandson of the same name commanded another army, eighty years later.",
      losses: 'Killed, wounded and missing: Union 5,018, Confederate about 4,000.',
    },
    pictures: {
      union: { file: 'thirdwinchester-union', caption: "Sheridan's final charge at Winchester. Painting by Thure de Thulstrup." },
      confederate: { file: 'thirdwinchester-confederate', caption: "Ricketts's advance against Rodes's division, on the morning of the battle. Drawing by Alfred R. Waud." },
    },
  },
  'cedar-creek-1864': {
    place: 'Middletown, Virginia',
    wikipedia: wiki('Battle_of_Cedar_Creek'),
    realWinner: 'union',
    won: {
      union: {
        headline: "SHERIDAN'S RIDE!",
        deck: 'An army beaten at breakfast wins by supper.',
        text: "At Cedar Creek, in the Shenandoah Valley of Virginia, the rebels came out of the fog at dawn and chased our men from their beds. By ten o'clock two corps had been driven from the field, and the road to Winchester was full of men who said that all was lost.\n\nThen General Philip Sheridan came down that road, on a black horse white with foam. They turned around and followed him. Tonight the rebel General Jubal Early is beaten.",
      },
      confederate: {
        headline: 'EARLY SURPRISES SHERIDAN!',
        deck: 'Seven divisions driven from their tents before breakfast.',
        text: "They said that General Jubal Early's army was finished. It walked all night along a mountain path, waded a cold river, and at five in the morning it was in the Yankee camps at Cedar Creek, in the Shenandoah Valley of Virginia. Many of the Yankees ran without their shoes.\n\nTheir General Philip Sheridan came back from Washington in time to see the end of it. Our men have had coffee, real coffee, for the first time in months. The Valley is ours again, and Washington is not far.",
      },
    },
    history: {
      headline: 'DEFEAT AT TEN, VICTORY AT FIVE',
      deck: "Beaten at breakfast, Sheridan's army came back and won the last great battle in the Shenandoah Valley.",
      text: "At dawn on October 19, 1864, the Confederate General Jubal Early attacked the camps of the Union army at Cedar Creek, in the Shenandoah Valley of Virginia. The surprise was complete, and his men took 1,300 prisoners and 24 guns. But the Sixth Corps made a stand by Middletown, and then the attack stopped. Many of Early's hungry men were eating in the captured camps. He and General John B. Gordon argued about that halt for the rest of their lives.\n\nThe Union commander, General Philip Sheridan, galloped in at half past ten, put the army back in line, and attacked at four. General George Custer's cavalry got around the end of the line, and the Confederate army ran. Early's little army never fought a great battle again.",
      losses: 'Killed, wounded and missing: Union about 5,700, Confederate about 2,900.',
    },
    pictures: {
      union: { file: 'cedarcreek-union', caption: "Sheridan rallies his men. Drawn by Alfred Waud, 1864." },
      confederate: { file: 'cedarcreek-confederate', caption: 'General Jubal Early. Wartime photograph.' },
    },
  },
  'westport-1864': {
    place: 'Westport, Missouri',
    wikipedia: wiki('Battle_of_Westport'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'PRICE IS WHIPPED! KANSAS IS SAVED!',
        deck: 'The governor concedes that there was an invasion.',
        text: "At Westport, Missouri, General Samuel Curtis held the rebels in front, General Alfred Pleasonton hit them from behind, and a farmer who had lost his horse showed our cannon the way. The rebel General Sterling Price is beaten.\n\nThe militia has asked to go home and vote. It is understood that the men of General James Blunt's division have already brought home a number of horses, which followed them.",
      },
      confederate: {
        headline: 'OLD PAP PRICE CANNOT BE CAUGHT!',
        deck: 'Two armies close upon him, and find each other.',
        text: "General Joseph Shelby went at the Yankees at Westport, Missouri, like a hot spoon at butter, while General John Marmaduke guarded the river behind him. Between them there were five hundred wagons, five thousand cattle, and General Sterling Price, who was calm.\n\nThe wagons are safe. What is in them is nobody's business, and used to be Missouri's.",
      },
    },
    history: {
      headline: 'THE GETTYSBURG OF THE WEST',
      deck: 'General Price fought one army before lunch, and met the other one.',
      text: "On October 23, 1864, the Confederate General Sterling Price sent General Joseph Shelby and General James Fagan against General Samuel Curtis at Westport, Missouri, south of Kansas City, while General John Marmaduke held off General Alfred Pleasonton's Union cavalry at the Big Blue River. Shelby drove the Union cavalry back over Brush Creek twice, and ran out of ammunition. Then a farmer showed some Union cannon a gully that led around him, and about eleven o'clock Pleasonton got over the river.\n\nPrice was caught between them, set fire to the prairie, and went south behind the smoke. He was beaten again at Mine Creek two days later. It was the last big Confederate campaign west of the Mississippi.",
      losses: 'Killed, wounded and missing: usually given as 1,500 on each side. A newer count for this day is 361 Union and 510 Confederate.',
    },
    pictures: {
      union: { file: 'westport-union', caption: 'Mine Creek, two days after Westport. By Samuel J. Reader of the Kansas militia.' },
      confederate: { file: 'westport-confederate', caption: 'The Battle of the Blue, on the day before Westport. Painting by Benjamin D. Mileham.' },
    },
  },
  'franklin-1864': {
    place: 'Franklin, Tennessee',
    wikipedia: wiki('Battle_of_Franklin_(1864)'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'HOOD RUINED AT FRANKLIN!',
        deck: 'He charges our trenches at sunset, and charges them again in the dark.',
        text: "At Franklin, Tennessee, the rebel General John Bell Hood's whole army came over the hill with flags and bands, and went straight at the Carter House, in the middle of General John Schofield's line. Two of our brigades had been forgotten out in front. For ten minutes the battle was lost. Then Colonel Emerson Opdycke's men put down their coffee.\n\nAfter that the enemy lay in the ditch for five hours, and our men shot over the top. A soldier says that he saw a field one could have crossed without touching the grass.",
      },
      confederate: {
        headline: 'THROUGH THE GAP AT FRANKLIN!',
        deck: "General Hood's charge breaks the Union line. The road to Nashville is open.",
        text: "At Franklin, Tennessee, two Yankee brigades stood out in front of their trench. They ran for it, and General John Bell Hood's men ran with them, and nobody inside dared to shoot. The Yankees are beaten.\n\nThe Carter family, whose house was in the middle of it all, came up out of the cellar unhurt, all of them. Captain Tod Carter, who had not been home for three years, was the first through his father's gate.",
      },
    },
    history: {
      headline: 'SIX GENERALS LOST IN ONE EVENING',
      deck: 'General Hood kept the field, and lost his army.',
      text: "On November 30, 1864, about 20,000 men of General John Bell Hood's Confederate army crossed two miles of open fields at Franklin, Tennessee, and broke into the Union line at the Carter House. Colonel Emerson Opdycke's brigade threw them out. They attacked again and again until nine o'clock.\n\nFourteen Confederate generals were killed, wounded or captured, and General Patrick Cleburne was one of the dead. In the night the Union General John Schofield crossed the river and marched to Nashville. Hood had the field, so he called it a victory, and followed him.",
      losses: 'Killed, wounded and missing: Union about 2,300, Confederate about 6,300.',
    },
    pictures: {
      union: { file: 'franklin-union', caption: 'The charge at Franklin. Printed by Kurz & Allison, 1891.' },
      confederate: { file: 'franklin-confederate', caption: "The battlefield from Hood's hill. From Battles and Leaders of the Civil War." },
    },
  },
  'nashville-1864': {
    place: 'Nashville, Tennessee',
    wikipedia: wiki('Battle_of_Nashville'),
    realWinner: 'union',
    won: {
      union: {
        headline: "HOOD'S ARMY SWEPT AWAY!",
        deck: "General Thomas takes his time, and then beats General Hood.",
        text: "At Nashville, Tennessee, General George Thomas was told to hurry, and did not. When the ice was gone he went around the end of General John Bell Hood's line, and beat him. General John McArthur gave notice that he would attack in five minutes unless he was forbidden to. Nobody forbade it.\n\nGeneral John Logan, who was on his way to take over the army, has been told that he may go home again.",
      },
      confederate: {
        headline: 'THOMAS THROWN BACK AT NASHVILLE!',
        deck: "General Hood's thin line stands for two days. Uproar in Washington.",
        text: 'General George Thomas\'s Yankees came out of Nashville in the fog with twice our numbers, and have gone back into their forts. They fought hard for our small ones, where the Union Colonel Sylvester Hill was killed in front of his men. Colonel William Shy and his Tennesseans stood on their hill to the end.\n\nGeneral John Bell Hood says that he will be in the city by Christmas. His men would like to know whether there are any shoes in it.',
      },
    },
    history: {
      headline: 'A WHOLE ARMY RUNS',
      deck: 'After two days at Nashville, General Hood had no army left to speak of.',
      text: "On December 15, 1864, General George Thomas came out of Nashville, Tennessee, kept one end of General John Bell Hood's line busy, and crushed the other, where five small forts fell one after another. Hood went back two miles. On the next afternoon General John McArthur's division stormed Shy's Hill, and the whole Confederate line ran for the Franklin Pike.\n\nOn Peach Orchard Hill the 13th U.S. Colored Troops lost 220 men in one charge. Hood's army was chased out of Tennessee, and he soon gave up his command. There was no large battle in the West after this one.",
      losses: 'Killed, wounded and missing: Union about 3,100, Confederate about 6,000, most of them prisoners.',
    },
    pictures: {
      union: { file: 'nashville-union', caption: "The Minnesota regiments storm the line by Shy's Hill, painted by Howard Pyle in 1906." },
      confederate: { file: 'nashville-confederate', caption: 'Colonel Hill falls at Redoubt 3, sketched by George Ellsbury.' },
    },
  },
  'fort-fisher-1865': {
    place: 'Fort Fisher, North Carolina',
    wikipedia: wiki('Second_Battle_of_Fort_Fisher'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'FORT FISHER IS OURS!',
        deck: 'The last door of the South is shut, from the inside.',
        text: "General Alfred Terry and Admiral David Porter have captured Fort Fisher, on the coast of North Carolina. General Benjamin Butler had lately explained to a committee of Congress that it could not be done, with charts.\n\nThe men fought from mound to mound along a wall of sand. When General Martin Curtis was sent shovels to dig in with, he threw them at the enemy. No more ships will come to Wilmington, and General Lee's army will have to do without bacon from Nassau.",
      },
      confederate: {
        headline: 'FORT FISHER HOLDS AGAIN!',
        deck: 'Sixty ships have thrown all that they had at a sandbank.',
        text: "Colonel William Lamb's garrison of Fort Fisher, on the coast of North Carolina, has beaten the Yankee navy and the Yankee army. The fort has been hit by more iron than any place on earth, and it is thought that it may now be mined.\n\nGeneral Braxton Bragg, who was up the beach with six thousand men, has telegraphed that he never doubted it, and that he had not been told that there was a battle.",
      },
    },
    history: {
      headline: 'THE LAST PORT',
      deck: 'Soldiers and sailors took the fort, one mound of sand after another.',
      text: "On January 15, 1865, after two days of shelling by nearly sixty ships, two thousand sailors and marines ran at the corner of Fort Fisher, North Carolina, that was nearest to the sea, and were shot down. While the garrison cheered, three brigades of General Alfred Terry's infantry got in at the other end, by the river, and fought their way along the wall, one mound of sand after another, until ten at night. All three brigade commanders were killed or badly wounded, and so were both of the Confederate ones.\n\nWilmington had been the last port open to the Confederacy. The next morning a store of gunpowder blew up and killed or hurt two hundred men of both sides. Somebody had gone into it with a torch.",
      losses: 'Killed, wounded and missing: Union about 1,350, with the fleet. Confederate about 500, and the garrison captured.',
    },
    pictures: {
      union: { file: 'fortfisher-union', caption: 'The capture of Fort Fisher. Print by L. Prang and Company, 1887.' },
      confederate: { file: 'fortfisher-confederate', caption: 'The fleet fires at Fort Fisher. Drawing by Julian O. Davidson.' },
    },
  },
  'bentonville-1865': {
    place: 'Johnston County, North Carolina',
    wikipedia: wiki('Battle_of_Bentonville'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'JOHNSTON FAILS TO CRUSH SLOCUM!',
        deck: 'A hidden army comes out of the woods, and has to go back in.',
        text: "Near Bentonville, North Carolina, General William T. Sherman was told that the enemy was in front of him, and said that it was only cavalry. It was the rebel General Joseph E. Johnston, with everybody he could find. For a few hours on Sunday afternoon half of our army was in great danger from the other half's opinion.\n\nGeneral James Morgan's division fought from both sides of its own log wall. General Henry Slocum, who commanded that half, sent several messages. The first of them says that no help is needed, and he would like it back.",
      },
      confederate: {
        headline: "HALF OF SHERMAN'S ARMY BEATEN!",
        deck: 'General Johnston strikes from the pines and beats General Slocum.',
        text: "They said that nobody was left in North Carolina to fight. On Sunday the pine woods near Bentonville were full of them, under General Joseph E. Johnston. Two Yankee corps under General Henry Slocum were caught one behind the other, and were beaten.\n\nThere were so many Confederate generals on the field that privates were seen saluting trees, to be safe. The other half of Sherman's army is expected tomorrow. General Johnston expects it too.",
      },
    },
    history: {
      picture: 'confederate',
      headline: 'THE LAST CHARGE OF THE ARMY OF TENNESSEE',
      deck: "General Johnston surprised half of General Sherman's army, but could not break it.",
      text: "On March 19, 1865, near Bentonville, North Carolina, General Henry Slocum's half of General William T. Sherman's army ran into General Joseph E. Johnston's whole Confederate force. In the afternoon the Confederates charged out of the woods and drove General William Carlin's division back a mile. General James Morgan's division held on, nearly surrounded, and the Twentieth Corps stopped the attack at the Morris farm.\n\nSherman arrived with the rest of his army the next day. On the night of the 21st Johnston slipped away over Mill Creek, and on April 26 he surrendered.",
      losses: 'Killed, wounded and missing in three days: Union about 1,500, Confederate about 2,600.',
    },
    pictures: {
      union: { file: 'bentonville-union', caption: "Mower's division turns the Confederate left on the third day. Frank Leslie's Illustrated Newspaper, April 22, 1865." },
      confederate: { file: 'bentonville-confederate', caption: 'The Confederate charge breaks the Union line. Pencil sketch by Alfred Waud, 1865.' },
    },
  },
  'five-forks-1865': {
    place: 'Dinwiddie County, Virginia',
    wikipedia: wiki('Battle_of_Five_Forks'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'SHERIDAN WINS FIVE FORKS!',
        deck: "Lee's last railroad is within reach.",
        text: "General Sheridan has beaten General Pickett's force at a lonely crossroads in Virginia called Five Forks. The South Side Railroad, the last one that feeds General Lee's army in Petersburg, is just up the road.\n\nThis paper does not like to make promises. But the guns at Petersburg have been firing all night, and old soldiers say that they can smell the end.",
      },
      confederate: {
        headline: 'PICKETT HOLDS FIVE FORKS!',
        deck: 'The railroad is saved, and Petersburg can fight on.',
        text: "The Union general Sheridan came for General Lee's last railroad, by way of the crossroads at Five Forks, and did not get it. General Pickett's tired and hungry men have beaten him, and supply trains are still running into Petersburg.\n\nIt is a victory, and the South has not had many lately. But the army is smaller every morning, and there is corn for only a few more days.",
      },
    },
    history: {
      headline: 'THE LAST CROSSROADS',
      deck: 'Five Forks fell, and Lee surrendered eight days later.',
      text: "Late in the afternoon of April 1, the Union Fifth Corps struck the open end of the Confederate line while Sheridan's cavalry attacked it in front. It fell apart.\n\nGeneral Pickett was about two miles away, at a fish lunch, and did not know that the battle had begun.\n\nNext morning General Grant broke the lines at Petersburg. Richmond fell the day after. General Lee surrendered at Appomattox Court House on April 9.",
      losses: 'Killed, wounded and missing: Union about 830, Confederate about 3,000, most of them captured.',
    },
    pictures: {
      union: { file: 'fiveforks-union', caption: 'General Philip Sheridan. Photograph from the Brady studio.' },
      confederate: { file: 'fiveforks-confederate', caption: 'General George Pickett. Photograph, date unknown.' },
    },
  },
  'sailors-creek-1865': {
    place: 'Amelia County, Virginia',
    wikipedia: wiki("Battle_of_Sailor's_Creek"),
    realWinner: 'union',
    won: {
      union: {
        headline: 'EWELL TAKEN, WITH HIS WHOLE CORPS!',
        deck: 'Sheridan gets in front of Lee, and half an army walks into him.',
        text: "Three battles were fought at once yesterday along Sailor's Creek, a small stream in Virginia, and General Sheridan won them all. So many generals have been captured that they had to share a campfire.\n\nAmong the prisoners is a battalion of the Confederate navy, which was found in the woods, some distance from the sea. It fought better than anybody, and gave up last. General Sheridan thinks that if the thing is pressed, Lee will surrender. The President says to press it.",
      },
      confederate: {
        headline: 'THE REAR GUARD IS THROUGH!',
        deck: "Anderson, Ewell and Gordon break out of Sheridan's trap.",
        text: "The back half of General Lee's army was given up for lost at noon. By dark they were coming up the road to Rice's Station by companies, muddy to the armpits, and asking what was for supper.\n\nGeneral Lee met them himself. Behind them they have left some cannon and a great many wagons, which nobody will miss, as there was nothing in them. There is said to be bread at Farmville. The army marches again tonight.",
      },
    },
    history: {
      headline: 'MY GOD, HAS THE ARMY DISSOLVED?',
      deck: 'Lee lost a quarter of his army in one afternoon.',
      text: "General Lee's hungry army was strung out for miles behind its wagons. Union cavalry rode into a gap in the column and stopped General Anderson's corps. Then the Union Sixth Corps came up behind General Ewell's, and the two fought back to back until they were surrounded. A few miles north, the Union Second Corps caught General Gordon's men at two broken bridges.\n\nEight generals were captured, Lee's eldest son among them. Three days later Lee surrendered at Appomattox Court House.",
      losses: 'Killed, wounded and missing: Union about 1,150, Confederate about 7,700, most of them captured.',
    },
    pictures: {
      union: { file: 'sailorscreek-union', caption: "The capture of Ewell's corps, from a sketch made at the time by Alfred Waud." },
      confederate: { file: 'sailorscreek-confederate', caption: "Lee's wagons at Sailor's Creek. Pencil sketch by Alfred Waud, April 1865." },
    },
  },
  'appomattox-1865': {
    place: 'Appomattox Court House, Virginia',
    wikipedia: wiki('Battle_of_Appomattox_Court_House'),
    realWinner: 'union',
    won: {
      union: {
        headline: 'LEE SURRENDERS!',
        deck: 'The Army of Northern Virginia lays down its arms. The men are going home.',
        text: "It is over in Virginia. General Lee met General Grant this afternoon in the parlor of a Mr. McLean, and gave up his army. The officers keep their swords, and every man who has a horse may take it home for the plowing. General Grant has sent them bread.\n\nGeneral Grant wore a private's coat with mud on it, and says that his headache is gone. There was cheering, and he stopped it.",
      },
      confederate: {
        headline: 'THE ROAD IS OPEN!',
        deck: "Gordon breaks through at Appomattox, and Lee's army marches for Lynchburg.",
        text: "General Gordon and General Grimes have cut the army out of a trap with what was left of three divisions. The wagons are moving west. General Longstreet closes the rear, and has not been in a good humor since Tuesday.\n\nNobody can tell us where the army is going after Lynchburg, or what it will eat there. We are printing this on the back of wallpaper, and ask our readers to be patient.",
      },
    },
    history: {
      headline: 'THE END AT APPOMATTOX',
      deck: "Lee's last attack ran into two corps in the woods, and ended with a white dish towel.",
      text: "On April 9, 1865, General Gordon attacked the Union cavalry on the road to Lynchburg at daybreak and drove it off a ridge. From the top his men saw two corps of Union infantry, which had marched thirty miles to get there. By eleven o'clock the white flags were out.\n\nGeneral Lee and General Grant met that afternoon in Wilmer McLean's parlor. About 28,000 men were paroled and sent home. The other Confederate armies gave up in the next weeks. Six days after the surrender President Lincoln was dead, shot in a theater. In December slavery was abolished by the Thirteenth Amendment.",
      losses: 'Killed, wounded and missing: Union about 150, Confederate about 500. Some 28,000 surrendered.',
    },
    pictures: {
      union: { file: 'appomattox-union', caption: "Wilmer McLean's house at Appomattox Court House, in April 1865." },
      confederate: { file: 'appomattox-confederate', caption: 'General Bryan Grimes of North Carolina, who led the last attack.' },
    },
  },
};
