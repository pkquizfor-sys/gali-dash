import { describe, expect, it } from 'vitest';
import { RushEngine } from '../src/core/rushEngine';
import { HORN_COOLDOWN_SEC } from '../src/core/physics';

function fixedRng(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length];
}

describe('RushEngine', () => {
  it('starts in title phase and transitions cleanly into playing', () => {
    const engine = new RushEngine({ rng: fixedRng([0.1, 0.5, 0.9]) });
    expect(engine.getPhase()).toBe('title');

    engine.startRun('rush', 500);
    const snap = engine.getSnapshot();
    expect(snap.phase).toBe('playing');
    expect(snap.timeRemainingSec).toBe(120);
    expect(snap.bestScore).toBe(500);
    expect(snap.obstacles.length).toBeGreaterThan(0);
  });

  it('enforces horn cooldown to prevent spam cheesing', () => {
    const engine = new RushEngine({ rng: fixedRng([0.2, 0.4, 0.6]) });
    engine.startRun('rush');

    engine.queueAction('horn');
    let events = engine.drainEvents();
    expect(events.filter((e) => e.type === 'horn_fire')).toHaveLength(1);
    expect(engine.getSnapshot().player.hornCooldown).toBeCloseTo(HORN_COOLDOWN_SEC, 2);

    // Immediate second press should be buffered, not double-fired
    engine.queueAction('horn');
    events = engine.drainEvents();
    expect(events.filter((e) => e.type === 'horn_fire')).toHaveLength(0);

    // Advance past cooldown; horn can fire again cleanly
    for (let i = 0; i < 45; i++) {
      engine.step(1 / 60);
    }
    expect(engine.getSnapshot().player.hornCooldown).toBe(0);
  });

  it('supports Endless mode with 3 hearts and ends run on 3rd miss', () => {
    const engine = new RushEngine({ rng: fixedRng([0.5, 0.5, 0.5, 0.5]) });
    engine.startRun('endless');
    expect(engine.getSnapshot().hearts).toBe(3);

    // Advance frames without dodging; player in center lane will bump into spawned hazards or full-width crowds
    let guard = 0;
    while (engine.getPhase() === 'playing' && guard < 4000) {
      engine.step(1 / 60);
      guard++;
    }

    const snap = engine.getSnapshot();
    expect(snap.phase).toBe('gameover');
    expect(snap.summary?.reason).toBe('hearts');
    expect(snap.misses).toBeGreaterThanOrEqual(3);
  });

  it('awards score and combo when clearing obstacles safely', () => {
    const engine = new RushEngine({ rng: fixedRng([0.05, 0.05, 0.95, 0.1]) });
    engine.startRun('rush');

    // Hop to right lane immediately and step forward so left-blocked obstacles pass safely
    engine.queueAction('right');
    for (let i = 0; i < 240; i++) {
      engine.step(1 / 60);
      const call = engine.getSnapshot().activeCall;
      if (call?.type === 'HORN' && call.distance < 35) {
        engine.queueAction('horn');
      } else if (call?.type === 'LEFT') {
        engine.queueAction('left');
      } else if (call?.type === 'RIGHT') {
        engine.queueAction('right');
      }
    }

    const snap = engine.getSnapshot();
    expect(snap.cleanCalls).toBeGreaterThan(0);
    expect(snap.score).toBeGreaterThan(0);
  });

  it('never penalizes free honking outside a prompt', () => {
    const engine = new RushEngine({ rng: fixedRng([0.2, 0.8]) });
    engine.startRun('safe');
    engine.queueAction('horn');
    const snap = engine.getSnapshot();
    expect(snap.misses).toBe(0);
    expect(snap.timeRemainingSec).toBe(150);
  });
});
