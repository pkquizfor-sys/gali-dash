import type { LaneIndex, PlayerState } from './types';

export const LANE_WIDTH = 2.4;
export const HORN_COOLDOWN_SEC = 0.6;
export const INPUT_BUFFER_SEC = 0.15;
export const LANE_LERP_SPEED = 16;

export interface BufferedAction {
  kind: 'left' | 'right' | 'horn';
  ttl: number;
}

export function laneToX(lane: LaneIndex): number {
  return lane * LANE_WIDTH;
}

export function clampLane(value: number): LaneIndex {
  if (value <= -1) return -1;
  if (value >= 1) return 1;
  return 0;
}

export function createInitialPlayer(): PlayerState {
  return {
    lane: 0,
    targetLane: 0,
    x: 0,
    tilt: 0,
    edgeWobble: 0,
    bumpTimer: 0,
    boostTimer: 0,
    hornCooldown: 0,
    hornPulse: 0,
  };
}

/**
 * Attempts a discrete lane hop (-1 left, +1 right).
 * Returns true if the lane changed, false if clamped at outer wall (and triggers edge wobble).
 */
export function tryStepLane(player: PlayerState, dir: -1 | 1): boolean {
  const next = player.targetLane + dir;
  if (next < -1 || next > 1) {
    player.edgeWobble = 0.28;
    player.tilt = -dir * 0.22;
    return false;
  }
  player.targetLane = clampLane(next);
  player.lane = player.targetLane;
  return true;
}

export function updatePlayerMotion(player: PlayerState, dt: number): void {
  const targetX = laneToX(player.targetLane);
  const diff = targetX - player.x;
  const alpha = 1 - Math.exp(-LANE_LERP_SPEED * dt);
  player.x += diff * alpha;
  if (Math.abs(diff) < 0.004) {
    player.x = targetX;
  }

  // Lean into lateral velocity; recover smoothly after edge wobble
  if (player.edgeWobble > 0) {
    player.edgeWobble = Math.max(0, player.edgeWobble - dt);
    player.tilt *= Math.exp(-10 * dt);
  } else {
    const desiredTilt = Math.max(-0.34, Math.min(0.34, -diff * 0.17));
    player.tilt += (desiredTilt - player.tilt) * (1 - Math.exp(-18 * dt));
  }

  if (player.bumpTimer > 0) player.bumpTimer = Math.max(0, player.bumpTimer - dt);
  if (player.boostTimer > 0) player.boostTimer = Math.max(0, player.boostTimer - dt);
  if (player.hornCooldown > 0) player.hornCooldown = Math.max(0, player.hornCooldown - dt);
  if (player.hornPulse > 0) player.hornPulse = Math.max(0, player.hornPulse - dt * 2.2);
}

export function tickInputBuffer(buffer: BufferedAction[], dt: number): BufferedAction[] {
  const next: BufferedAction[] = [];
  for (const item of buffer) {
    const ttl = item.ttl - dt;
    if (ttl > 0) {
      next.push({ kind: item.kind, ttl });
    }
  }
  return next;
}

export function isPlayerInLane(player: PlayerState, lane: LaneIndex): boolean {
  return Math.abs(player.x - laneToX(lane)) < LANE_WIDTH * 0.44;
}
