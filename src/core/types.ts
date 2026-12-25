export type GameMode = 'rush' | 'safe' | 'endless';

export type GamePhase = 'title' | 'playing' | 'gameover';

export type LaneIndex = -1 | 0 | 1;

export type ObstacleKind =
  | 'chai_cart'
  | 'auto'
  | 'drums'
  | 'fruit_stall'
  | 'bicycle'
  | 'corner_vendor'
  | 'horn_crowd'
  | 'horn_dogs'
  | 'horn_procession';

export type CallType = 'LEFT' | 'RIGHT' | 'HORN';

export interface ModeConfig {
  id: GameMode;
  label: string;
  tagline: string;
  durationSec: number | null; // null = endless
  penaltySec: number;
  maxHearts: number | null; // null = timed mode
  baseSpeed: number;
  maxSpeed: number;
  rampRate: number; // units per second
  spawnGapStart: number; // meters
  spawnGapMin: number; // meters
  pointsMultiplier: number;
}

export interface ObstacleInstance {
  id: number;
  kind: ObstacleKind;
  isHornEvent: boolean;
  /** Lanes occupied by this hazard (-1, 0, 1). Horn events always cover [-1, 0, 1]. */
  blockedLanes: LaneIndex[];
  /** Nearest recommended safe lane for dodge obstacles; 0 for horn events. */
  safeLane: LaneIndex;
  /** World Z position (starts negative/ahead, approaches 0 where player sits, passes positive). */
  z: number;
  /** Visual depth along Z (used for collision band). */
  depth: number;
  /** Short cue shown below the call banner (e.g., "Chai cart", "Sleepy dog"). */
  cue: string;
  /** Whether the crowd/dogs have parted due to a horn press. */
  parted: boolean;
  /** Parting animation progress [0..1]. */
  partProgress: number;
  /** Whether this obstacle has already been resolved (cleared, honked, or bumped). */
  resolved: boolean;
  /** Resolution result for rendering/feedback. */
  outcome?: 'clean' | 'near_miss' | 'hit';
}

export interface ActiveCall {
  obstacleId: number;
  type: CallType;
  cue: string;
  /** 0..1 urgency as obstacle closes in toward player Z=0. */
  urgency: number;
  /** Distance remaining in meters. */
  distance: number;
}

export interface BanterMessage {
  id: number;
  text: string;
  mood: 'good' | 'close' | 'bump' | 'horn' | 'info';
  ttl: number;
}

export interface PlayerState {
  lane: LaneIndex;
  targetLane: LaneIndex;
  /** Continuous X position in world units. */
  x: number;
  /** Visual roll/tilt angle in radians when hopping lanes or wobbling. */
  tilt: number;
  /** Extra wobble timer when pressing outward at edge lane. */
  edgeWobble: number;
  /** Brief flash/bounce after hitting an obstacle. */
  bumpTimer: number;
  /** Speed surge timer after a clean call or horn clear. */
  boostTimer: number;
  /** Cooldown remaining before horn can fire again (seconds). */
  hornCooldown: number;
  /** Visual pulse timer for horn ripple [0..1]. */
  hornPulse: number;
}

export type GameEvent =
  | { type: 'lane_hop'; lane: LaneIndex }
  | { type: 'edge_wobble'; dir: -1 | 1 }
  | { type: 'horn_fire'; partedCount: number; inWindow: boolean }
  | { type: 'clean_clear'; score: number; combo: number; cue: string }
  | { type: 'near_miss'; score: number; combo: number; cue: string }
  | { type: 'bump'; penaltyText: string; cue: string }
  | { type: 'game_over'; reason: 'time' | 'hearts' };

export interface RunSummary {
  mode: GameMode;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  cleanCalls: number;
  nearMisses: number;
  misses: number;
  maxCombo: number;
  distanceMeters: number;
  elapsedSec: number;
  reason: 'time' | 'hearts';
}

export interface GameSnapshot {
  phase: GamePhase;
  mode: GameMode;
  score: number;
  bestScore: number;
  combo: number;
  maxCombo: number;
  cleanCalls: number;
  nearMisses: number;
  misses: number;
  distanceMeters: number;
  elapsedSec: number;
  timeRemainingSec: number | null;
  hearts: number | null;
  maxHearts: number | null;
  speed: number;
  hitPauseTimer: number;
  shakeIntensity: number;
  player: PlayerState;
  obstacles: ObstacleInstance[];
  activeCall: ActiveCall | null;
  banter: BanterMessage | null;
  summary: RunSummary | null;
}

export interface StoredStats {
  bestByMode: Record<GameMode, number>;
  bestCombo: number;
  muted: boolean;
  lastMode: GameMode;
}
