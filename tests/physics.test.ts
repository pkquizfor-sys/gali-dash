import { describe, expect, it } from 'vitest';
import {
  LANE_WIDTH,
  createInitialPlayer,
  isPlayerInLane,
  laneToX,
  tickInputBuffer,
  tryStepLane,
  updatePlayerMotion,
} from '../src/core/physics';

describe('physics', () => {
  it('maps lanes -1, 0, +1 symmetrically around 0', () => {
    expect(laneToX(-1)).toBe(-LANE_WIDTH);
    expect(laneToX(0)).toBe(0);
    expect(laneToX(1)).toBe(LANE_WIDTH);
  });

  it('steps discrete lanes and clamps at outer edges with wobble', () => {
    const p = createInitialPlayer();
    expect(tryStepLane(p, -1)).toBe(true);
    expect(p.targetLane).toBe(-1);

    // Pushing past left wall triggers wobble without moving off-grid
    expect(tryStepLane(p, -1)).toBe(false);
    expect(p.targetLane).toBe(-1);
    expect(p.edgeWobble).toBeGreaterThan(0);

    expect(tryStepLane(p, 1)).toBe(true);
    expect(tryStepLane(p, 1)).toBe(true);
    expect(p.targetLane).toBe(1);
    expect(tryStepLane(p, 1)).toBe(false);
    expect(p.targetLane).toBe(1);
  });

  it('interpolates smoothly toward target lane and decays timers', () => {
    const p = createInitialPlayer();
    p.hornCooldown = 0.6;
    p.bumpTimer = 0.5;
    tryStepLane(p, 1);

    for (let i = 0; i < 60; i++) {
      updatePlayerMotion(p, 1 / 60);
    }

    expect(p.x).toBeCloseTo(LANE_WIDTH, 2);
    expect(isPlayerInLane(p, 1)).toBe(true);
    expect(p.hornCooldown).toBe(0);
    expect(p.bumpTimer).toBe(0);
  });

  it('expires buffered inputs cleanly', () => {
    const remaining = tickInputBuffer(
      [
        { kind: 'left', ttl: 0.1 },
        { kind: 'horn', ttl: 0.25 },
      ],
      0.15,
    );
    expect(remaining).toHaveLength(1);
    expect(remaining[0].kind).toBe('horn');
    expect(remaining[0].ttl).toBeCloseTo(0.1, 4);
  });
});
