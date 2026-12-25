// Who commanded whom: the army, corps and division of every unit, by battle id.

import type { GameState, Point, Unit } from '../engine/types';

/** Stars over a commander: one for a brigade, two for a division, three for a corps, four for an army. */
export type Stars = 1 | 2 | 3 | 4;

export interface Command {
  stars: Stars;
  name: string;
  leader: string;
  /** Units directly under this commander. */
  units: string[];
  under: Command[];
  /** Where the commander is: a tile, the units they ride with (the first still on the map), or 'away'. By default, with one of their own units. */
  at?: Point | string[] | 'away';
  /** Present only after this event... */
  from?: string;
  /** ...and until this one. */
  until?: string;
  /** Who takes over after an event; a list when the command changes hands more than once, in order. */
  next?: Succession | Succession[];
}

export interface Succession {
  event: string;
  leader: string;
  at?: Point;
}

/** Everyone who takes over a command, in order. */
export const successors = (c: Command): Succession[] => (!c.next ? [] : Array.isArray(c.next) ? c.next : [c.next]);

type Extra = Partial<Pick<Command, 'at' | 'from' | 'until' | 'next'>>;

const ids = (s: string) => s.split(' ').filter(Boolean);
const make =
  (stars: Stars) =>
  (name: string, leader: string, units: string, under: Command[] = [], extra: Extra = {}): Command => ({ stars, name, leader, units: ids(units), under, ...extra });
const army = make(4);
const corps = make(3);
const div = (name: string, leader: string, units: string, extra: Extra = {}) => make(2)(name, leader, units, [], extra);

export const COMMANDS: Record<string, Command[]> = {
  'camp-1861': [
    army('Army of the Potomac', 'McClellan', 'u_berdan u_griffin u_5cav u_tidball u_ambulance u_ordnance u_wagons u_visitors u_50ny u_mortar u_flotilla u_ironclad', [
      div("Hancock's Brigade", 'Hancock', 'u_6maine u_5wis'),
      make(1)('Signal Corps', 'Myer', 'u_myer'),
      div('1st Brigade, Pennsylvania Reserves', 'Reynolds', 'u_reserves'),
    ], { at: { x: 3, y: 7 } }),
    army('Opposing force', 'the umpires', 'c_guard c_second c_battery c_raiders c_pickets', [], { at: 'away' }),
  ],

  'fort-sumter-1861': [
    army('Garrison of Fort Sumter', 'Anderson', 'u_doubleday u_seymour u_davis u_hall u_foster', [], { at: { x: 11, y: 6 } }),
    corps('Relief Expedition', 'Fox', 'u_pawnee u_lane'),
    army('Provisional Forces at Charleston', 'Beauregard', 'c_johnson c_iron c_trapier c_pleasant', [
      div("Sullivan's Island", 'Ripley', 'c_moultrie c_mortars c_floating'),
    ], { at: { x: 2, y: 1 } }),
  ],
  'bull-run-1861': [
    army('Army of Northeastern Virginia', 'McDowell', 'u_ambulance', [
      div('1st Division', 'Tyler', 'u_schenck u_keyes u_sherman u_richardson u_carlisle u_engineers'),
      div('2nd Division', 'Hunter', 'u_burnside u_porter u_griffin u_palmer u_marines'),
      div('3rd Division', 'Heintzelman', 'u_willcox u_franklin u_howard u_ricketts'),
    ], { at: { x: 6, y: 0 } }),
    army('Army of the Potomac', 'Beauregard', 'c_bonham c_cocke c_longstreet c_early c_evans c_hampton c_washington c_radford c_garrison c_signal c_ambulance', [], { at: { x: 12, y: 12 } }),
    army('Army of the Shenandoah', 'J. E. Johnston', 'c_jackson c_bartow c_bee c_smith c_stuart c_imboden c_pendleton', [], { at: { x: 12, y: 9 } }),
  ],

  'wilsons-creek-1861': [
    army('Army of the West', 'Lyon', 'u_wright', [
      div('1st Brigade', 'Sturgis', 'u_plummer u_osterhaus u_totten u_wood'),
      div('2nd Brigade', 'Sigel', 'u_3mo u_5mo u_backof u_carr'),
      div('3rd Brigade', 'Andrews', 'u_1mo u_steele u_dubois'),
      div('4th Brigade', 'Deitzler', 'u_1ks u_2ks u_1ia'),
    ]),
    army('Western Army', 'McCulloch', '', [
      div("McCulloch's Brigade", 'McIntosh', 'c_hebert c_mcintosh c_churchill c_mcrae c_greer'),
      div('Arkansas State Troops', 'Pearce', 'c_gratiot c_dockery c_walker c_woodruff c_reid c_carroll'),
      corps('Missouri State Guard', 'Price', 'c_wingo', [
        div('2nd Division', 'Rains', 'c_weightman c_cawthorn c_bledsoe'),
        div('3rd Division', 'Clark', 'c_clark c_major'),
        div('4th Division', 'Slack', 'c_slack'),
        div('6th Division', 'Parsons', 'c_parsons c_guibor'),
        div('7th Division', 'McBride', 'c_mcbride'),
      ]),
    ]),
  ],

  'fort-henry-1862': [
    army('District of Cairo', 'Grant', 'u_engineers', [
      corps('Western Gunboat Flotilla', 'Foote', 'u_cincinnati u_essex u_carondelet u_stlouis', [
        div('Timberclads', 'Phelps', 'u_conestoga u_tyler u_lexington'),
      ]),
      div('First Division', 'McClernand', 'u_oglesby u_wallace u_schwartz u_dickey u_birge'),
      div('Second Division', 'C. F. Smith', 'u_mcarthur u_richardson'),
    ], { at: { x: 11, y: 0 } }),
    army('Garrison of Fort Henry', 'Tilghman', 'c_taylor c_columbiad c_lower c_hubbard c_head', [
      div('First Brigade', 'Heiman', 'c_mcgavock c_hughes c_voorhies c_culbertson c_gantt'),
      div('Second Brigade', 'Drake', 'c_adaire c_gee c_browder c_garvin c_crain'),
    ]),
  ],
  'fort-donelson-1862': [
    army('District of Cairo', 'Grant', 'u_paine u_walke', [
      div('First Division', 'McClernand', 'u_oglesby u_wallace u_ross u_dickey u_schwartz u_taylor'),
      div('Second Division', 'C. F. Smith', 'u_mcarthur u_cook u_lauman u_birge u_msmith u_stone u_morgan'),
      div('Third Division', 'L. Wallace', 'u_cruft u_thayer u_willard'),
    ], { at: 'away', next: { event: 'grant_back', leader: 'Grant', at: { x: 3, y: 9 } } }),
    army('Army of Fort Donelson', 'Floyd', 'c_bailey c_forrest c_engineers', [
      corps('Left Wing', 'Pillow', 'c_clark c_french', [
        div("Johnson's Division", 'B. Johnson', 'c_baldwin c_wharton c_mccausland c_simonton c_drake c_heiman c_maney'),
      ]),
      corps('Right Wing', 'Buckner', 'c_brown c_hanson c_graves c_head c_porter'),
    ], { at: { x: 14, y: 2 } }),
  ],

  'pea-ridge-1862': [
    army('Army of the Southwest', 'Curtis', '', [
      corps('First and Second Divisions', 'Sigel', '', [
        div('First Division', 'Osterhaus', 'u_greusel u_coler u_welfley u_bussey'),
        div('Second Division', 'Asboth', 'u_schaefer u_elbert u_nemett u_conrad'),
      ], { at: { x: 5, y: 11 } }),
      div('Third Division', 'J. C. Davis', 'u_pattison u_white u_davidson'),
      div('Fourth Division', 'Carr', 'u_dodge u_vandever u_jones u_mcconnell u_weston'),
    ], { at: { x: 13, y: 10 } }),
    army('Army of the West', 'Van Dorn', '', [
      corps("Price's Wing", 'Price', '', [
        div("Price's Division", 'Little', 'c_little c_slack c_greene c_wade c_gates'),
        div('Missouri State Guard', 'Rains', 'c_rains c_clark c_saunders c_guibor'),
      ], { at: { x: 17, y: 1 } }),
      corps("McCulloch's Division", 'McCulloch', 'c_good', [
        div("Hébert's Brigade", 'Hébert', 'c_hebert c_mcnair'),
        div("McIntosh's Brigade", 'McIntosh', 'c_greer c_stone c_embry', { next: { event: 'mcculloch_falls', leader: 'Greer' } }),
        div('Indian Territory', 'Pike', 'c_watie c_drew c_cooper'),
      ], { at: { x: 1, y: 4 }, next: { event: 'mcculloch_falls', leader: 'Pike' } }),
    ], { at: { x: 17, y: 0 } }),
  ],

  'hampton-roads-1862': [
    army('North Atlantic Blockading Squadron, in Hampton Roads', 'Marston', 'u_roanoke u_minnesota u_cumberland u_congress u_stlawrence u_zouave u_cambridge u_monitor', [
      div('Newport News', 'Union gunners', 'u_battery1 u_battery2'),
    ], { at: ['u_roanoke'] }),
    army('Defenses of Norfolk and the James', 'Buchanan', 'c_virginia c_raleigh c_beaufort c_norfolk c_sewells', [
      div('James River Squadron', 'Tucker', 'c_patrickhenry c_jamestown c_teaser'),
    ], { at: ['c_virginia'] }),
  ],

  'glorieta-1862': [
    army('Northern Division, Department of New Mexico', 'Slough', '', [
      corps("Tappan's Command", 'Tappan', 'u_downing u_kerber u_robbins u_wilder u_sopris u_ritter u_claflin u_howland'),
      corps("Chivington's Column", 'Chivington', 'u_lewis u_wynkoop u_ford u_chaves'),
    ], { at: { x: 17, y: 7 } }),
    army('Army of New Mexico', 'Sibley, absent', '', [
      corps("Scurry's Column", 'Scurry', 'c_bradford c_guard c_gun c_wagons1 c_wagons2 c_wagons3 c_wagons4 c_wagons5 c_wagons6', [
        div('4th Texas', 'Raguet', 'c_raguet c_scurry c_buckholts'),
        div('5th Texas', 'Shropshire', 'c_shropshire c_shannon'),
        div('7th Texas', 'Jordan', 'c_jordan'),
        div("Pyron's Battalion", 'Pyron', 'c_pyron c_brigands'),
      ]),
    ], { at: { x: 7, y: 6 } }),
  ],
  'island-10-1862': [
    army('Army of the Mississippi', 'Pope', 'u_mower u_powell u_bryner u_bissell', [
      div('4th Division', 'Paine', 'u_morgan u_cumming u_matteson'),
      div('1st Division', 'Stanley', 'u_groesbeck u_kirbysmith'),
      div('2nd Division', 'Hamilton', 'u_worthington u_perczel u_sands'),
      div('Cavalry Division', 'Granger', 'u_michigan'),
    ], { at: { x: 5, y: 0 } }),
    corps('Western Gunboat Flotilla', 'Foote', 'u_benton u_carondelet u_pittsburg u_moundcity u_stlouis u_cincinnati u_mortars', [
      div('Flotilla Brigade', 'Buford', 'u_roberts'),
    ], { at: ['u_benton'] }),
    army('Garrison of Madrid Bend', 'Mackall', 'c_hudson', [
      div('First Brigade', 'Walker', 'c_steedman c_clark c_baker c_henderson'),
      div('Second Brigade', 'Gantt', 'c_smith c_cook c_brown'),
      div('Artillery', 'Trudeau', 'c_rucker c_jackson c_humes c_hoadley c_upton c_stewart'),
    ], { at: { x: 9, y: 10 } }),
    corps('River Squadron', 'Hollins', 'c_mcrae c_polk c_livingston c_floating', [], { at: ['c_polk'] }),
  ],

  'shiloh-1862': [
    army('Army of the Tennessee', 'Grant', 'u_webster u_gwin', [
      div('1st Division', 'McClernand', 'u_marsh u_raith'),
      div('2nd Division', 'W. H. L. Wallace', 'u_tuttle u_sweeny u_mcarthur u_birge'),
      div('3rd Division', 'Lew Wallace', 'u_msmith u_thayer'),
      div('4th Division', 'Hurlbut', 'u_williams u_lauman u_veatch'),
      div('5th Division', 'Sherman', 'u_buckland u_hildebrand u_mcdowell u_barrett u_dickey u_stuart'),
      div('6th Division', 'Prentiss', 'u_miller u_peabody u_hickenlooper'),
    ], { at: { x: 19, y: 2 }, from: 'grant_arrives' }),
    army('Army of the Ohio', 'Buell', 'u_ambulance', [
      div('2nd Division', 'McCook', 'u_rousseau'),
      div('4th Division', 'Nelson', 'u_ammen u_hazen'),
      div('5th Division', 'Crittenden', 'u_boyle u_wsmith'),
    ]),
    army('Army of Mississippi', 'A. S. Johnston', 'c_forrest c_ambulance', [
      corps('I Corps', 'Polk', '', [
        div("Clark's Division", 'Clark', 'c_russell c_stewart'),
        div("Cheatham's Division", 'Cheatham', 'c_stephens c_bjohnson'),
      ]),
      corps('II Corps', 'Bragg', '', [
        div("Ruggles's Division", 'Ruggles', 'c_gibson c_anderson c_pond c_hodgson'),
        div("Withers's Division", 'Withers', 'c_jackson c_chalmers c_gladden c_robertson'),
      ]),
      corps('III Corps', 'Hardee', 'c_wood c_shaver c_cleburne c_swett'),
      corps('Reserve Corps', 'Breckinridge', 'c_statham c_bowen c_trabue'),
    ], { at: { x: 12, y: 13 }, next: { event: 'johnston_falls', leader: 'Beauregard', at: { x: 3, y: 13 } } }),
  ],

  'new-orleans-1862': [
    army('West Gulf Blockading Squadron', 'Farragut', 'u_hartford u_brooklyn u_richmond u_portsmouth', [
      div('First Division', 'Bailey', 'u_cayuga u_pensacola u_mississippi u_oneida u_varuna u_kineo'),
      div('Third Division', 'Bell', 'u_sciota u_itasca'),
      div('Mortar Flotilla', 'Porter', 'u_mortar1 u_mortar2'),
    ], { at: ['u_hartford'] }),
    army('Lower River Forts', 'Duncan', 'c_jackson1 c_jackson2 c_jackson3 c_philip1 c_philip2 c_quarantine', [], { at: ['c_jackson1'] }),
    corps('Confederate Navy', 'Mitchell', 'c_louisiana c_manassas c_mcrae c_mosher', [], { at: ['c_louisiana'] }),
    corps('Louisiana State Navy', 'Kennon', 'c_moore', [], { at: ['c_moore'] }),
    corps('River Defense Fleet', 'Stephenson', 'c_stonewall c_defense', [], { at: ['c_defense'] }),
  ],

  'plum-point-1862': [
    army('Western Gunboat Flotilla', 'Davis', 'u_cincinnati u_moundcity u_carondelet u_benton u_pittsburgh u_stlouis u_cairo u_louisville u_mortar16', [], { at: { x: 5, y: 0 } }),
    army('River Defense Fleet', 'Montgomery', 'c_bragg c_price c_sumter c_vandorn c_thompson c_lovell c_beauregard c_rebel c_defiance c_upper c_lower', [], { at: ['c_rebel'] }),
  ],
  'winchester-1862': [
    army('Department of the Shenandoah', 'Banks', 'u_wagons1 u_wagons2 u_wagons3 u_wagons4 u_wagons5 u_wagons6', [
      make(2)('First Division', 'Alpheus S. Williams', '', [
        make(1)('First Brigade', 'Dudley Donnelly', 'u_5ct u_28ny u_46pa'),
        make(1)('Third Brigade', 'George H. Gordon', 'u_2ma u_3wi u_27in u_29pa'),
        make(1)('Artillery', 'Robert B. Hampton', 'u_peabody u_crosby'),
      ]),
      make(1)('Cavalry Brigade', 'John P. Hatch', 'u_1vt u_5ny'),
      make(1)('Unattached', 'George L. Beal', 'u_10me u_8ny u_collis'),
    ], { at: { x: 12, y: 2 } }),
    army('Army of the Valley', 'Jackson', '', [
      make(2)("Jackson's Division", 'Jackson', '', [
        make(1)('Stonewall Brigade', 'Charles S. Winder', 'c_5va c_27va'),
        make(1)('Second Brigade', 'John A. Campbell', 'c_campbell'),
        make(1)('Third Brigade', 'Samuel V. Fulkerson', 'c_fulkerson'),
        make(1)('Artillery', 'Stapleton Crutchfield', 'c_poague c_carpenter'),
      ]),
      make(2)("Ewell's Division", 'Ewell', 'c_1md c_courtney', [
        make(1)("Taylor's Brigade", 'Richard Taylor', 'c_8la c_6la c_tigers'),
        make(1)("Trimble's Brigade", 'Trimble', 'c_21nc c_21ga c_15al'),
        make(1)("Elzey's Brigade", 'Arnold Elzey', 'c_elzey'),
        make(1)("Scott's Brigade", 'William C. Scott', 'c_scott'),
      ]),
      make(1)('Cavalry', 'George H. Steuart', 'c_steuart c_ashby'),
    ], { at: { x: 9, y: 12 } }),
  ],
  'seven-pines-1862': [
    army('Army of the Potomac', 'McClellan', 'u_ambulance', [
      corps('II Corps', 'Sumner', '', [
        div("Sedgwick's Division", 'Sedgwick', 'u_gorman u_burns u_dana u_kirby'),
        div("Richardson's Division", 'Richardson', 'u_howard u_meagher u_french'),
      ], { at: { x: 15, y: 0 } }),
      corps('III Corps', 'Heintzelman', 'u_engineers', [
        div("Hooker's Division", 'Hooker', 'u_grover u_sickles u_starr'),
        div("Kearny's Division", 'Kearny', 'u_berry u_jameson u_birney u_thompson'),
      ], { at: { x: 20, y: 9 } }),
      corps('IV Corps', 'Keyes', '', [
        div("Couch's Division", 'Couch', 'u_peck u_devens u_abercrombie u_west'),
        div("Casey's Division", 'Casey', 'u_naglee u_wessells u_palmer u_bailey'),
      ], { at: { x: 13, y: 10 } }),
    ], { at: 'away' }),
    army('Army before Richmond', 'J. E. Johnston', 'c_ambulance', [
      corps('Right Wing', 'Longstreet', '', [
        div("Longstreet's Division", 'R. H. Anderson', 'c_jenkins c_kemper c_pickett c_wilcox'),
        div("D. H. Hill's Division", 'D. H. Hill', 'c_garland c_gbanderson c_rodes c_rains c_carter c_bondurant'),
        div("Huger's Division", 'Huger', 'c_mahone c_armistead c_blanchard'),
      ], { at: { x: 1, y: 11 } }),
      corps('Left Wing', 'G. W. Smith', '', [div("Smith's Division", 'Whiting', 'c_law c_pettigrew c_hampton c_hatton')], { at: { x: 0, y: 4 } }),
    ], { at: { x: 1, y: 3 } }),
  ],

  'memphis-1862': [
    army('Western Gunboat Flotilla', 'Davis', 'u_benton u_louisville u_carondelet u_cairo u_stlouis u_pittsburgh', [
      div('United States Ram Fleet', 'C. Ellet', 'u_queen u_monarch u_lancaster u_switzerland'),
    ], { at: ['u_benton'] }),
    army('River Defense Fleet', 'Montgomery', 'c_thompson c_lovell c_beauregard c_sumter c_bragg c_vandorn c_price c_rebel c_newboat', [], { at: ['c_rebel'] }),
  ],

  'gaines-mill-1862': [
    army('Army of the Potomac', 'McClellan', 'u_cooke u_engineers u_ambulance', [
      corps('V Corps', 'Porter', '', [
        div("Morell's Division", 'Morell', 'u_butterfield u_martindale u_griffin u_berdan u_weeden'),
        div("Sykes's Division", 'Sykes', 'u_warren u_chapman u_buchanan u_weed u_tidball'),
        div("McCall's Division", 'McCall', 'u_meade u_seymour u_reynolds u_dehart'),
      ], { at: { x: 13, y: 7 } }),
      corps('VI Corps', 'Franklin', '', [div("Slocum's Division", 'Slocum', 'u_taylor u_newton u_bartlett')], { at: 'away' }),
      corps('II Corps', 'Sumner', '', [div("Richardson's Division", 'Richardson', 'u_meagher u_french u_caldwell')], { at: 'away' }),
    ], { at: 'away' }),
    army('Army of Northern Virginia', 'R. E. Lee', 'c_pelham c_ambulance', [
      corps('Light Division', 'A. P. Hill', 'c_gregg c_branch c_jranderson c_field c_archer c_pender c_pegram'),
      corps('Right Wing', 'Longstreet', 'c_pickett c_wilcox c_pryor c_rhanderson c_washington'),
      corps('Left Wing', 'D. H. Hill', 'c_garland c_gbanderson c_rodes c_bondurant c_ripley'),
      corps("Jackson's Command", 'T. J. Jackson', '', [
        div("Ewell's Division", 'Ewell', 'c_louisiana c_trimble c_elzey'),
        div("Whiting's Division", 'Whiting', 'c_hood c_law'),
        div("Jackson's Division", 'T. J. Jackson', 'c_lawton c_winder'),
      ]),
    ], { at: { x: 5, y: 3 } }),
  ],

  'malvern-hill-1862': [
    army('Army of the Potomac', 'McClellan', 'u_galena u_aroostook u_signal u_ambulance', [
      corps('V Corps', 'Porter', '', [
        div("Morell's Division", 'Morell', 'u_martindale u_griffin u_butterfield u_berdan u_ames'),
        div("Sykes's Division", 'Sykes', 'u_buchanan u_lovell u_warren u_weeden'),
        div('Artillery Reserve', 'Hunt', 'u_tyler'),
      ], { at: { x: 10, y: 11 } }),
      corps('IV Corps', 'Keyes', '', [div("Couch's Division", 'Couch', 'u_howe u_abercrombie u_palmer u_kingsbury')], { at: 'away' }),
      corps('II Corps', 'Sumner', '', [
        div("Richardson's Division", 'Richardson', 'u_caldwell u_meagher'),
        div("Sedgwick's Division", 'Sedgwick', 'u_burns'),
      ], { at: 'away' }),
      corps('III Corps', 'Heintzelman', '', [div("Hooker's Division", 'Hooker', 'u_sickles')], { at: 'away' }),
    ], { at: 'away' }),
    army('Army of Northern Virginia', 'R. E. Lee', 'c_pegram c_ambulance', [
      corps("Magruder's Command", 'Magruder', 'c_cobb c_barksdale', [
        div("D. R. Jones's Division", 'D. R. Jones', 'c_toombs c_gtanderson'),
        div("McLaws's Division", 'McLaws', 'c_semmes c_kershaw'),
      ]),
      corps("Huger's Division", 'Huger', 'c_ransom c_mahone c_wright c_armistead'),
      corps("Jackson's Command", 'T. J. Jackson', 'c_poague', [
        div("D. H. Hill's Division", 'D. H. Hill', 'c_gordon c_tew c_garland c_colquitt c_ripley'),
        div("Ewell's Division", 'Ewell', 'c_trimble c_stafford'),
        div("Jackson's Division", 'T. J. Jackson', 'c_winder c_lawton'),
      ], { at: { x: 14, y: 0 } }),
    ], { at: { x: 11, y: 1 } }),
  ],

  'second-bull-run-1862': [
    army('Army of Virginia', 'Pope', 'u_ambulance', [
      corps('I Corps', 'Sigel', 'u_milroy u_sigelguns', [
        div('1st Division', 'Schenck', 'u_stahel u_mclean'),
        div('2nd Division', 'von Steinwehr', 'u_koltes'),
        div('3rd Division', 'Schurz', 'u_schimmel u_krzyz'),
      ]),
      corps('III Corps', 'McDowell', 'u_buford', [
        div('1st Division', 'Hatch', 'u_sullivan u_doubleday u_patrick u_gibbon'),
        div('2nd Division', 'Ricketts', 'u_duryee u_tower u_stiles'),
        div('Pennsylvania Reserves', 'Reynolds', 'u_meade u_seymour u_hardin'),
      ]),
      corps('III Corps, Army of the Potomac', 'Heintzelman', '', [
        div('1st Division', 'Kearny', 'u_robinson u_birney u_poe'),
        div('2nd Division', 'Hooker', 'u_grover u_ntaylor u_carr'),
      ]),
      corps('V Corps, Army of the Potomac', 'Porter', '', [
        div('1st Division', 'Butterfield', 'u_roberts u_weeks u_berdan'),
        div('2nd Division', 'Sykes', 'u_buchanan u_chapman u_warren'),
      ]),
      corps('IX Corps', 'Reno', '', [
        div('1st Division', 'Stevens', 'u_leasure'),
        div('2nd Division', 'Reno', 'u_nagle u_ferrero'),
      ]),
      corps('Reserve Corps', 'Sturgis', 'u_piatt'),
    ], { at: { x: 14, y: 5 } }),
    army('Army of Northern Virginia', 'R. E. Lee', '', [
      corps('Left Wing', 'Jackson', 'c_crutchfield c_signal c_ambulance', [
        div("Jackson's Division", 'Starke', 'c_baylor c_bjohnson c_ataliaferro c_starke'),
        div("Ewell's Division", 'Lawton', 'c_lawton c_trimble c_early c_forno'),
        div('Light Division', 'A. P. Hill', 'c_branch c_pender c_thomas c_gregg c_archer c_field'),
      ]),
      corps('Right Wing', 'Longstreet', 'c_walton c_sdlee', [
        div("R. H. Anderson's Division", 'R. H. Anderson', 'c_armistead c_mahone c_wright'),
        div("D. R. Jones's Division", 'D. R. Jones', 'c_benning c_gtanderson c_drayton'),
        div("Wilcox's Division", 'Wilcox', 'c_wilcox'),
        div("Hood's Division", 'Hood', 'c_wofford c_law c_evans'),
        div("Kemper's Division", 'Kemper', 'c_corse c_jenkins c_hunton'),
      ]),
      corps('Cavalry', 'Stuart', 'c_fitzlee c_pelham'),
    ], { at: 'away', next: { event: 'longstreet_arrives', leader: 'R. E. Lee', at: { x: 3, y: 10 } } }),
  ],

  'chantilly-1862': [
    army('Army of Virginia', 'Pope', '', [
      corps('IX Corps', 'Reno', 'u_ambulance', [
        div('1st Division', 'Stevens', 'u_79ny u_28ma u_50pa u_8mi u_100pa u_46ny u_benjamin'),
        div('2nd Division', 'Reno', 'u_21ma u_51ny u_51pa'),
      ]),
      corps('III Corps, Army of the Potomac', 'Heintzelman', '', [
        div('1st Division', 'Kearny', 'u_robinson u_poe u_1ny u_38ny u_40ny u_4me u_randolph'),
        div('2nd Division', 'Hooker', 'u_grover'),
      ], { at: 'away' }),
    ], { at: 'away' }),
    army('Army of Northern Virginia', 'R. E. Lee', '', [
      corps('Left Wing', 'Jackson', 'c_pelham c_fitzlee c_ambulance', [
        div("Ewell's Division", 'Lawton', 'c_hays c_trimble c_lawton c_early'),
        div('Light Division', 'A. P. Hill', 'c_branch c_field c_gregg c_thomas c_pender c_archer'),
        div("Jackson's Division", 'Starke', 'c_starke c_grigsby'),
      ], { at: { x: 10, y: 2 } }),
      corps('Right Wing', 'Longstreet', 'c_gtanderson', [], { at: 'away' }),
    ], { at: 'away' }),
  ],

  'antietam-1862': [
    army('Army of the Potomac', 'McClellan', 'u_ambulance1 u_signal u_engineers', [
      corps('I Corps', 'Hooker', '', [
        div('1st Division', 'Doubleday', 'u_patrick u_gibbon u_phelps u_2uss u_campbell'),
        div('2nd Division', 'Ricketts', 'u_duryee u_hartsuff'),
        div('3rd Division', 'Meade', 'u_magilton'),
      ]),
      corps('II Corps', 'Sumner', '', [
        div('1st Division', 'Richardson', 'u_caldwell u_meagher'),
        div('2nd Division', 'Sedgwick', 'u_dana u_gorman'),
        div('3rd Division', 'French', 'u_kimball u_weber'),
      ]),
      corps('VI Corps', 'Franklin', '', [div('2nd Division', 'W. F. Smith', 'u_irwin')], { at: 'away' }),
      corps('IX Corps', 'Burnside', '', [
        div('1st Division', 'Willcox', 'u_christ u_benjamin'),
        div('2nd Division', 'Sturgis', 'u_nagle u_ferrero'),
        div('3rd Division', 'Rodman', 'u_fairchild u_harland'),
      ]),
      corps('XII Corps', 'Mansfield', '', [
        div('1st Division', 'Williams', 'u_gordon u_crawford'),
        div('2nd Division', 'Greene', 'u_tyndale'),
      ]),
      div('Artillery Reserve', 'Hays', 'u_taft', { at: 'away' }),
      div('Cavalry Division', 'Pleasonton', 'u_farnsworth'),
    ], { at: { x: 20, y: 5 } }),
    army('Army of Northern Virginia', 'R. E. Lee', '', [
      corps("Jackson's Corps", 'Jackson', '', [
        div("Ewell's Division", 'Lawton', 'c_early c_douglass c_walker c_hays'),
        div("Jackson's Division", 'J. R. Jones', 'c_grigsby c_starke'),
        div('Light Division', 'A. P. Hill', 'c_gregg c_archer'),
        div("D. H. Hill's Division", 'D. H. Hill', 'c_rodes c_gbanderson c_ripley'),
      ]),
      corps("Longstreet's Corps", 'Longstreet', 'c_walton c_sdlee', [
        div("McLaws's Division", 'McLaws', 'c_kershaw c_barksdale'),
        div("R. H. Anderson's Division", 'R. H. Anderson', 'c_wright'),
        div("D. R. Jones's Division", 'D. R. Jones', 'c_kemper c_drayton c_garnett c_gtanderson c_toombs'),
        div("J. G. Walker's Division", 'J. G. Walker', 'c_ransom'),
        div("Hood's Division", 'Hood', 'c_wofford c_law'),
      ]),
      div('Cavalry Division', 'Stuart', 'c_pelham c_flee'),
    ], { at: { x: 4, y: 11 } }),
  ],

  'iuka-1862': [
    army('Army of the Tennessee', 'Grant', '', [
      corps('Left Wing', 'Ord', 'u_ord', [], { at: 'away' }),
      corps('Army of the Mississippi', 'Rosecrans', 'u_3mich', [
        div("Hamilton's Division", 'C. Hamilton', 'u_48in u_5ia u_4mn u_26mo u_16ia u_11ohio u_10ia u_17ia u_80oh u_10mo'),
        div("Stanley's Division", 'Stanley', 'u_11mo u_26il u_47il u_spoor u_39oh u_63oh'),
      ], { at: { x: 4, y: 12 } }),
    ], { at: 'away' }),
    army('Army of the West', 'Price', 'c_armstrong c_wirtadams c_wagons1 c_wagons2 c_wagons3 c_wagons4 c_wagons5 c_wagons6', [
      make(2)("Little's Division", 'Little', '', [
        make(1)("Hébert's Brigade", 'Hébert', 'c_3la c_3tx c_legion c_40ms c_14ark c_dawson', [], { until: 'little_falls' }),
        make(1)("Martin's Brigade", 'J. D. Martin', 'c_37al c_36ms c_37ms c_38ms'),
        make(1)("Gates's Brigade", 'Gates', 'c_2mo c_wade'),
      ], { at: { x: 13, y: 4 }, next: { event: 'little_falls', leader: 'Hébert' } }),
    ], { at: { x: 14, y: 3 } }),
  ],

  'corinth-1862': [
    army('Army of the Mississippi', 'Rosecrans', 'u_robinett u_williams u_engineers', [
      div('Second Division', 'Stanley', 'u_fuller u_mower'),
      div('Third Division', 'Hamilton', 'u_nbbuford u_sullivan u_dillon'),
      div('Second Division, Army of the Tennessee', 'Davies', 'u_hackleman u_oglesby u_baldwin u_dubois u_burke u_richardson'),
      div('Sixth Division, Army of the Tennessee', 'McKean', 'u_mcarthur u_oliver u_crocker u_hickenlooper'),
      div('Cavalry Division', 'Mizner', 'u_hatch u_lee'),
    ], { at: { x: 12, y: 9 } }),
    army('Army of West Tennessee', 'Van Dorn', '', [
      corps("Price's Corps", 'Price', 'c_armstrong c_hoxton', [
        div('First Division', 'Hébert', 'c_gates c_colbert c_green c_martin c_landis'),
        div("Maury's Division", 'Maury', 'c_moore c_phifer c_cabell c_stirman c_bledsoe'),
      ]),
      div('First Division, District of the Mississippi', 'Lovell', 'c_rust c_villepigue c_bowen c_watson c_dupiere c_wjackson'),
    ], { at: { x: 0, y: 1 } }),
  ],

  'perryville-1862': [
    army('Army of the Ohio', 'Buell', 'u_signal', [
      corps('I Corps', 'A. McCook', '', [
        div("Rousseau's Division", 'Rousseau', 'u_starkweather u_harris u_lytle u_bush u_loomis'),
        div("Jackson's Division", 'J. Jackson', 'u_terrill u_webster u_parsons u_harrisbat'),
      ]),
      corps('III Corps', 'Gilbert', 'u_gay', [
        div("Sheridan's Division", 'Sheridan', 'u_dmccook u_greusel u_laiboldt u_hescock'),
        div("Mitchell's Division", 'Mitchell', 'u_gooding u_carlin u_pinney'),
        div("Schoepf's Division", 'Schoepf', 'u_steedman u_fry'),
      ], { at: 'away' }),
    ], { at: 'away' }),
    army('Army of the Mississippi', 'Bragg', '', [
      corps('Right Wing', 'Polk', 'c_wharton', [
        div("Cheatham's Division", 'Cheatham', 'c_maney c_donelson c_stewart c_turner c_carnes'),
      ], { at: { x: 19, y: 3 } }),
      corps('Left Wing', 'Hardee', 'c_wheeler', [
        div("Anderson's Division", 'P. Anderson', 'c_jones c_brown c_adams c_powel c_lumsden c_slocomb'),
        div("Buckner's Division", 'Buckner', 'c_johnson c_cleburne c_wood c_liddell'),
      ], { at: 'away' }),
    ], { at: { x: 20, y: 10 } }),
  ],

  'prairie-grove-1862': [
    army('Army of the Frontier', 'Blunt', '', [
      div('1st Division', 'Blunt', 'u_wickersham u_weer u_cloud u_wattles u_rabb u_tenney'),
      div('2nd Division', 'Daniel Huston Jr.', 'u_jgclark u_dye u_mlharrison'),
      div('3rd Division', 'Francis J. Herron', 'u_orme u_bertram u_murphy u_ambulance u_foust u_mcnulta'),
    ], { at: 'away' }),
    army('First Corps, Trans-Mississippi Army', 'Thomas C. Hindman', 'c_ambulance', [
      div("Shoup's Division", 'Francis Shoup', 'c_fagan c_mcrae c_blocher c_west'),
      div("Frost's Division", 'Daniel M. Frost', 'c_parsons c_shaver c_tilden'),
      div("Marmaduke's Cavalry", 'Marmaduke', 'c_shelby c_macdonald c_bledsoe c_monroe'),
      div("Roane's Reserve", 'John S. Roane', 'c_roane'),
    ], { at: { x: 12, y: 11 } }),
  ],
  'fredericksburg-1862': [
    army('Army of the Potomac', 'Burnside', 'u_hunt u_engineers u_engineers2', [
      corps('II Corps', 'Couch', 'u_hazard u_ambulance2', [
        div('1st Division', 'Hancock', 'u_caldwell u_meagher u_zook'),
        div('2nd Division', 'Howard', 'u_sully u_owen u_hall'),
        div('3rd Division', 'French', 'u_kimball u_palmer u_andrews'),
      ]),
      corps('IX Corps', 'Willcox', 'u_hawkins', [div('2nd Division', 'Sturgis', 'u_nagle u_ferrero')]),
      corps('Center Grand Division', 'Hooker', '', [
        div('1st Division, III Corps', 'Birney', 'u_robinson u_ward u_berry'),
        div('1st Division, V Corps', 'Griffin', 'u_barnes u_sweitzer u_stockton'),
        div('3rd Division, V Corps', 'Humphreys', 'u_tyler u_allabach'),
      ]),
      corps('Left Grand Division', 'Franklin', 'u_torbert u_cake u_bayard', [
        corps('I Corps', 'Reynolds', 'u_wainwright u_ambulance1', [
          div('1st Division', 'Doubleday', 'u_phelps u_meredith'),
          div('2nd Division', 'Gibbon', 'u_root u_lyle u_taylor'),
          div('3rd Division', 'Meade', 'u_sinclair u_magilton u_cfjackson'),
        ]),
      ]),
    ], { at: 'away' }),
    army('Army of Northern Virginia', 'R. E. Lee', 'c_signal', [
      corps('First Corps', 'Longstreet', 'c_walton c_alexander', [
        div("McLaws's Division", 'McLaws', 'c_cobb c_kershaw c_barksdale c_riflemen c_riflemen2 c_semmes'),
        div("Ransom's Division", 'Ransom', 'c_ransom c_cooke'),
        div("R. H. Anderson's Division", 'R. H. Anderson', 'c_wilcox c_mahone'),
        div("Pickett's Division", 'Pickett', 'c_kemper c_jenkins'),
        div("Hood's Division", 'Hood', 'c_law c_robertson c_gtanderson'),
      ]),
      corps('Second Corps', 'Jackson', 'c_ambulance2', [
        div('Light Division', 'A. P. Hill', 'c_pender c_lane c_archer c_gregg c_brock c_thomas c_rlwalker'),
        div("Ewell's Division", 'Early', 'c_atkinson c_hoke c_jwalker'),
        div("Jackson's Division", 'Taliaferro', 'c_paxton'),
      ]),
      corps('Cavalry', 'Stuart', 'c_fitzlee c_pelham'),
    ], { at: { x: 5, y: 6 } }),
  ],

  'galveston-1863': [
    army('West Gulf Blockading Squadron, at Galveston', 'Renshaw', 'u_westfield u_harrietlane u_owasco u_clifton u_42mass', [], { at: ['u_westfield'] }),
    army('District of Texas', 'Magruder', 'c_cook c_texans1 c_texans2 c_strand c_wharves', [
      div('Cottonclads', 'Leon Smith', 'c_bayoucity c_neptune'),
    ], { at: { x: 9, y: 5 } }),
  ],

  'stones-river-1862': [
    army('XIV Corps', 'Rosecrans', 'u_morton u_pioneers u_ambulance', [
      corps('Right Wing', 'A. McCook', 'u_zahm', [
        div("Johnson's Division", 'R. Johnson', 'u_kirk u_willich u_baldwin'),
        div("Davis's Division", 'J. C. Davis', 'u_post u_carlin'),
        div("Sheridan's Division", 'Sheridan', 'u_schaefer u_sill u_roberts u_houghtaling'),
      ]),
      corps('Center', 'Thomas', 'u_walker', [
        div("Rousseau's Division", 'Rousseau', 'u_shepherd u_scribner u_loomis'),
        div("Negley's Division", 'Negley', 'u_miller u_stanley'),
      ]),
      corps('Left Wing', 'Crittenden', 'u_mendenhall', [
        div("Palmer's Division", 'J. Palmer', 'u_cruft u_hazen u_grose'),
        div("Wood's Division", 'T. Wood', 'u_wagner u_harker'),
        div("Van Cleve's Division", 'Van Cleve', 'u_sbeatty u_fyffe'),
      ]),
    ], { at: { x: 9, y: 3 } }),
    army('Army of Tennessee', 'Bragg', 'c_wharton c_ambulance', [
      corps("Hardee's Corps", 'Hardee', 'c_darden', [
        div("McCown's Division", 'McCown', 'c_ector c_rains c_mcnair'),
        div("Cleburne's Division", 'Cleburne', 'c_lpolk c_liddell c_johnson c_wood'),
        div("Breckinridge's Division", 'Breckinridge', 'c_hanson c_palmer c_adams c_cobb'),
      ]),
      corps("Polk's Corps", 'Polk', 'c_robertson', [
        div("Withers's Division", 'Withers', 'c_loomis c_manigault c_anderson c_chalmers'),
        div("Cheatham's Division", 'Cheatham', 'c_vaughan c_stewart c_donelson'),
      ], { at: { x: 13, y: 14 } }),
    ], { at: { x: 18, y: 12 } }),
  ],

  'chancellorsville-1863': [
    army('Army of the Potomac', 'Hooker', 'u_ambulance u_engineers', [
      corps('I Corps', 'Reynolds', '', [div('1st Division', 'Wadsworth', 'u_meredith'), div('2nd Division', 'Robinson', 'u_root')], { at: 'away' }),
      corps('II Corps', 'Couch', '', [
        div('1st Division', 'Hancock', 'u_caldwell u_zook u_meagher'),
        div('3rd Division', 'French', 'u_carroll'),
      ]),
      corps('III Corps', 'Sickles', 'u_randolph', [
        div('1st Division', 'Birney', 'u_graham u_ward u_hayman'),
        div('2nd Division', 'Berry', 'u_carr u_mott'),
        div('3rd Division', 'Whipple', 'u_franklin u_berdan'),
      ]),
      corps('V Corps', 'Meade', '', [div('1st Division', 'Griffin', 'u_mcquade'), div('2nd Division', 'Sykes', 'u_ayres')]),
      corps('XI Corps', 'Howard', '', [
        div('1st Division', 'Devens', 'u_mclean u_vongilsa'),
        div('2nd Division', 'von Steinwehr', 'u_buschbeck u_barlow'),
        div('3rd Division', 'Schurz', 'u_schimmel u_krzy u_dilger'),
      ]),
      corps('XII Corps', 'Slocum', 'u_best', [
        div('1st Division', 'Williams', 'u_ruger u_knipe'),
        div('2nd Division', 'Geary', 'u_greene u_candy'),
      ]),
      div('1st Cavalry Division', 'Pleasonton', 'u_huey u_martin'),
    ], { at: { x: 16, y: 5 } }),
    army('Army of Northern Virginia', 'R. E. Lee', '', [
      corps('I Corps', 'Longstreet, absent', '', [
        div("McLaws's Division", 'McLaws', 'c_kershaw c_semmes c_wofford c_cabell'),
        div("R. H. Anderson's Division", 'R. H. Anderson', 'c_mahone c_wright c_posey c_perry'),
        div("Hood's Division", 'Hood', 'c_law', { at: 'away' }),
      ], { at: 'away' }),
      corps('II Corps', 'Jackson', 'c_ambulance2', [
        div("A. P. Hill's Division", 'A. P. Hill', 'c_lane c_pender c_mcgowan c_heth c_archer c_pegram'),
        div("Rodes's Division", 'Rodes', 'c_blackford c_oneal c_doles c_iverson c_colquitt c_ramseur c_ga23'),
        div("Colston's Division", 'Colston', 'c_jones c_warren c_paxton c_nicholls'),
      ], { next: { event: 'jackson_shot', leader: 'Stuart' } }),
      div('Cavalry Division', 'Stuart', 'c_beckham'),
    ], { at: ['c_posey', 'c_wright', 'c_perry'] }),
  ],

  'vicksburg-1863': [
    army('Army of the Tennessee', 'Grant', '', [
      corps('Fifteenth Corps', 'Sherman', 'u_xvguns', [
        div('1st Division', 'Steele', 'u_thayer u_woods'),
        div('2nd Division', 'Blair', 'u_hope u_ewing u_gasmith u_tksmith'),
        div('3rd Division', 'Tuttle', 'u_mower'),
      ]),
      corps('Seventeenth Corps', 'McPherson', '', [
        div('3rd Division', 'Logan', 'u_jesmith u_jdstevenson u_leggett u_degolyer'),
        div('6th Division', 'McArthur', 'u_ransom'),
        div('7th Division', 'Quinby', 'u_sanborn u_boomer'),
      ]),
      corps('Thirteenth Corps', 'McClernand', 'u_xiiiguns', [
        div('9th Division', 'Osterhaus', 'u_keigwin u_lindsey'),
        div('10th Division', 'A. J. Smith', 'u_burbridge u_landram'),
        div('12th Division', 'Hovey', 'u_mcginnis'),
        div('14th Division', 'Carr', 'u_benton u_lawler'),
      ]),
    ]),
    army('Mississippi Squadron', 'D. D. Porter', 'u_fleet u_mortars'),
    army('Army of Vicksburg', 'Pemberton', 'c_river c_featherston c_engineers', [
      div("Smith's Division", 'M. L. Smith', 'c_vaughn c_baldwin c_shoup c_smithguns'),
      div("Forney's Division", 'Forney', 'c_36ms c_3la c_hebertguns c_moore c_2tx'),
      div("Stevenson's Division", 'C. L. Stevenson', 'c_sdlee c_cumming c_leeguns c_waul'),
      div("Bowen's Division", 'Bowen', 'c_cockrell c_green'),
    ]),
  ],
  'port-hudson-1863': [
    army('Army of the Gulf', 'Banks', 'u_engineers', [
      corps('Right Wing', 'Weitzel', 'u_thomas u_duryea', [
        div("Dwight's Brigades", 'Dwight', 'u_vanzandt u_guard1 u_guard3 u_ullmann'),
        div("Paine's Division", 'Paine', 'u_fearing u_gooding'),
      ]),
      div('4th Division', 'Grover', 'u_birge u_kimball u_closson'),
      div('1st Division', 'Augur', 'u_chapin u_dudley u_bainbridge u_obrien'),
      div('2nd Division', 'T. W. Sherman', 'u_dow u_nickerson u_barnes u_keith'),
      div('Cavalry Brigade', 'Grierson', 'u_grierson'),
    ], { at: { x: 21, y: 7 } }),
    corps('West Gulf Blockading Squadron', 'Farragut', 'u_hartford u_richmond u_mortars', [], { at: ['u_hartford'] }),
    army('Garrison of Port Hudson', 'Gardner', 'c_demoralizer c_river c_logan c_jgregg', [
      div('Left Wing', 'Steedman', 'c_shelby c_wingfield c_locke c_lyles c_johnson c_vaughan c_herod'),
      div('Center', 'Beall', 'c_provence c_edwards c_reid c_abbay'),
      div('Right Wing', 'Miles', 'c_brand c_whiteside c_chinn c_boone'),
    ], { at: { x: 9, y: 9 } }),
  ],

  'champion-hill-1863': [
    army('Army of the Tennessee', 'Grant', '', [
      corps('XIII Corps', 'McClernand', '', [
        div('9th Division', 'Osterhaus', 'u_garrard u_lindsey u_osterguns'),
        div('10th Division', 'A. J. Smith', 'u_burbridge u_landram u_ajguns'),
        div('12th Division', 'Hovey', 'u_mcginnis u_slack u_hoveyguns'),
        div('14th Division', 'Carr', 'u_benton u_lawler'),
      ]),
      corps('XV Corps', 'Sherman', '', [div('2nd Division', 'Blair', 'u_gasmith u_tksmith')]),
      corps('XVII Corps', 'McPherson', '', [
        div('3rd Division', 'Logan', 'u_jesmith u_leggett u_jdstevenson u_degolyer'),
        div('6th Division', 'McArthur', 'u_ransom'),
        div('7th Division', 'Crocker', 'u_sanborn u_holmes u_boomer u_dillon'),
      ]),
    ], { at: { x: 13, y: 2 } }),
    army('Army of Vicksburg', 'Pemberton', 'c_wadams c_waul c_engineers', [
      div("Stevenson's Division", 'C. L. Stevenson', 'c_sdlee c_cumming c_barton c_awreynolds c_corput c_waddell'),
      div("Bowen's Division", 'Bowen', 'c_cockrell c_green c_bowenguns'),
      div("Loring's Division", 'Loring', 'c_featherston c_buford c_tilghman c_cowan'),
    ], { at: { x: 9, y: 8 } }),
  ],

  'brandy-station-1863': [
    army('Cavalry Corps', 'Pleasonton', 'u_ambulance', [
      corps('Right wing', 'Buford', 'u_davis u_devin u_whiting u_ames u_robertson'),
      corps('Left wing', 'D. McM. Gregg', 'u_wyndham u_kilpatrick u_martin u_russell', [
        div('2nd Cavalry Division', 'Duffié', 'u_cesnola u_igregg'),
      ]),
    ], { at: ['u_ames'] }),
    army('Cavalry Division', 'Stuart', 'c_jones c_beckham c_whflee c_hampton c_robertson c_butler c_carter c_munford c_signal c_ambulance', [], { at: { x: 11, y: 7 } }),
  ],

  'gettysburg-1863': [
    army('Army of the Potomac', 'Meade', 'u_signal', [
      corps('I Corps', 'Reynolds', 'u_wainwright u_ambulance1', [
        div('1st Division', 'Wadsworth', 'u_meredith u_cutler'),
        div('2nd Division', 'Robinson', 'u_baxter'),
        div('3rd Division', 'Doubleday', 'u_stone u_stannard'),
        // Doubleday takes over when Reynolds falls on the first morning, and Newton on the second day
      ], { next: [{ event: 'reynolds_up', leader: 'Doubleday' }, { event: 'second_day', leader: 'Newton' }] }),
      corps('II Corps', 'Hancock', 'u_hazard u_ambulance2', [
        div('1st Division', 'Caldwell', 'u_kelly'),
        div('2nd Division', 'Gibbon', 'u_harrow u_webb'),
        div('3rd Division', 'Hays', 'u_hays'),
      ]),
      corps('III Corps', 'Sickles', '', [div('1st Division', 'Birney', 'u_ward u_graham u_berdan'), div('2nd Division', 'Humphreys', 'u_carr')]),
      corps('V Corps', 'Sykes', '', [div('1st Division', 'Barnes', 'u_vincent'), div('2nd Division', 'Ayres', 'u_day u_weed')]),
      corps('XI Corps', 'Howard', 'u_osborn', [
        div('1st Division', 'Barlow', 'u_ames'),
        div('2nd Division', 'von Steinwehr', 'u_smith'),
        div('3rd Division', 'Schurz', 'u_amsberg u_krzy'),
      ]),
      corps('XII Corps', 'Slocum', '', [div('1st Division', 'Ruger', 'u_mcdougall'), div('2nd Division', 'Geary', 'u_greene')]),
      corps('Cavalry Corps', 'Pleasonton', '', [div('1st Division', 'Buford', 'u_gamble u_devin u_calef')], { at: 'away' }),
      div('Artillery Reserve', 'Tyler', 'u_mcgilvery', { at: 'away' }),
    ], { at: { x: 14, y: 8 }, from: 'second_day' }),
    army('Army of Northern Virginia', 'R. E. Lee', '', [
      corps('I Corps', 'Longstreet', 'c_alexander', [
        div("McLaws's Division", 'McLaws', 'c_kershaw c_barksdale'),
        div("Pickett's Division", 'Pickett', 'c_garnett c_kemper c_armistead c_corse'),
        div("Hood's Division", 'Hood', 'c_robertson c_law c_benning c_dd_sharpshooters'),
      ]),
      corps('II Corps', 'Ewell', 'c_ambulance2', [
        div("Rodes's Division", 'Rodes', 'c_iverson c_daniel c_doles c_carter'),
        div("Early's Division", 'Early', 'c_gordon c_hays c_avery'),
        div("E. Johnson's Division", 'E. Johnson', 'c_nicholls c_steuart c_jones'),
      ]),
      corps('III Corps', 'A. P. Hill', 'c_pegram', [
        div("Heth's Division", 'Heth', 'c_archer c_davis c_pettigrew c_brock'),
        div("Pender's Division", 'Pender', 'c_scales c_perrin'),
        div("R. H. Anderson's Division", 'R. H. Anderson', 'c_wilcox c_wright'),
      ]),
    ], { at: { x: 7, y: 7 }, from: 'ewell_up' }),
  ],

  'fort-wagner-1863': [
    army('Department of the South', 'Gillmore', '', [
      make(2)('Troops on Morris Island', 'Seymour', 'u_siege1 u_siege2 u_mortars u_engineers', [
        make(1)('1st Brigade', 'George C. Strong', 'u_54right u_54left u_6ct u_48ny u_3nh u_9me u_76pa u_24ma'),
        make(1)('2nd Brigade', 'Haldimand S. Putnam', 'u_7nh u_62oh u_67oh u_100ny'),
      ]),
      div('South Atlantic Blockading Squadron', 'John A. Dahlgren', 'u_ironsides u_montauk'),
    ], { at: { x: 21, y: 9 } }),
    army('Battery Wagner', 'Taliaferro', '', [
      div('The garrison', 'Taliaferro', 'c_51nc c_51left c_charleston c_chreserve c_31nc c_1sc c_southface c_seaface c_creekguns'),
      div('Reinforcements from Charleston', 'Johnson Hagood', 'c_32ga'),
    ], { at: { x: 5, y: 7 } }),
  ],
  'chickamauga-1863': [
    army('Army of the Cumberland', 'Rosecrans', 'u_ambulance', [
      corps('XIV Corps', 'Thomas', 'u_church', [
        div('1st Division', 'Baird', 'u_scribner u_kingj'),
        div('2nd Division', 'Negley', 'u_stanley u_sirwell'),
        div('3rd Division', 'Brannan', 'u_vanderveer u_croxton'),
        div('4th Division', 'Reynolds', 'u_turchin u_wilder'),
      ]),
      corps('XX Corps', 'McCook', '', [
        div('1st Division', 'Davis', 'u_carlin u_heg'),
        div('2nd Division', 'R. W. Johnson', 'u_willich u_baldwin'),
        div('3rd Division', 'Sheridan', 'u_laiboldt u_lytle'),
      ]),
      corps('XXI Corps', 'Crittenden', 'u_mendenhall', [
        div('1st Division', 'Wood', 'u_harker u_buell'),
        div('2nd Division', 'Palmer', 'u_hazen u_grose'),
        div('3rd Division', 'Van Cleve', 'u_beatty'),
      ]),
      corps('Reserve Corps', 'Granger', '', [div('1st Division', 'Steedman', 'u_whitaker u_mitchell')]),
    ], { at: { x: 6, y: 10 }, until: 'rosecrans_leaves' }),
    army('Army of Tennessee', 'Bragg', 'c_ambulance', [
      corps("Polk's Corps", 'Polk', '', [
        div("Cheatham's Division", 'Cheatham', 'c_jackson c_smith'),
        div("Hindman's Division", 'Hindman', 'c_deas c_manigault'),
      ]),
      corps("D. H. Hill's Corps", 'D. H. Hill', '', [
        div("Cleburne's Division", 'Cleburne', 'c_wood c_lpolk c_deshler c_semple'),
        div("Breckinridge's Division", 'Breckinridge', 'c_stovall c_helm c_adams'),
      ]),
      corps("Buckner's Corps", 'Buckner', '', [
        div("Stewart's Division", 'Stewart', 'c_bate c_clayton c_eldridge'),
        div("Preston's Division", 'Preston', 'c_kelly c_gracie'),
      ]),
      corps("Longstreet's Corps", 'Hood', '', [
        div("Hood's Division", 'Law', 'c_sheffield c_robertson c_benning c_jenkins'),
        div("McLaws's Division", 'Kershaw', 'c_kershaw c_humphreys'),
        div("B. Johnson's Division", 'B. Johnson', 'c_fulton c_gregg'),
        // Hood is shot in the breakthrough, and Law, his senior brigadier, leads his men on
      ], { next: { event: 'breakthrough', leader: 'Law' } }),
      corps('Reserve Corps', 'W. H. T. Walker', '', [
        div("Liddell's Division", 'Liddell', 'c_govan c_walthall'),
        div("Gist's Division", 'Gist', 'c_wilson', { at: 'away' }),
      ]),
      corps('Cavalry Corps', 'Forrest', 'c_morton', [div("Pegram's Division", 'Pegram', 'c_davidson')]),
    ], { at: { x: 18, y: 12 } }),
  ],

  'chattanooga-1863': [
    army('Army of the Cumberland', 'Thomas', '', [
      corps('IV Corps', 'Granger', '', [
        div('2nd Division', 'Sheridan', 'u_harker u_wagner u_fsherman'),
        div('3rd Division', 'Wood', 'u_hazen u_willich u_beatty u_bridges'),
      ]),
      corps('XIV Corps', 'Palmer', '', [
        div('1st Division', 'R. W. Johnson', 'u_carlin u_stoughton'),
        div('3rd Division', 'Baird', 'u_vanderveer u_turchin u_phelps'),
      ]),
      corps('XI Corps', 'Howard', '', [div('2nd Division', 'von Steinwehr', 'u_buschbeck'), div('3rd Division', 'Schurz', 'u_hecker')]),
      corps("Hooker's Command", 'Hooker', 'u_pioneers', [
        div('2nd Division, XII Corps', 'Geary', 'u_cobham u_ireland'),
        div('1st Division, IV Corps', 'Cruft', 'u_whitaker'),
        div('1st Division, XV Corps', 'Osterhaus', 'u_woods u_williamson'),
      ]),
    ], { at: ['u_bridges'] }),
    army('Army of the Tennessee', 'Sherman', '', [
      corps('XV Corps', 'Blair', '', [
        div('2nd Division', 'M. L. Smith', 'u_lightburn u_callender'),
        div('4th Division', 'Ewing', 'u_corse u_loomis'),
      ]),
      div('2nd Division, XVII Corps', 'J. E. Smith', 'u_raum u_matthies'),
    ], { at: ['u_callender'] }),
    army('Army of Tennessee', 'Bragg', 'c_signal', [
      corps("Hardee's Corps", 'Hardee', '', [
        div("Cleburne's Division", 'Cleburne', 'c_smith c_govan c_lowrey c_swett'),
        div("Stevenson's Division", 'Stevenson', 'c_cumming c_pettus'),
        div("Cheatham's Division", 'Cheatham', 'c_jackson c_moore c_walthall'),
        div("W. H. T. Walker's Division", 'Gist', 'c_maney'),
      ]),
      corps("Breckinridge's Corps", 'Breckinridge', '', [
        div("Hindman's Division", 'Patton Anderson', 'c_deas c_manigault c_pickets'),
        div("Bate's Division", 'Bate', 'c_tyler c_finley c_cobb'),
        div("Stewart's Division", 'Stewart', 'c_strahl c_stovall c_gibson c_holtzclaw'),
      ]),
      div("Buckner's Division", 'B. Johnson', 'c_bjohnson'),
    ], { at: ['c_cobb'] }),
  ],

  'williamsport-1863': [
    army('Army of the Potomac', 'Meade', 'u_mendell', [
      corps('I Corps', 'Newton', '', [div('1st Division', 'Wadsworth', 'u_cutler'), div('2nd Division', 'J. C. Robinson', 'u_robinson')]),
      corps('II Corps', 'William Hays', '', [div('1st Division', 'Caldwell', 'u_caldwell'), div('3rd Division', 'Alexander Hays', 'u_ahays')]),
      corps('III Corps', 'William H. French', '', [div('1st Division', 'Birney', 'u_birney')]),
      corps('V Corps', 'Sykes', '', [div('1st Division', 'Griffin', 'u_griffin'), div('2nd Division', 'Ayres', 'u_ayres')]),
      corps('VI Corps', 'Sedgwick', 'u_viguns', [div('1st Division', 'Wright', 'u_wright'), div('2nd Division', 'Howe', 'u_howe'), div('3rd Division', 'Wheaton', 'u_wheaton')]),
      corps('XI Corps', 'Howard', '', [div('3rd Division', 'Schurz', 'u_schurz')]),
      corps('XII Corps', 'Slocum', '', [div('1st Division', 'A. S. Williams', 'u_williams'), div('2nd Division', 'Geary', 'u_geary')]),
      corps('Cavalry Corps', 'Pleasonton', '', [div('1st Division', 'Buford', 'u_gamble u_devin u_merritt'), div('3rd Division', 'Kilpatrick', 'u_custer u_richmond u_huey u_horse')], { at: 'away' }),
      div('Artillery Reserve', 'Tyler', 'u_reserve'),
      div('Militia', 'W. F. Smith', 'u_militia'),
    ], { at: { x: 21, y: 6 } }),
    army('Army of Northern Virginia', 'R. E. Lee', 'c_engineers', [
      corps('First Corps', 'Longstreet', 'c_firstguns c_pioneers1', [
        div("McLaws's Division", 'McLaws', 'c_kershaw c_wofford'),
        div("Hood's Division", 'Law', 'c_law c_benning'),
        div("Pickett's Division", 'Pickett', 'c_pickett c_corse'),
      ], { at: { x: 10, y: 10 } }),
      corps('Second Corps', 'Ewell', 'c_ewellguns c_harman', [div("Rodes's Division", 'Rodes', 'c_rodes'), div("Johnson's Division", 'Edward Johnson', 'c_johnson'), div("Early's Division", 'Early', 'c_early')], { at: { x: 9, y: 2 } }),
      corps('Third Corps', 'A. P. Hill', 'c_hillguns c_pioneers3', [
        div("Heth's Division", 'Heth', 'c_pettigrew c_brockenbrough'),
        div("Pender's Division", 'James H. Lane', 'c_lane'),
        div("Anderson's Division", 'R. H. Anderson', 'c_anderson'),
      ], { at: { x: 10, y: 6 } }),
      div('Cavalry', 'Stuart', 'c_fitzlee c_imboden c_wounded'),
    ], { at: { x: 9, y: 8 } }),
  ],

  'fort-sanders-1863': [
    army('Army of the Ohio', 'Burnside', 'u_poe', [
      corps('IX Corps', 'Robert B. Potter', '', [
        div('1st Division', 'Ferrero', 'u_79right u_79left u_17mi u_2mi u_29ma u_20mi u_100pa u_36ma', { at: { x: 9, y: 8 } }),
        div('Artillery at Fort Sanders', 'Samuel N. Benjamin', 'u_benjamin u_buckley'),
        div('2nd Division', 'John F. Hartranft', 'u_11nh'),
      ]),
    ], { at: { x: 18, y: 8 } }),
    army("Longstreet's Command", 'Longstreet', '', [
      make(2)("McLaws's Division", 'McLaws', 'c_3gass', [
        make(1)("Wofford's Brigade", 'Solon Z. Ruff', 'c_16ga c_18ga c_phillips c_cobb'),
        make(1)("Humphreys's Brigade", 'Benjamin G. Humphreys', 'c_13ms c_17ms c_18ms c_21ms'),
        make(1)("Bryan's Brigade", 'Goode Bryan', 'c_51ga c_53ga c_10ga'),
      ]),
      make(2)("Hood's Division", 'Micah Jenkins', '', [make(1)("Anderson's Brigade", 'William W. White', 'c_8ga c_11ga c_59ga')]),
      div("Buckner's Division", 'B. Johnson', 'c_gracie'),
      div('Artillery', 'Alexander', 'c_parker c_moody'),
    ], { at: { x: 0, y: 3 } }),
  ],
  'olustee-1864': [
    army('District of Florida', 'Seymour', 'u_hamilton u_langdon u_elder u_40ma u_metcalf u_ambulance', [
      make(1)("Hawley's Brigade", 'J. R. Hawley', 'u_7ct u_7nh u_8usct'),
      make(1)("Barton's Brigade", 'W. B. Barton', 'u_47ny u_48ny u_115ny'),
      make(1)("Montgomery's Brigade", 'James Montgomery', 'u_54ma u_35usct'),
    ], { at: { x: 17, y: 5 } }),
    army('District of East Florida', 'Finegan', 'c_4gacav c_2flcav c_ambulance', [
      make(1)("Colquitt's Brigade", 'Colquitt', 'c_19ga c_28ga c_6ga c_23ga c_27ga c_6fl c_gamble c_chatham'),
      make(1)("Harrison's Brigade", 'G. P. Harrison', 'c_64ga c_32ga c_1ga c_1fl c_bonaud c_guerard'),
    ], { at: { x: 1, y: 12 } }),
  ],

  'wilderness-1864': [
    army('Army of the Potomac', 'Meade', 'u_ambulance u_engineers', [
      corps('II Corps', 'Hancock', 'u_tidball', [
        div('1st Division', 'Barlow', 'u_miles u_brooke u_smyth'),
        div('2nd Division', 'Gibbon', 'u_webb u_carroll'),
        div('3rd Division', 'Birney', 'u_ward u_hays u_sharpshooters'),
        div('4th Division', 'Mott', 'u_mcallister'),
      ]),
      corps('V Corps', 'Warren', 'u_wainwright', [
        div('1st Division', 'Griffin', 'u_ayres u_bartlett'),
        div('2nd Division', 'Robinson', 'u_baxter'),
        div('3rd Division', 'Crawford', 'u_mccandless'),
        div('4th Division', 'Wadsworth', 'u_cutler u_stone u_rice', { next: { event: 'wet_blanket', leader: 'Cutler' } }),
      ]),
      corps('VI Corps', 'Sedgwick', '', [
        div('1st Division', 'Wright', 'u_upton u_russell u_shaler'),
        div('2nd Division', 'Getty', 'u_wheaton u_lagrant u_eustis'),
        div('3rd Division', 'Ricketts', 'u_seymour'),
      ]),
      corps('Cavalry Corps', 'Sheridan', '', [
        div('1st Division', 'Merritt', 'u_custer'),
        div('3rd Division', 'Wilson', 'u_hammond', { at: 'away' }),
      ], { at: 'away' }),
    ], { at: { x: 14, y: 5 } }),
    corps('IX Corps', 'Burnside', '', [
      div('1st Division', 'Stevenson', 'u_leasure'),
      div('2nd Division', 'Potter', 'u_sgriffin'),
      div('3rd Division', 'Willcox', 'u_hartranft'),
    ]),
    army('Army of Northern Virginia', 'R. E. Lee', 'c_ambulance', [
      corps('First Corps', 'Longstreet', '', [
        div("Field's Division", 'Field', 'c_gregg c_perryw c_gtanderson c_jenkins'),
        div("Kershaw's Division", 'Kershaw', 'c_henagan c_humphreys c_wofford'),
      ], { next: { event: 'longstreet_shot', leader: 'Field' } }),
      corps('Second Corps', 'Ewell', 'c_long', [
        div("Early's Division", 'Early', 'c_gordon c_pegram'),
        div("Johnson's Division", 'E. Johnson', 'c_walker c_stafford c_jones'),
        div("Rodes's Division", 'Rodes', 'c_battle c_blackford c_doles c_daniel c_ramseur c_rjohnston'),
      ]),
      corps('Third Corps', 'A. P. Hill', 'c_poague', [
        div("Heth's Division", 'Heth', 'c_cooke c_davis c_kirkland c_hwalker'),
        div("Wilcox's Division", 'Wilcox', 'c_lane c_scales c_mcgowan c_thomas'),
        div("Anderson's Division", 'R. H. Anderson', 'c_mahone c_perrin'),
      ]),
      corps('Cavalry Corps', 'Stuart', 'c_rosser', [], { at: 'away' }),
    ], { at: { x: 10, y: 10 } }),
  ],

  'spotsylvania-1864': [
    army('Army of the Potomac', 'Meade', 'u_ambulance', [
      corps('II Corps', 'Hancock', 'u_tidball u_coehorns', [
        div('1st Division', 'Barlow', 'u_miles u_brooke'),
        div('2nd Division', 'Gibbon', 'u_webb u_carroll'),
        div('3rd Division', 'Birney', 'u_ward u_crocker'),
      ]),
      corps('V Corps', 'Warren', 'u_wainwright', [
        div('1st Division', 'Griffin', 'u_ayres u_bartlett'),
        div('4th Division', 'Cutler', 'u_cutler'),
      ]),
      corps('VI Corps', 'Sedgwick', 'u_cowan', [
        div('1st Division', 'Wright', 'u_upton'),
        div('2nd Division', 'Neill', 'u_wheaton u_lagrant u_edwards'),
      ], { next: { event: 'elephant', leader: 'Wright' } }),
    ], { at: { x: 2, y: 1 } }),
    corps('IX Corps', 'Burnside', 'u_roemer', [
      div('1st Division', 'Stevenson', 'u_leasure'),
      div('2nd Division', 'Potter', 'u_curtin'),
      div('3rd Division', 'Willcox', 'u_hartranft'),
    ], { at: 'away' }),
    army('Army of Northern Virginia', 'Lee', 'c_flee c_ambulance c_engineers', [
      corps('First Corps', 'Anderson', 'c_haskell c_sharpshooters', [
        div("Kershaw's Division", 'Kershaw', 'c_henagan c_humphreys c_wofford'),
        div("Field's Division", 'Field', 'c_gregg c_bratton'),
      ]),
      corps('Second Corps', 'Ewell', 'c_page', [
        div("Rodes's Division", 'Rodes', 'c_doles c_daniel c_ramseur'),
        div("Johnson's Division", 'E. Johnson', 'c_walker c_witcher c_steuart'),
        div("Gordon's Division", 'Gordon', 'c_evans c_hoffman c_rjohnston'),
      ]),
      corps('Third Corps', 'Early', '', [
        div("Wilcox's Division", 'Wilcox', 'c_lane c_scales c_mcgowan'),
        div("Mahone's Division", 'Mahone', 'c_harris'),
      ], { at: { x: 14, y: 11 } }),
    ], { at: { x: 11, y: 10 } }),
  ],

  'new-market-1864': [
    army('Department of West Virginia', 'Sigel', 'u_signal', [
      make(2)('Infantry Division', 'Jeremiah C. Sullivan', '', [
        make(1)('1st Brigade', 'Augustus Moor', 'u_18ct u_28oh u_116oh u_123oh'),
        make(1)('2nd Brigade', 'Joseph Thoburn', 'u_34ma u_1wv u_54pa u_12wv'),
      ]),
      make(2)('Cavalry Division', 'Julius Stahel', '', [
        make(1)('1st Brigade', 'William B. Tibbits', 'u_tibbits'),
        make(1)('2nd Brigade', 'John E. Wynkoop', 'u_wynkoop'),
      ]),
      div('Artillery', 'Henry A. du Pont', 'u_dupont u_carlin u_snow u_kleiser u_ewing'),
    ], { at: { x: 6, y: 3 } }),
    army('Valley District', 'Breckinridge', '', [
      make(1)("Wharton's Brigade", 'Gabriel C. Wharton', 'c_51va c_62va c_30va c_missouri'),
      make(1)("Echols's Brigade", 'George S. Patton', 'c_22va c_23va c_26va'),
      make(1)('VMI Cadets', 'Scott Shipp', 'c_vmi'),
      make(1)("Imboden's Cavalry", 'John D. Imboden', 'c_18cav c_mcclanahan'),
      make(1)('Reserves', 'William H. Harman', 'c_reserves'),
      make(1)('Artillery', 'William McLaughlin', 'c_chapman c_blain'),
    ], { at: { x: 9, y: 14 } }),
  ],
  'resaca-1864': [
    army('Army of the Cumberland', 'Thomas', 'u_pontoniers', [
      corps('IV Corps', 'Howard', 'u_bridges', [
        div('2nd Division', 'John Newton', 'u_harker'),
        div('3rd Division', 'Thomas J. Wood', 'u_willich u_hazen'),
      ]),
      corps('XX Corps', 'Hooker', '', [
        div('1st Division', 'Alpheus S. Williams', 'u_knipe u_ruger u_robinson u_simonson'),
        div('2nd Division', 'Geary', 'u_candy u_buschbeck u_ireland'),
        div('3rd Division', 'Butterfield', 'u_ward u_coburn u_jwood'),
      ]),
      corps('XIV Corps', 'John M. Palmer', 'u_carlin', [], { at: 'away' }),
    ], { at: { x: 4, y: 0 } }),
    corps('XXIII Corps', 'Schofield', '', [div('1st Division', 'Alvin P. Hovey', 'u_mcquiston u_swaine')], { at: 'away' }),
    army('Army of Tennessee', 'J. E. Johnston', 'c_engineers', [
      corps("Hood's Corps", 'Hood', 'c_eldridge', [
        div("Hindman's Division", 'Thomas C. Hindman', 'c_deas c_manigault c_tucker c_walthall'),
        div("Stevenson's Division", 'Carter Stevenson', 'c_corput c_brown c_awreynolds c_cumming c_pettus'),
        div("Stewart's Division", 'Alexander P. Stewart', 'c_clayton c_stovall c_baker c_gibson'),
      ]),
      corps("Hardee's Corps", 'Hardee', '', [
        div("Cleburne's Division", 'Cleburne', 'c_lepolk c_lowrey'),
        div("Cheatham's Division", 'Cheatham', 'c_maney'),
        div("Walker's Division", 'William H. T. Walker', 'c_jkjackson'),
      ]),
      corps("Polk's Corps", 'Leonidas Polk', '', [div("Loring's Division", 'Loring', 'c_featherston')], { at: { x: 8, y: 13 } }),
    ], { at: { x: 12, y: 13 } }),
  ],
  'cold-harbor-1864': [
    army('Army of the Potomac', 'Meade', '', [
      corps('II Corps', 'Hancock', 'u_tidball u_sharpshooters u_coehorns', [
        div('1st Division', 'Barlow', 'u_miles u_brooke u_byrnes'),
        div('2nd Division', 'Gibbon', 'u_mckeen u_tyler u_smyth'),
      ], { at: { x: 22, y: 12 } }),
      corps('VI Corps', 'Wright', 'u_tompkins', [
        div('1st Division', 'D. Russell', 'u_upton u_penrose'),
        div('2nd Division', 'Neill', 'u_lagrant u_wheaton'),
        div('3rd Division', 'Ricketts', 'u_truex u_bfsmith'),
      ]),
      corps('Cavalry Corps', 'Sheridan', '', [div('1st Division', 'Torbert', 'u_merritt u_custer')]),
    ], { at: { x: 22, y: 6 } }),
    corps('XVIII Corps', 'W. F. Smith', 'u_elder', [
      div('1st Division', 'W. Brooks', 'u_burnham u_henry'),
      div('2nd Division', 'Martindale', 'u_stannard u_stedman'),
      div('3rd Division', 'Devens', 'u_drake'),
    ], { at: { x: 22, y: 3 } }),
    army('Army of Northern Virginia', 'Lee', 'c_flee c_engineers', [
      corps('First Corps', 'Anderson', 'c_cabell c_sharpshooters', [
        div("Kershaw's Division", 'Kershaw', 'c_keitt c_wofford c_bryan c_humphreys'),
        div("Field's Division", 'Field', 'c_gtanderson c_law c_gregg'),
        div("Pickett's Division", 'Pickett', 'c_hunton'),
      ]),
      corps('Third Corps', 'A. P. Hill', '', [
        div("Mahone's Division", 'Mahone', 'c_finegan'),
        div("Wilcox's Division", 'Wilcox', 'c_lane'),
      ], { at: 'away' }),
      div("Hoke's Division", 'Hoke', 'c_clingman c_colquitt c_hagood c_martin c_read'),
      div("Breckinridge's Division", 'Breckinridge', 'c_echols c_wharton c_king'),
    ], { at: { x: 5, y: 6 } }),
  ],

  'crater-1864': [
    army('Army of the Potomac', 'Meade', '', [
      corps('IX Corps', 'Burnside', 'u_monroe u_abbot u_ambulance', [
        div('1st Division', 'Ledlie', 'u_marshall u_bartlett'),
        div('2nd Division', 'Potter', 'u_48th u_griffin u_bliss'),
        div('3rd Division', 'Willcox', 'u_hartranft u_humphrey u_michigan'),
        div('4th Division, U.S. Colored Troops', 'Ferrero', 'u_sigfried u_hgthomas'),
      ], { at: { x: 18, y: 6 } }),
    ], { at: { x: 21, y: 7 } }),
    corps('X and XVIII Corps', 'Ord', '', [div("Turner's Division", 'Turner', 'u_bell'), div("Ames's Division", 'Ames', 'u_ames')], { at: 'away' }),
    army('Petersburg Defenses', 'Lee', 'c_haskell c_lamkin', [
      div("Johnson's Division", 'B. Johnson', 'c_18sc c_22sc c_elliott c_ransom c_wise c_pegrambat c_wright c_davidson'),
      div("Mahone's Division", 'Mahone', 'c_ambulance c_weisiger c_hall c_sanders c_harris'),
    ], { at: { x: 5, y: 9 } }),
  ],

  'petersburg-1864': [
    army('Army of the James', 'Butler', '', [
      corps('XVIII Corps', 'W. F. Smith', 'u_follett u_ambulance', [
        div('1st Division', 'W. Brooks', 'u_marston u_burnham u_henry'),
        div('2nd Division', 'Martindale', 'u_stannard u_stedman'),
        div('3rd Division', 'Edward W. Hinks', 'u_duncan u_holman u_james'),
      ], { at: { x: 21, y: 3 } }),
      div("Ames's Division", 'Ames', 'u_curtis'),
      div('Cavalry Division', 'August Kautz', 'u_mix u_spear'),
    ], { at: 'away' }),
    corps('II Corps', 'Hancock', '', [div('3rd Division', 'D. Birney', 'u_egan u_mott')], { at: { x: 21, y: 8 } }),
    army('Defenses of Petersburg', 'Beauregard', 'c_jgmartin c_ambulance', [
      div("Wise's Brigade and others", 'Henry A. Wise', 'c_26va c_sturdivant c_64ga c_46va c_martin c_34va c_23sc c_archer c_hospital'),
      div("Dearing's Cavalry", 'James Dearing', 'c_dearing c_graham'),
      div("Hoke's Division", 'Hoke', 'c_hagood c_colquitt c_clingman'),
    ], { at: { x: 1, y: 5 } }),
  ],
  'kennesaw-1864': [
    army('Army of the Tennessee', 'McPherson', 'u_66il', [
      corps('XV Corps', 'Logan', 'u_xvguns', [
        div('2nd Division', 'M. L. Smith', 'u_gsmith u_lightburn'),
        div('4th Division', 'Harrow', 'u_walcutt'),
      ]),
      corps('XVII Corps', 'Blair', '', [div('3rd Division', 'Leggett', 'u_force u_scott')]),
    ], { at: { x: 6, y: 3 } }),
    army('Army of the Cumberland', 'Thomas', '', [
      corps('IV Corps', 'Howard', 'u_bridges', [
        div('1st Division', 'Stanley', 'u_kirby u_grose u_jetaylor'),
        div('2nd Division', 'Newton', 'u_wagner u_harker u_kimball'),
      ]),
      corps('XIV Corps', 'Palmer', '', [div('2nd Division', 'Davis', 'u_mccook u_mitchell u_morgan u_barnett')]),
      corps('XX Corps', 'Hooker', '', [div('2nd Division', 'Geary', 'u_candy u_phjones')]),
    ], { at: { x: 4, y: 9 } }),
    army('Army of Tennessee', 'J. E. Johnston', 'c_signal', [
      corps("Polk's Corps", 'Loring', '', [
        div("Loring's Division", 'Featherston', 'c_adams c_tscott c_featherston'),
        div("French's Division", 'French', 'c_ector c_sears c_cockrell c_guibor'),
      ]),
      corps("Hardee's Corps", 'Hardee', '', [
        div("Walker's Division", 'Walker', 'c_mercer c_gist c_stevens'),
        div("Cleburne's Division", 'Cleburne', 'c_lowrey c_govan c_granbury'),
        div("Cheatham's Division", 'Cheatham', 'c_vaughan c_maney c_angleguns c_carter c_strahl'),
      ]),
    ], { at: { x: 16, y: 6 } }),
  ],
  'monocacy-1864': [
    army('Middle Department', 'Lew Wallace', '', [
      make(2)('Third Division, VI Corps', 'James B. Ricketts', '', [
        make(1)('1st Brigade', 'William S. Truex', 'u_10vt u_14nj u_87pa u_151ny u_davis u_67pa'),
        make(1)('2nd Brigade', 'Matthew R. McClennan', 'u_9nyha u_110oh u_138pa u_bridge'),
      ]),
      make(1)('1st Brigade, VIII Corps', 'Erastus B. Tyler', 'u_149oh u_11md u_3md'),
      make(1)('Artillery', 'Frederick W. Alexander', 'u_alexander u_howitzer'),
      make(1)('Cavalry', 'David R. Clendenin', 'u_8il'),
    ], { at: { x: 13, y: 8 } }),
    army('Army of the Valley', 'Early', '', [
      div("Gordon's Division", 'Gordon', 'c_evans c_york c_terry'),
      div("Ramseur's Division", 'Ramseur', 'c_rjohnston c_lilley c_lewis'),
      div("Rodes's Division", 'Rodes', 'c_cook c_cox'),
      div("Breckinridge's Division", 'John Echols', 'c_wharton'),
      make(1)("McCausland's Cavalry", 'John McCausland', 'c_14cav c_17cav'),
      make(1)('Artillery', 'Armistead L. Long', 'c_nelson c_mclaughlin'),
    ], { at: { x: 5, y: 2 } }),
  ],
  'atlanta-1864': [
    army('Army of the Tennessee', 'McPherson', 'u_ambulance u_engineers', [
      corps('XV Corps', 'Logan', 'u_degress', [
        div('1st Division', 'C. R. Woods', 'u_msmith u_williamson u_wangelin'),
        div('2nd Division', 'M. L. Smith', 'u_lightburn u_martin', { next: { event: 'mcpherson_killed', leader: 'Lightburn' } }),
        div('4th Division', 'Harrow', 'u_williams u_walcutt u_oliver'),
      ], { next: { event: 'mcpherson_killed', leader: 'M. L. Smith' } }),
      corps('XVI Corps', 'Dodge', 'u_laird', [
        div('2nd Division', 'Sweeny', 'u_rice u_mersey'),
        div('4th Division', 'Fuller', 'u_morrill u_sprague'),
      ]),
      corps('XVII Corps', 'Blair', '', [
        div('3rd Division', 'Leggett', 'u_force u_scott u_malloy u_leggettguns'),
        div('4th Division', 'Giles Smith', 'u_potts u_hall'),
      ]),
    ], { at: { x: 11, y: 6 }, next: { event: 'mcpherson_killed', leader: 'Logan', at: { x: 10, y: 5 } } }),
    corps('XXIII Corps', 'Schofield', 'u_reilly u_barter', [], { at: 'away' }),
    army('Army of Tennessee', 'Hood', 'c_militia c_ambulance', [
      corps("Hardee's Corps", 'Hardee', 'c_msmith', [
        div("Bate's Division", 'Bate', 'c_lewis c_finley c_tbsmith'),
        div("Walker's Division", 'Walker', 'c_gist c_mercer c_stevens', { next: { event: 'hardee_attacks', leader: 'Mercer' } }),
        div("Cleburne's Division", 'Cleburne', 'c_govan c_lowrey c_jasmith'),
        div("Cheatham's Division", 'Maney', 'c_maney c_strahl c_magevney c_carter'),
      ]),
      corps("Hood's old Corps", 'Cheatham', 'c_beckham', [
        div("Stevenson's Division", 'Stevenson', 'c_palmer c_cumming c_pettus'),
        div("Hindman's Division", 'J. C. Brown', 'c_coltart c_manigault c_sharp c_benton'),
        div("Clayton's Division", 'Clayton', 'c_stovall c_higley'),
      ]),
      corps('Cavalry Corps', 'Wheeler', 'c_allen c_iverson'),
    ], { at: { x: 2, y: 8 } }),
  ],

  'mobile-bay-1864': [
    army('West Gulf Blockading Squadron', 'Farragut', 'u_hartford u_brooklyn u_richmond u_lackawanna u_monongahela u_oneida', [
      div('Monitors', 'Craven', 'u_tecumseh u_manhattan u_chickasaw'),
      div('Troops on Dauphin Island', 'Granger', 'u_granger1 u_granger2'),
    ], { at: ['u_hartford'] }),
    army('Defenses of Mobile Bay', 'Buchanan', 'c_tennessee c_selma c_gaines c_morgan', [
      div('Forts', 'Page', 'c_morgan1 c_morgan2 c_morgan3 c_gaines1 c_gaines2 c_sand'),
    ], { at: ['c_tennessee'] }),
  ],

  'jonesborough-1864': [
    army('Army of the Cumberland', 'Thomas', '', [
      corps('XIV Corps', 'Jefferson C. Davis', '', [
        div('1st Division', 'William P. Carlin', 'u_edie u_moore u_mtaylor u_prescott'),
        div('2nd Division', 'James D. Morgan', 'u_lum u_mitchell u_dilworth u_barnett'),
        div('3rd Division', 'Baird', 'u_este u_walker u_gleason'),
      ]),
      corps('IV Corps', 'Stanley', '', [
        div('1st Division', 'Kimball', 'u_kirby u_jtaylor u_grose'),
        div('2nd Division', 'John Newton', 'u_opdycke u_wagner'),
      ]),
    ], { at: { x: 4, y: -1 } }),
    army('Army of the Tennessee', 'Howard', '', [
      corps('XV Corps', 'Logan', 'u_degress', [
        div('2nd Division', 'Hazen', 'u_tjones'),
        div('4th Division', 'William Harrow', 'u_oliver u_walcutt'),
      ]),
    ], { at: { x: 0, y: 11 } }),
    army('Army of Tennessee', 'Hood', '', [
      corps("Hardee's Corps", 'Hardee', 'c_hoxton', [
        div("Cleburne's Division", 'Mark P. Lowrey', 'c_govan c_granbury c_lowrey c_mercer c_angleguns'),
        div("Bate's Division", 'John C. Brown', 'c_lewis c_tbsmith c_hrjackson c_finley'),
        div("Cheatham's Division", 'John C. Carter', 'c_vaughan c_maney c_carter c_strahl c_gist'),
      ]),
      corps("Lee's Corps", 'Stephen D. Lee', 'c_pettus', [], { at: 'away' }),
    ], { at: 'away' }),
  ],
  'third-winchester-1864': [
    army('Army of the Shenandoah', 'Sheridan', '', [
      corps('VI Corps', 'Wright', 'u_tompkins', [
        div('1st Division', 'D. Russell', 'u_edwards u_upton'),
        div('2nd Division', 'Getty', 'u_wheaton u_warner'),
        div('3rd Division', 'Ricketts', 'u_emerson u_keifer'),
      ]),
      corps('XIX Corps', 'Emory', '', [
        div('1st Division', 'William Dwight', 'u_beal u_mcmillan'),
        div('2nd Division', 'Cuvier Grover', 'u_sharpe u_birge u_molineux u_shunk'),
      ]),
      corps('Army of West Virginia', 'Crook', 'u_dupont', [
        div('1st Division', 'Joseph Thoburn', 'u_wells u_tharris'),
        div('2nd Division', 'Isaac Duval', 'u_hayes u_ddjohnson'),
      ]),
      corps('Cavalry Corps', 'Torbert', 'u_horse', [
        div('1st Division', 'Merritt', 'u_custer u_devin u_lowell'),
        div('2nd Division', 'William W. Averell', 'u_schoonmaker'),
        div('3rd Division', 'James H. Wilson', 'u_mcintosh u_chapman'),
      ]),
    ], { at: { x: 20, y: 8 } }),
    army('Army of the Valley', 'Early', '', [
      div("Ramseur's Division", 'Ramseur', 'c_rdjohnston c_pegram c_godwin c_nelson'),
      div("Gordon's Division", 'Gordon', 'c_atkinson c_terry c_york c_braxton'),
      div("Rodes's Division", 'Rodes', 'c_battle c_grimes c_cook'),
      div("Wharton's Division", 'Gabriel C. Wharton', 'c_patton c_forsberg'),
      div("Kershaw's Division", 'Kershaw', 'c_conner'),
      corps('Cavalry', 'Fitz Lee', 'c_wickham c_breathed c_bjohnson c_payne', []),
    ], { at: { x: 5, y: 9 } }),
  ],
  'cedar-creek-1864': [
    army('Army of the Shenandoah', 'Wright', '', [
      corps('VI Corps', 'Ricketts', 'u_tompkins', [
        div('1st Division', 'Wheaton', 'u_penrose u_hamblin u_edwards'),
        div('2nd Division', 'Getty', 'u_warner u_lagrant u_bidwell'),
        div('3rd Division', 'Keifer', 'u_ball u_emerson'),
      ], { next: { event: 'glory_enough', leader: 'Getty' } }),
      corps('XIX Corps', 'Emory', 'u_bradbury', [
        div('1st Division', 'McMillan', 'u_davis u_thomas u_currie'),
        div('2nd Division', 'Grover', 'u_birge u_molineux u_macauley u_shunk'),
      ]),
      corps('VIII Corps', 'Crook', 'u_dupont u_rallied', [
        div('1st Division', 'Thoburn', 'u_wildes u_harris'),
        div('2nd Division', 'Hayes', 'u_devol u_coates'),
        div('Provisional Division', 'Kitching', 'u_kitching'),
      ]),
      corps('Cavalry Corps', 'Torbert', 'u_spera u_horse', [
        div('1st Division', 'Merritt', 'u_kidd u_devin u_lowell'),
        div('3rd Division', 'Custer', 'u_pennington u_wells'),
      ]),
    ], { next: { event: 'sheridans_ride', leader: 'Sheridan', at: { x: 15, y: 1 } } }),
    army('Army of the Valley', 'Early', 'c_carter c_nelson c_signal', [
      corps("Gordon's column", 'Gordon', 'c_payne', [
        div("Gordon's Division", 'Evans', 'c_evans c_peck c_terry'),
        div("Ramseur's Division", 'Ramseur', 'c_battle c_grimes c_cook c_cox', { next: { event: 'ramseur_stands', leader: 'Grimes' } }),
        div("Pegram's Division", 'Pegram', 'c_hoffman c_rjohnston c_wtdavis'),
      ]),
      div("Kershaw's Division", 'Kershaw', 'c_simms c_goggin c_moody c_sanders'),
      div("Wharton's Division", 'Wharton', 'c_wharton c_smitht c_read'),
      div('Cavalry Division', 'Rosser', 'c_wickham c_funsten c_thomson'),
    ], { at: { x: 4, y: 13 } }),
  ],

  'westport-1864': [
    army('Army of the Border', 'Curtis', 'u_dodge', [
      div('1st Division', 'Blunt', 'u_jennison u_moonlight u_ford u_mclain u_blair'),
      div('Kansas State Militia', 'George W. Dietzler', 'u_dietzler u_grant u_fishback'),
    ], { at: { x: 9, y: 0 } }),
    corps('Cavalry, Department of the Missouri', 'Pleasonton', 'u_phillips u_winslow u_thurber u_sanborn u_mcneil', [], { at: 'away' }),
    army('Army of Missouri', 'Price', 'c_tyler', [
      div("Shelby's Division", 'Shelby', 'c_thompson c_jackman c_slayback c_collins c_dhunter'),
      div("Fagan's Division", 'Fagan', 'c_slemons c_dobbin c_mccray c_cabell'),
      div("Marmaduke's Division", 'Marmaduke', 'c_clark c_freeman c_pratt'),
    ], { at: { x: 9, y: 13 } }),
  ],
  'franklin-1864': [
    army('Army of the Ohio', 'Schofield', 'u_engineers', [
      corps('IV Corps', 'Stanley', 'u_bridges', [
        div('1st Division', 'Kimball', 'u_kirby u_whitaker u_grose'),
        div('2nd Division', 'Wagner', 'u_opdycke u_lane u_conrad'),
        div('3rd Division', 'T. Wood', 'u_post'),
      ], { at: { x: 10, y: 3 } }),
      corps('XXIII Corps', 'Cox', 'u_scovill u_canby', [
        div('2nd Division', 'Ruger', 'u_moore u_strickland'),
        div('3rd Division', 'Reilly', 'u_reilly u_white u_casement u_stiles'),
      ]),
      corps('Cavalry Corps', 'Wilson', '', [
        div('1st Division', 'McCook', 'u_croxton'),
        div('5th Division', 'Hatch', 'u_stewart u_coon'),
      ]),
    ], { at: { x: 19, y: 6 } }),
    army('Army of Tennessee', 'Hood', '', [
      corps("Cheatham's Corps", 'Cheatham', 'c_hoxton', [
        div("Cleburne's Division", 'Cleburne', 'c_govan c_granbury c_lowrey c_jasmith'),
        div("Brown's Division", 'J. Brown', 'c_gist c_gordon c_strahl c_carter'),
        div("Bate's Division", 'Bate', 'c_tbsmith c_bullock c_hrjackson'),
      ]),
      corps("Stewart's Corps", 'A. P. Stewart', 'c_truehart', [
        div("Loring's Division", 'Loring', 'c_featherston c_adams c_scott'),
        div("French's Division", 'French', 'c_cockrell c_sears'),
        div("Walthall's Division", 'Walthall', 'c_quarles c_shelley c_reynolds'),
      ]),
      corps("Lee's Corps", 'S. D. Lee', '', [div("Johnson's Division", 'E. Johnson', 'c_deas c_manigault c_sharp c_brantley')], { at: 'away' }),
      corps('Cavalry Corps', 'Forrest', 'c_buford c_whjackson c_chalmers c_morton'),
    ], { at: { x: 9, y: 15 } }),
  ],

  'nashville-1864': [
    army('the army at Nashville', 'Thomas', '', [
      corps('IV Corps', 'T. Wood', 'u_goodspeed', [
        div('1st Division', 'Kimball', 'u_kirby'),
        div('2nd Division', 'Elliott', 'u_opdycke'),
        div('3rd Division', 'Beatty', 'u_streight u_post u_knefler'),
      ]),
      corps('XXIII Corps', 'Schofield', '', [
        div('2nd Division', 'Couch', 'u_cooper u_mehringer'),
        div('3rd Division', 'Cox', 'u_doolittle u_stiles u_casement'),
      ]),
      corps('Detachment, Army of the Tennessee', 'A. J. Smith', 'u_reed', [
        div('1st Division', 'McArthur', 'u_mcmillen u_hubbard u_hill'),
        div('2nd Division', 'Garrard', 'u_gilbert'),
      ]),
      corps('District of the Etowah', 'Steedman', 'u_morgan u_thompson u_grosvenor'),
      corps('Cavalry Corps', 'Wilson', 'u_horse', [
        div('1st Division', 'Croxton', 'u_croxton'),
        div('5th Division', 'Hatch', 'u_coon u_stewart'),
        div('7th Division', 'Knipe', 'u_hammond'),
      ]),
    ], { at: { x: 10, y: -1 } }),
    army('Army of Tennessee', 'Hood', '', [
      corps("Cheatham's Corps", 'Cheatham', 'c_hoxton', [
        div("Cleburne's Division", 'J. A. Smith', 'c_houghton c_govan c_lowrey'),
        div("Brown's Division", 'Lowrey', 'c_field c_watters'),
        div("Bate's Division", 'Bate', 'c_tbsmith c_lash'),
      ]),
      corps("Lee's Corps", 'S. D. Lee', '', [
        div("Johnson's Division", 'E. Johnson', 'c_deas c_manigault'),
        div("Stevenson's Division", 'Stevenson', 'c_pettus'),
        div("Clayton's Division", 'Clayton', 'c_stovall c_holtzclaw c_gibson'),
      ]),
      corps("Stewart's Corps", 'A. P. Stewart', 'c_tarrant c_lumsden c_engineers', [
        div("Loring's Division", 'Loring', 'c_featherston c_lowry'),
        div("Walthall's Division", 'Walthall', 'c_shelley c_reynolds c_sears c_coleman c_flournoy'),
      ]),
      corps('Cavalry Corps', 'Forrest', '', [div("Chalmers's Division", 'Chalmers', 'c_rucker')], { at: 'away' }),
    ], { at: { x: 12, y: 15 } }),
  ],
  'fort-fisher-1865': [
    army('Fort Fisher Expedition', 'Alfred H. Terry', '', [
      make(2)('2nd Division, XXIV Corps', 'Ames', '', [
        make(1)('1st Brigade', 'Newton Martin Curtis', 'u_117ny u_60sharps u_engineers u_142ny u_112ny u_16nyha'),
        make(1)('2nd Brigade', 'Galusha Pennypacker', 'u_97pa u_203pa u_47ny'),
        make(1)('3rd Brigade', 'Louis Bell', 'u_169ny u_13in u_4nh'),
      ]),
      div("Abbott's Command", 'Joseph C. Abbott', 'u_7nh u_6ct u_27usct'),
      div('North Atlantic Blockading Squadron', 'David D. Porter', 'u_ironsides u_monadnock u_wabash u_brooklyn u_sailors u_marines'),
    ], { at: { x: 1, y: 8 } }),
    army('District of Cape Fear', 'Whiting', '', [
      div('The garrison', 'William Lamb', 'c_36nc c_40nc c_1ncbn c_13nc c_landguns c_bastion c_10nc c_seaguns c_mound c_25sc'),
      div('Confederate Navy and Marines', 'Robert F. Chapman', 'c_buchanan c_cmarines'),
      div("From Hagood's Brigade", 'Robert F. Graham', 'c_21sc'),
    ], { at: { x: 15, y: 6 } }),
  ],
  'bentonville-1865': [
    army("Sherman's army", 'Sherman', '', [
      corps('Army of Georgia', 'Slocum', '', [
        corps('XIV Corps', 'J. C. Davis', 'u_houghtaling', [
          div('1st Division', 'Carlin', 'u_hobart u_buell u_miles'),
          div('2nd Division', 'J. D. Morgan', 'u_vandever u_mitchell u_fearing'),
          div('3rd Division', 'Baird', 'u_hunter'),
        ]),
        corps('XX Corps', 'Williams', 'u_webb', [
          div('1st Division', 'N. Jackson', 'u_selfridge u_hawley u_robinson'),
          div('3rd Division', 'Ward', 'u_case u_dustin u_cogswell'),
        ]),
      ]),
      div('Cavalry Division', 'Kilpatrick', 'u_atkins'),
    ], { at: 'away' }),
    army('Army of the South', 'J. E. Johnston', '', [
      corps('Army of Tennessee', 'A. P. Stewart', '', [
        div("Stewart's Corps", 'Walthall', 'c_loring c_walthall'),
        div("Lee's Corps", 'D. H. Hill', 'c_palmer c_pettus c_clayton'),
        div("Cheatham's Corps", 'Bate', 'c_smith c_kenan c_field'),
      ]),
      corps("Bragg's command", 'Bragg', 'c_starr', [
        div("Hoke's Division", 'Hoke', 'c_kirkland c_devane c_zachry c_hagood c_nethercutt'),
      ]),
      corps("Hardee's Corps", 'Hardee', '', [
        div("Taliaferro's Division", 'Taliaferro', 'c_elliott c_butler'),
        div("McLaws's Division", 'McLaws', 'c_kennedy c_harrison'),
      ]),
      corps('Cavalry', 'Hampton', 'c_law c_earle'),
    ], { at: { x: 15, y: 1 } }),
  ],

  'five-forks-1865': [
    army('Army of the Shenandoah', 'Sheridan', '', [
      corps('V Corps', 'Warren', 'u_ambulance', [
        div('1st Division', 'Griffin', 'u_bartlett u_chamberlain u_gregory', { next: { event: 'warren_relieved', leader: 'Bartlett' } }),
        div('2nd Division', 'Ayres', 'u_winthrop u_gwyn u_bowerman'),
        div('3rd Division', 'Crawford', 'u_coulter u_kellogg u_baxter'),
      ], { next: { event: 'warren_relieved', leader: 'Griffin' } }),
      corps('Cavalry Corps', 'Merritt', 'u_horse', [
        div('1st Division', 'Devin', 'u_stagg u_fitzhugh u_gibbs'),
        div('3rd Division', 'Custer', 'u_pennington u_wells u_capehart'),
      ]),
      div('2nd Cavalry Division', 'Crook', 'u_smithc u_gregg u_davies'),
      div('Cavalry Division, Army of the James', 'Mackenzie', 'u_mackenzie'),
    ], { at: ['u_gibbs', 'u_fitzhugh', 'u_stagg'] }),
    army('Army of Northern Virginia', 'R. E. Lee', '', [
      corps("Pickett's Command", 'Pickett', 'c_corse c_steuart c_mayo c_hunton c_pegram c_ambulance', [div("B. Johnson's Division", 'B. Johnson', 'c_wallace c_ransom', { at: 'away' })]),
      corps('Cavalry Corps', 'Fitz Lee', '', [
        div("Fitz Lee's Division", 'Munford', 'c_munford'),
        div("Rooney Lee's Division", 'Rooney Lee', 'c_barringer c_beale c_roberts c_mcgregor'),
        div("Rosser's Division", 'Rosser', 'c_mccausland c_dearing'),
      ]),
    ], { at: 'away' }),
  ],

  'sailors-creek-1865': [
    army('Pursuit of Lee', 'Sheridan', '', [
      corps('Cavalry Corps', 'Merritt', 'u_miller', [
        div('1st Division', 'Devin', 'u_stagg u_fitzhugh u_gibbs'),
        div('3rd Division', 'Custer', 'u_pennington u_wells u_capehart'),
      ]),
      div('2nd Cavalry Division', 'Crook', 'u_davies u_gregg u_smithc'),
      corps('VI Corps', 'Wright', 'u_cowan', [
        div('1st Division', 'Wheaton', 'u_edwards u_hamblin'),
        div('3rd Division', 'Seymour', 'u_truex u_keifer'),
      ]),
      corps('II Corps', 'Humphreys', '', [
        div('1st Division', 'Miles', 'u_nugent u_scott'),
        div('3rd Division', 'de Trobriand', 'u_shepherd u_mcallister'),
      ]),
    ], { at: { x: 12, y: 13 } }),
    army('Army of Northern Virginia', 'R. E. Lee', '', [
      corps("Anderson's Corps", 'R. H. Anderson', 'c_huger', [
        div("Johnson's Division", 'B. Johnson', 'c_wallace c_wise c_ransom c_moody'),
        div("Pickett's Division", 'Pickett', 'c_corse c_hunton c_steuart c_terry'),
      ]),
      corps('Reserve Corps', 'Ewell', '', [
        div("Kershaw's Division", 'Kershaw', 'c_simms c_fitzgerald c_dubose'),
        div("Custis Lee's Division", 'Custis Lee', 'c_barton c_crutchfield'),
        div('Naval Battalion', 'J. R. Tucker', 'c_tucker'),
      ]),
      corps('Second Corps', 'Gordon', 'c_grimes c_walker c_evans'),
      div("Rooney Lee's Division", 'Rooney Lee', 'c_beale'),
    ], { at: 'away' }),
  ],
  'appomattox-1865': [
    army('Pursuit of Lee', 'Sheridan', 'u_lord', [
      make(2)('2nd Cavalry Division', 'Crook', '', [
        make(1)('1st Brigade', 'Henry Davies', 'u_davies'),
        make(1)('2nd Brigade', 'Samuel B. M. Young', 'u_young'),
        make(1)('3rd Brigade', 'Charles H. Smith', 'u_smithc'),
      ]),
      make(1)('Cavalry, Army of the James', 'Ranald S. Mackenzie', 'u_mackenzie'),
      make(2)('3rd Cavalry Division', 'Custer', 'u_pennington u_capehart'),
      make(2)('1st Cavalry Division', 'Devin', 'u_stagg'),
      make(3)('Army of the James', 'Ord', '', [
        make(2)('1st Division, XXIV Corps', 'Robert S. Foster', 'u_osborn u_dandy u_fairchild'),
        make(2)('Independent Division, XXIV Corps', 'John W. Turner', 'u_curtis u_harris'),
        make(2)('2nd Division, XXV Corps, U.S. Colored Troops', 'William Birney', 'u_doubleday u_woodward'),
      ]),
      make(2)('V Corps', 'Griffin', '', [
        make(1)('1st Division', 'Joseph J. Bartlett', 'u_chamberlain u_gregory u_pearson'),
      ]),
    ], { at: { x: 3, y: 12 } }),
    army('Army of Northern Virginia', 'Robert E. Lee', '', [
      make(2)('Second Corps', 'John B. Gordon', 'c_carter', [
        make(2)("Grimes's Division", 'Bryan Grimes', 'c_cox c_cowand c_cook c_battle'),
        make(1)("Walker's Division", 'James A. Walker', 'c_walker'),
        make(1)("Evans's Division", 'Clement A. Evans', 'c_evans'),
        make(1)("Johnson's Division", 'William H. Wallace', 'c_wallace'),
        make(2)("Pickett's Division", 'Pickett', 'c_pickett'),
      ]),
      make(2)('Cavalry Corps', 'Fitzhugh Lee', '', [
        make(2)("Rooney Lee's Division", 'W. H. F. Lee', 'c_beale c_roberts'),
        make(2)("Rosser's Division", 'Thomas L. Rosser', 'c_rosser'),
        make(1)("Fitz Lee's Division", 'Thomas T. Munford', 'c_munford'),
      ]),
    ], { at: { x: 19, y: 5 } }),
  ],
};

/** The commanders over a unit, from the army down. */
export function chainOver(state: GameState, unitId: string): Command[] {
  const find = (list: Command[]): Command[] | null => {
    for (const c of list) {
      if (c.units.includes(unitId)) return [c];
      const below = find(c.under);
      if (below) return [c, ...below];
    }
    return null;
  };
  return find(COMMANDS[state.scenario.id] ?? []) ?? [];
}

/** The latest change of command so far, if any. */
const takenOver = (state: GameState, c: Command): Succession | undefined => successors(c).filter((s) => state.firedEvents.has(s.event)).pop();

/** Whoever is in command now. */
export const leaderOf = (state: GameState, c: Command): string => takenOver(state, c)?.leader ?? c.leader;

/** E.g. "V Corps (Warren)", or just "Pickett's Division" when the name says it all. */
export function title(state: GameState, c: Command): string {
  const leader = leaderOf(state, c);
  return c.name.startsWith(`${leader}'s `) ? c.name : `${c.name} (${leader})`;
}

/** The corps and division a unit belongs to, or its army if it has neither. */
export const belongsTo = (state: GameState, unitId: string): string => commandLine(state, unitId).text;

/** The same line, and where in it each commander is named. */
export function commandLine(state: GameState, unitId: string): { text: string; names: { name: string; at: number }[] } {
  const chain = chainOver(state, unitId);
  const below = chain.filter((c) => c.stars < 4);
  let text = '';
  const names: { name: string; at: number }[] = [];
  for (const c of below.length ? below : chain) {
    if (text) text += '  ·  ';
    const words = title(state, c);
    const name = leaderOf(state, c);
    names.push({ name, at: text.length + (words.startsWith(`${name}'s `) ? 0 : words.lastIndexOf(`(${name})`) + 1) });
    text += words;
  }
  return { text, names };
}

/** The ids of all the units under a commander, however far down. */
export const everyUnit = (c: Command): string[] => [...c.units, ...c.under.flatMap(everyUnit)];

/** Where a commander is: a unit they are with, a tile, or null if not on the field. */
export function seatOf(state: GameState, c: Command): Unit | Point | null {
  if (c.at === 'away' || (c.from && !state.firedEvents.has(c.from)) || (c.until && state.firedEvents.has(c.until))) return null;
  const present = (list: string[]) => list.map((id) => state.units.find((u) => u.id === id)).filter((u): u is Unit => !!u);
  if (Array.isArray(c.at)) return present(c.at)[0] ?? null;
  if (c.at) return takenOver(state, c)?.at || c.at;
  const own = present(c.units)[0];
  if (own || !c.under.length) return own ?? null;
  // leave the division commanders their own units where there are enough to go round
  const divisions = c.under.map((d) => present(everyUnit(d))).filter((d) => d.length);
  return divisions.find((d) => d.length > 1)?.[1] ?? divisions[0]?.[0] ?? null;
}
