// Core types for the Uncivil rules engine.
// Nothing in src/engine depends on Phaser, so the rules can run headless
// (see scripts/simulate.ts) as well as in the browser.

export type Side = 'union' | 'confederate';

export const otherSide = (s: Side): Side => (s === 'union' ? 'confederate' : 'union');

export type UnitType = 'infantry' | 'cavalry' | 'artillery';

export type Terrain =
  | 'plain'
  | 'road'
  | 'woods'
  | 'hill'
  | 'river'
  | 'ford'
  | 'bridge'
  | 'house' // farm buildings: good cover
  | 'town'
  | 'rail'
  | 'objective';

export interface Point {
  x: number;
  y: number;
}

/** AI standing orders. Players ignore these; the computer uses them. */
export type AIOrder =
  | { kind: 'attack' } // push toward the side's goal, fight whatever is in the way
  | { kind: 'hold'; radius: number; untilTurn?: number } // stay near home, strike anything that comes close
  | { kind: 'defend'; x: number; y: number; radius: number; untilTurn?: number }; // march to a point, then hold it
// After `untilTurn`, hold/defend units switch to attacking.

export interface Unit {
  id: string;
  side: Side;
  type: UnitType;
  /** Display name, e.g. "1st Virginia Brigade". */
  name: string;
  /** The officer leading the unit, shown in the info panel. */
  leader: string;
  x: number;
  y: number;
  /** Strength 0-100. Displayed as 1-10 like Advance Wars style games. */
  hp: number;
  moved: boolean;
  acted: boolean;
  order: AIOrder;
  /** Where the unit started or arrived; anchor for 'hold' orders. */
  home: Point;
}

export interface Objective {
  id: string;
  name: string;
  x: number;
  y: number;
  owner: Side;
  /** Side that wins the battle by capturing it. */
  capturedBy: Side;
  /** Capture points left (20 at full); infantry reduce this by their displayed HP. */
  capturePoints: number;
}

export interface Reinforcement {
  turn: number;
  side: Side;
  units: UnitSpec[];
  /** Optional dialog event id fired when they arrive. */
  eventId?: string;
}

export interface UnitSpec {
  id: string;
  side: Side;
  type: UnitType;
  name: string;
  leader: string;
  x: number;
  y: number;
  hp?: number;
  order?: AIOrder;
}

export interface Character {
  id: string;
  name: string;
  title: string;
  side: Side | 'neutral';
  /** Ids of the units this character leads, highlighted on the map while they speak. */
  units?: string[];
}

export interface DialogLine {
  speaker: string; // Character id
  text: string;
}

export type GameEventTrigger = 'start' | 'turnStart' | 'afterAction';

export interface ActionContext {
  kind: 'move' | 'attack' | 'capture' | 'wait';
  unit?: Unit;
  target?: Unit;
  attackResult?: AttackResult;
}

export interface ScenarioEvent {
  id: string;
  trigger: GameEventTrigger;
  /** Return true to fire. Each event fires at most once. */
  when: (state: GameState, ctx?: ActionContext) => boolean;
  lines: DialogLine[] | ((state: GameState) => DialogLine[]);
}

/** A unit's historical destination and what it was doing, from `turn` until its next step. */
export interface HistoricalStep {
  turn: number;
  x: number;
  y: number;
  note: string;
}

export interface ScenarioHistory {
  /** Clock time of each turn, starting with turn 1. */
  times: string[];
  /** By unit id. Steps are in turn order. `uncertain`: thinly documented, so partly guesswork. `lostOn`: the turn it was really wiped out. */
  units: Record<string, { track: HistoricalStep[]; uncertain?: boolean; lostOn?: number }>;
}

export interface Scenario {
  id: string;
  title: string;
  date: string;
  blurb: string;
  width: number;
  height: number;
  /** One string per row; see the legend in the scenario file. */
  map: string[];
  /** Named places drawn as labels on the map. */
  labels: { text: string; x: number; y: number }[];
  units: UnitSpec[];
  reinforcements: Reinforcement[];
  objectives: Omit<Objective, 'capturePoints'>[];
  /** Side that moves first each turn. */
  firstSide: Side;
  /** The side named here wins when this many full turns have passed without a decision. */
  turnLimit: number;
  turnLimitWinner: Side;
  /** A side routs (loses) when its remaining strength falls below this fraction of what it has fielded. */
  routThreshold: Record<Side, number>;
  characters: Character[];
  events: ScenarioEvent[];
  briefing: Record<Side, string[]>;
  outro: Record<Side, DialogLine[]>; // keyed by winning side
  /** What really happened, for historical mode. */
  history?: ScenarioHistory;
}

export interface AttackResult {
  attackerId: string;
  defenderId: string;
  damage: number; // hp removed from defender (0-100 scale)
  counter: number; // hp removed from attacker
  defenderDestroyed: boolean;
  attackerDestroyed: boolean;
}

export type WinReason = 'objective' | 'turnLimit' | 'rout' | 'annihilation';

export interface GameResult {
  winner: Side;
  reason: WinReason;
  detail: string;
}

export interface GameState {
  scenario: Scenario;
  terrain: Terrain[][]; // [y][x]
  units: Unit[];
  objectives: Objective[];
  turn: number;
  active: Side;
  /** Strength each side has put on the field so far (for rout checks). */
  fielded: Record<Side, number>;
  firedEvents: Set<string>;
  result: GameResult | null;
  rngState: number;
  nextUnitSerial: number;
  log: string[];
}
