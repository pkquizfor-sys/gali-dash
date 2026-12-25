import { pickBanter } from './banter';
import {
  HORN_COOLDOWN_SEC,
  INPUT_BUFFER_SEC,
  createInitialPlayer,
  isPlayerInLane,
  laneToX,
  tickInputBuffer,
  tryStepLane,
  updatePlayerMotion,
  type BufferedAction,
} from './physics';
import type {
  ActiveCall,
  BanterMessage,
  CallType,
  GameEvent,
  GameMode,
  GamePhase,
  GameSnapshot,
  LaneIndex,
  ModeConfig,
  ObstacleInstance,
  ObstacleKind,
  PlayerState,
  RunSummary,
} from './types';

export const SPAWN_Z = -112;
export const DESPAWN_Z = 16;
export const CALL_VISIBLE_DISTANCE = 54;
export const HORN_ACTIVE_MIN_Z = -58;
export const HORN_ACTIVE_MAX_Z = -3.2;

export const MODE_CONFIGS: Record<GameMode, ModeConfig> = {
  rush: {
    id: 'rush',
    label: 'Rush',
    tagline: '2:00 sprint • -5s bump',
    durationSec: 120,
    penaltySec: 5,
    maxHearts: null,
    baseSpeed: 21,
    maxSpeed: 36,
    rampRate: 0.14,
    spawnGapStart: 30,
    spawnGapMin: 18,
    pointsMultiplier: 1,
  },
  safe: {
    id: 'safe',
    label: 'Safe Ride',
    tagline: 'Relaxed pace • -2s bump',
    durationSec: 150,
    penaltySec: 2,
    maxHearts: null,
    baseSpeed: 16,
    maxSpeed: 25,
    rampRate: 0.08,
    spawnGapStart: 36,
    spawnGapMin: 24,
    pointsMultiplier: 0.85,
  },
  endless: {
    id: 'endless',
    label: 'Endless',
    tagline: '3 hearts • Ride forever',
    durationSec: null,
    penaltySec: 0,
    maxHearts: 3,
    baseSpeed: 19,
    maxSpeed: 38,
    rampRate: 0.13,
    spawnGapStart: 32,
    spawnGapMin: 17,
    pointsMultiplier: 1.15,
  },
};

const DODGE_CATALOG: Array<{ kind: ObstacleKind; cue: string; depth: number; preferTwo?: boolean }> = [
  { kind: 'chai_cart', cue: 'Chai cart ahead', depth: 2.2 },
  { kind: 'auto', cue: 'Auto parked!', depth: 3.1, preferTwo: true },
  { kind: 'drums', cue: 'Blue drums', depth: 1.9 },
  { kind: 'fruit_stall', cue: 'Fruit stall', depth: 2.6, preferTwo: true },
  { kind: 'bicycle', cue: 'Milk cyclist', depth: 1.8 },
  { kind: 'corner_vendor', cue: 'Blind corner!', depth: 2.8, preferTwo: true },
];

const HORN_CATALOG: Array<{ kind: ObstacleKind; cue: string; depth: number }> = [
  { kind: 'horn_crowd', cue: 'Market crowd!', depth: 2.6 },
  { kind: 'horn_dogs', cue: 'Sleepy dogs!', depth: 2.1 },
  { kind: 'horn_procession', cue: 'Handcart jam!', depth: 2.8 },
];

export type RngFn = () => number;

export class RushEngine {
  private phase: GamePhase = 'title';
  private mode: GameMode = 'rush';
  private score = 0;
  private bestScore = 0;
  private combo = 0;
  private maxCombo = 0;
  private cleanCalls = 0;
  private nearMisses = 0;
  private misses = 0;
  private distanceMeters = 0;
  private elapsedSec = 0;
  private timeRemainingSec: number | null = 120;
  private hearts: number | null = null;
  private hitPauseTimer = 0;
  private shakeIntensity = 0;
  private nextObstacleId = 1;
  private nextBanterId = 1;
  private banterSeed = 0;
  private distanceSinceSpawn = 0;
  private nextSpawnGap = 30;
  private lastHornEventsAgo = 2;
  private player: PlayerState = createInitialPlayer();
  private obstacles: ObstacleInstance[] = [];
  private banter: BanterMessage | null = null;
  private summary: RunSummary | null = null;
  private inputBuffer: BufferedAction[] = [];
  private pendingEvents: GameEvent[] = [];
  private readonly rng: RngFn;

  constructor(options?: { initialMode?: GameMode; bestScore?: number; rng?: RngFn }) {
    this.mode = options?.initialMode ?? 'rush';
    this.bestScore = options?.bestScore ?? 0;
    this.rng = options?.rng ?? Math.random;
    this.resetWorldForTitle();
  }

  public getMode(): GameMode {
    return this.mode;
  }

  public getPhase(): GamePhase {
    return this.phase;
  }

  public setMode(mode: GameMode, bestScoreForMode?: number): void {
    this.mode = mode;
    if (bestScoreForMode !== undefined) {
      this.bestScore = bestScoreForMode;
    }
    if (this.phase === 'title') {
      this.timeRemainingSec = MODE_CONFIGS[mode].durationSec;
      this.hearts = MODE_CONFIGS[mode].maxHearts;
    }
  }

  public setBestScore(best: number): void {
    this.bestScore = Math.max(0, best);
  }

  public startRun(mode?: GameMode, bestScoreForMode?: number): void {
    if (mode) this.mode = mode;
    if (bestScoreForMode !== undefined) this.bestScore = bestScoreForMode;
    const cfg = MODE_CONFIGS[this.mode];
    this.phase = 'playing';
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.cleanCalls = 0;
    this.nearMisses = 0;
    this.misses = 0;
    this.distanceMeters = 0;
    this.elapsedSec = 0;
    this.timeRemainingSec = cfg.durationSec;
    this.hearts = cfg.maxHearts;
    this.hitPauseTimer = 0;
    this.shakeIntensity = 0;
    this.distanceSinceSpawn = 0;
    this.nextSpawnGap = cfg.spawnGapStart;
    this.lastHornEventsAgo = 1;
    this.player = createInitialPlayer();
    this.obstacles = [];
    this.summary = null;
    this.inputBuffer = [];
    this.pendingEvents = [];
    this.showBanter(pickBanter('start', this.banterSeed++), 'info', 2.0);
    // Pre-seed two welcoming obstacles so the player has action within 2 seconds.
    this.spawnDodgeObstacle(-52, false);
    this.spawnDodgeObstacle(-88, true);
  }

  public resetToTitle(): void {
    this.phase = 'title';
    this.summary = null;
    this.resetWorldForTitle();
  }

  private resetWorldForTitle(): void {
    const cfg = MODE_CONFIGS[this.mode];
    this.player = createInitialPlayer();
    this.obstacles = [];
    this.timeRemainingSec = cfg.durationSec;
    this.hearts = cfg.maxHearts;
    this.hitPauseTimer = 0;
    this.shakeIntensity = 0;
    this.banter = null;
    this.inputBuffer = [];
    this.pendingEvents = [];
  }

  public queueAction(kind: 'left' | 'right' | 'horn'): void {
    if (this.phase !== 'playing') return;
    // Try immediate execution; buffer if currently in hit-pause or horn cooldown.
    const executed = this.executeAction(kind);
    if (!executed) {
      // Keep buffer crisp (max 2 queued actions, deduplicating same kind).
      this.inputBuffer = this.inputBuffer.filter((item) => item.kind !== kind);
      if (this.inputBuffer.length >= 2) this.inputBuffer.shift();
      this.inputBuffer.push({ kind, ttl: INPUT_BUFFER_SEC });
    }
  }

  private executeAction(kind: 'left' | 'right' | 'horn'): boolean {
    if (this.hitPauseTimer > 0) return false;

    if (kind === 'left' || kind === 'right') {
      const dir: -1 | 1 = kind === 'left' ? -1 : 1;
      const moved = tryStepLane(this.player, dir);
      if (moved) {
        this.pendingEvents.push({ type: 'lane_hop', lane: this.player.targetLane });
      } else {
        this.pendingEvents.push({ type: 'edge_wobble', dir });
        if (!this.banter || this.banter.ttl < 0.4) {
          this.showBanter(pickBanter('edge', this.banterSeed++), 'info', 1.0);
        }
      }
      return true;
    }

    // Horn action — gated by 0.6 s cooldown.
    if (this.player.hornCooldown > 0) {
      return false;
    }

    this.player.hornCooldown = HORN_COOLDOWN_SEC;
    this.player.hornPulse = 1;
    let partedCount = 0;

    for (const obs of this.obstacles) {
      if (
        obs.isHornEvent &&
        !obs.parted &&
        obs.z >= HORN_ACTIVE_MIN_Z &&
        obs.z <= HORN_ACTIVE_MAX_Z
      ) {
        obs.parted = true;
        obs.resolved = true;
        const isLate = obs.z > -14;
        obs.outcome = isLate ? 'near_miss' : 'clean';
        partedCount++;
        this.awardCallSuccess(isLate ? 'near_miss' : 'clean', obs.cue, true);
      }
    }

    this.pendingEvents.push({
      type: 'horn_fire',
      partedCount,
      inWindow: partedCount > 0,
    });

    if (partedCount > 0) {
      this.player.boostTimer = 0.6;
      this.showBanter(pickBanter('horn', this.banterSeed++), 'horn', 1.45);
    }
    return true;
  }

  public getCurrentSpeed(): number {
    const cfg = MODE_CONFIGS[this.mode];
    if (this.phase === 'title') return 11;
    if (this.phase === 'gameover') return 0;
    const base = Math.min(cfg.maxSpeed, cfg.baseSpeed + this.elapsedSec * cfg.rampRate);
    const boost = this.player.boostTimer > 0 ? 3.5 : 0;
    const slow = this.player.bumpTimer > 0 ? -5.5 : 0;
    return Math.max(8, base + boost + slow);
  }

  public step(rawDt: number): void {
    const dt = Math.min(0.05, Math.max(0, rawDt));
    if (dt === 0) return;

    // Decay screen shake even during hit-pause
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.8);
    }

    // Decay banter toast
    if (this.banter) {
      this.banter.ttl -= dt;
      if (this.banter.ttl <= 0) this.banter = null;
    }

    if (this.phase === 'title') {
      this.distanceMeters += this.getCurrentSpeed() * dt;
      updatePlayerMotion(this.player, dt);
      return;
    }

    if (this.phase === 'gameover') {
      updatePlayerMotion(this.player, dt);
      return;
    }

    // Hit-pause freeze frame for tactile bump impact
    if (this.hitPauseTimer > 0) {
      this.hitPauseTimer = Math.max(0, this.hitPauseTimer - dt);
      this.inputBuffer = tickInputBuffer(this.inputBuffer, dt);
      return;
    }

    // Flush buffered actions once playable
    if (this.inputBuffer.length > 0) {
      const remaining: BufferedAction[] = [];
      for (const action of this.inputBuffer) {
        const done = this.executeAction(action.kind);
        if (!done) {
          const ttl = action.ttl - dt;
          if (ttl > 0) remaining.push({ kind: action.kind, ttl });
        }
      }
      this.inputBuffer = remaining;
    }

    const cfg = MODE_CONFIGS[this.mode];
    this.elapsedSec += dt;
    if (this.timeRemainingSec !== null) {
      this.timeRemainingSec = Math.max(0, this.timeRemainingSec - dt);
    }

    const speed = this.getCurrentSpeed();
    const dz = speed * dt;
    this.distanceMeters += dz;
    this.distanceSinceSpawn += dz;

    updatePlayerMotion(this.player, dt);

    // Move obstacles toward player (+Z) and animate parting crowds
    for (const obs of this.obstacles) {
      obs.z += dz;
      if (obs.parted && obs.partProgress < 1) {
        obs.partProgress = Math.min(1, obs.partProgress + dt * 3.4);
      }

      if (!obs.resolved && obs.z > -obs.depth * 0.5 && obs.z < obs.depth * 0.65) {
        if (obs.isHornEvent) {
          if (!obs.parted) {
            this.applyBump(obs);
          }
        } else {
          const hit = obs.blockedLanes.some((lane) => isPlayerInLane(this.player, lane));
          if (hit) {
            this.applyBump(obs);
          }
        }
      } else if (!obs.resolved && obs.z >= obs.depth * 0.65) {
        obs.resolved = true;
        if (!obs.isHornEvent) {
          const isNearMiss = obs.blockedLanes.some(
            (lane) => Math.abs(this.player.x - laneToX(lane)) < 3.05,
          );
          obs.outcome = isNearMiss ? 'near_miss' : 'clean';
          this.awardCallSuccess(isNearMiss ? 'near_miss' : 'clean', obs.cue, false);
          this.showBanter(
            pickBanter(isNearMiss ? 'nearMiss' : 'clean', this.banterSeed++),
            isNearMiss ? 'close' : 'good',
            1.15,
          );
        }
      }
    }

    // Recycle old obstacles past camera
    if (this.obstacles.length > 0) {
      this.obstacles = this.obstacles.filter((obs) => obs.z < DESPAWN_Z);
    }

    // Spawn upcoming event
    if (this.distanceSinceSpawn >= this.nextSpawnGap) {
      this.distanceSinceSpawn = 0;
      const progress = Math.min(1, this.elapsedSec / 95);
      const baseGap = cfg.spawnGapStart - (cfg.spawnGapStart - cfg.spawnGapMin) * progress;
      this.nextSpawnGap = baseGap + (this.rng() * 6 - 2);
      this.spawnNextEvent();
    }

    // Check timer game-over
    if (this.timeRemainingSec !== null && this.timeRemainingSec <= 0) {
      this.finishRun('time');
    }
  }

  private spawnNextEvent(): void {
    const canSpawnHorn = this.lastHornEventsAgo >= 2 && this.elapsedSec > 4;
    const hornChance = this.elapsedSec < 20 ? 0.25 : 0.32;
    if (canSpawnHorn && this.rng() < hornChance) {
      this.spawnHornObstacle(SPAWN_Z);
      this.lastHornEventsAgo = 0;
      return;
    }

    this.lastHornEventsAgo++;
    const allowTwoBlocked = this.elapsedSec > 10 && this.rng() < (this.mode === 'safe' ? 0.35 : 0.52);
    this.spawnDodgeObstacle(SPAWN_Z, allowTwoBlocked);
  }

  private spawnDodgeObstacle(z: number, twoBlocked: boolean): void {
    const entry = DODGE_CATALOG[Math.floor(this.rng() * DODGE_CATALOG.length)];
    const allLanes: LaneIndex[] = [-1, 0, 1];
    let blockedLanes: LaneIndex[];

    if (twoBlocked) {
      const safe = allLanes[Math.floor(this.rng() * allLanes.length)];
      blockedLanes = allLanes.filter((l) => l !== safe);
    } else {
      const block = allLanes[Math.floor(this.rng() * allLanes.length)];
      blockedLanes = [block];
    }

    const safeLane = this.pickNearestSafeLane(blockedLanes, this.player.targetLane);
    this.obstacles.push({
      id: this.nextObstacleId++,
      kind: entry.kind,
      isHornEvent: false,
      blockedLanes,
      safeLane,
      z,
      depth: entry.depth,
      cue: entry.cue,
      parted: false,
      partProgress: 0,
      resolved: false,
    });
  }

  private spawnHornObstacle(z: number): void {
    const entry = HORN_CATALOG[Math.floor(this.rng() * HORN_CATALOG.length)];
    this.obstacles.push({
      id: this.nextObstacleId++,
      kind: entry.kind,
      isHornEvent: true,
      blockedLanes: [-1, 0, 1],
      safeLane: 0,
      z,
      depth: entry.depth,
      cue: entry.cue,
      parted: false,
      partProgress: 0,
      resolved: false,
    });
  }

  private pickNearestSafeLane(blocked: LaneIndex[], currentLane: LaneIndex): LaneIndex {
    const open = ([-1, 0, 1] as LaneIndex[]).filter((l) => !blocked.includes(l));
    if (open.includes(currentLane)) return currentLane;
    open.sort((a, b) => Math.abs(a - currentLane) - Math.abs(b - currentLane));
    return open[0] ?? 0;
  }

  private awardCallSuccess(kind: 'clean' | 'near_miss', cue: string, isHorn: boolean): void {
    const cfg = MODE_CONFIGS[this.mode];
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    const base = isHorn ? 140 : kind === 'near_miss' ? 160 : 100;
    const comboBonus = Math.min(200, (this.combo - 1) * 20);
    const gained = Math.round((base + comboBonus) * cfg.pointsMultiplier);
    this.score += gained;
    if (this.score > this.bestScore) this.bestScore = this.score;

    if (kind === 'near_miss') {
      this.nearMisses++;
      this.cleanCalls++;
      this.pendingEvents.push({ type: 'near_miss', score: gained, combo: this.combo, cue });
    } else {
      this.cleanCalls++;
      this.player.boostTimer = Math.max(this.player.boostTimer, 0.35);
      this.pendingEvents.push({ type: 'clean_clear', score: gained, combo: this.combo, cue });
    }
  }

  private applyBump(obs: ObstacleInstance): void {
    const cfg = MODE_CONFIGS[this.mode];
    obs.resolved = true;
    obs.outcome = 'hit';
    this.misses++;
    this.combo = 0;
    this.player.bumpTimer = 0.65;
    this.player.boostTimer = 0;
    this.hitPauseTimer = 0.11;
    this.shakeIntensity = 1.0;

    let penaltyText = 'Oops!';
    if (this.hearts !== null) {
      this.hearts = Math.max(0, this.hearts - 1);
      penaltyText = '-1 ♥';
    } else if (this.timeRemainingSec !== null) {
      this.timeRemainingSec = Math.max(0, this.timeRemainingSec - cfg.penaltySec);
      penaltyText = `-${cfg.penaltySec}s`;
    }

    this.showBanter(pickBanter('bump', this.banterSeed++), 'bump', 1.45);
    this.pendingEvents.push({ type: 'bump', penaltyText, cue: obs.cue });

    if (this.hearts !== null && this.hearts <= 0) {
      this.finishRun('hearts');
    } else if (this.timeRemainingSec !== null && this.timeRemainingSec <= 0) {
      this.finishRun('time');
    }
  }

  private finishRun(reason: 'time' | 'hearts'): void {
    if (this.phase === 'gameover') return;
    this.phase = 'gameover';
    const isNewBest = this.score > 0 && this.score >= this.bestScore;
    this.summary = {
      mode: this.mode,
      score: this.score,
      bestScore: this.bestScore,
      isNewBest,
      cleanCalls: this.cleanCalls,
      nearMisses: this.nearMisses,
      misses: this.misses,
      maxCombo: this.maxCombo,
      distanceMeters: Math.round(this.distanceMeters),
      elapsedSec: Math.round(this.elapsedSec),
      reason,
    };
    this.pendingEvents.push({ type: 'game_over', reason });
  }

  private showBanter(text: string, mood: BanterMessage['mood'], ttl: number): void {
    this.banter = { id: this.nextBanterId++, text, mood, ttl };
  }

  private computeActiveCall(): ActiveCall | null {
    if (this.phase !== 'playing') return null;

    let closest: ObstacleInstance | null = null;
    for (const obs of this.obstacles) {
      if (obs.resolved || obs.parted) continue;
      if (obs.z > 0.65 || obs.z < -CALL_VISIBLE_DISTANCE) continue;
      if (!closest || obs.z > closest.z) closest = obs;
    }
    if (!closest) return null;

    const distance = Math.max(0, -closest.z);
    const urgency = Math.max(0, Math.min(1, 1 - distance / CALL_VISIBLE_DISTANCE));

    if (closest.isHornEvent) {
      return {
        obstacleId: closest.id,
        type: 'HORN',
        cue: closest.cue,
        urgency,
        distance,
      };
    }

    // Only show directional LEFT/RIGHT banner when player is currently in a blocked lane!
    if (!closest.blockedLanes.includes(this.player.targetLane)) {
      return null;
    }

    const safe = this.pickNearestSafeLane(closest.blockedLanes, this.player.targetLane);
    const type: CallType = safe < this.player.targetLane ? 'LEFT' : 'RIGHT';
    return {
      obstacleId: closest.id,
      type,
      cue: closest.cue,
      urgency,
      distance,
    };
  }

  public drainEvents(): GameEvent[] {
    const out = this.pendingEvents;
    this.pendingEvents = [];
    return out;
  }

  public getSnapshot(): GameSnapshot {
    return {
      phase: this.phase,
      mode: this.mode,
      score: this.score,
      bestScore: this.bestScore,
      combo: this.combo,
      maxCombo: this.maxCombo,
      cleanCalls: this.cleanCalls,
      nearMisses: this.nearMisses,
      misses: this.misses,
      distanceMeters: this.distanceMeters,
      elapsedSec: this.elapsedSec,
      timeRemainingSec: this.timeRemainingSec,
      hearts: this.hearts,
      maxHearts: MODE_CONFIGS[this.mode].maxHearts,
      speed: this.getCurrentSpeed(),
      hitPauseTimer: this.hitPauseTimer,
      shakeIntensity: this.shakeIntensity,
      player: { ...this.player },
      obstacles: this.obstacles.map((o) => ({ ...o, blockedLanes: [...o.blockedLanes] })),
      activeCall: this.computeActiveCall(),
      banter: this.banter ? { ...this.banter } : null,
      summary: this.summary ? { ...this.summary } : null,
    };
  }
}
