// Which campaigns are offered for now (luck3y's choice, December 2026). The others are listed in gray as coming soon. `only: null` offers them all.
// It imports nothing, so that the browser tests can ask it too.

export const OFFERED: { only: readonly string[] | null } = { only: ['potomac-1', 'potomac-2', 'potomac-3'] };

/** Whether a campaign is shown but can't be played yet. The whole war is one of them. */
export const comingSoon = (plan: string): boolean => !!OFFERED.only && !OFFERED.only.includes(plan);
