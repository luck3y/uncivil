// The state or territory where each battle was fought, from the place its newspapers name.

import { PAPERS } from './papers';

/** The postal abbreviations, which are a hundred years younger than the war. The territories are there for battles to come. */
const SHORT: Record<string, string> = {
  Alabama: 'AL', Arkansas: 'AR', 'Dakota Territory': 'DT', Florida: 'FL', Georgia: 'GA', 'Indian Territory': 'IT', Kansas: 'KS', Kentucky: 'KY',
  Louisiana: 'LA', Maryland: 'MD', Mississippi: 'MS', Missouri: 'MO', 'New Mexico Territory': 'NM', 'North Carolina': 'NC', Ohio: 'OH',
  Pennsylvania: 'PA', 'South Carolina': 'SC', Tennessee: 'TN', Texas: 'TX', Virginia: 'VA', 'West Virginia': 'WV',
};

export interface Where {
  /** E.g. "Pea Ridge, Arkansas". */
  place: string;
  /** E.g. "Arkansas". */
  state: string;
  /** E.g. "AR". */
  short: string;
}

/** Null for a random battle, which is nowhere in particular. */
export function whereFought(battleId: string): Where | null {
  const place = PAPERS[battleId]?.place;
  const state = place?.split(', ').pop();
  return place && state && SHORT[state] ? { place: place.replace(/^near /, 'Near '), state, short: SHORT[state] } : null;
}
