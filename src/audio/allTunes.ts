// The tunes that are played on instruments, in the order of the Sound screen: all but the crab's and those that somebody sings.

import { CAMPAIGN_TUNE, CAMPAIGN_TUNES, COSTLY_TUNE, DEFEAT_TUNE, IDLE_TUNE, MARCHES, MENU_TUNES, TITLE_TUNE, type TuneDef, VALLEY_TUNE } from './tunes';

export const PLAYED_TUNES: TuneDef[] = [TITLE_TUNE, ...MENU_TUNES, IDLE_TUNE, CAMPAIGN_TUNE, ...CAMPAIGN_TUNES, VALLEY_TUNE, ...MARCHES, DEFEAT_TUNE, COSTLY_TUNE];
