import './styles.css';
import { SoundEngine } from './audio/soundEngine';
import { HORN_COOLDOWN_SEC } from './core/physics';
import { RushEngine } from './core/rushEngine';
import { loadStats, saveStats } from './core/storage';
import type { GameMode } from './core/types';
import { RushWorld } from './render/rushWorld';
import { createSceneManager } from './render/sceneManager';
import { createTextureLibrary } from './render/textures';
import { HudView } from './ui/hud';
import { createTouchControls } from './ui/touchControls';

const FIXED_DT = 1 / 60;

function bootstrap(): void {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const hudRoot = document.getElementById('hud-root') as HTMLElement;

  const stats = loadStats();
  const sound = new SoundEngine(stats.muted);
  const engine = new RushEngine({
    initialMode: stats.lastMode,
    bestScore: stats.bestByMode[stats.lastMode],
  });

  const textures = createTextureLibrary();
  const sceneMgr = createSceneManager(canvas, textures);
  const world = new RushWorld(sceneMgr.scene, textures);

  const triggerAction = (kind: 'left' | 'right' | 'horn') => {
    sound.unlock();
    engine.queueAction(kind);
  };

  const selectMode = (mode: GameMode) => {
    sound.unlock();
    stats.lastMode = mode;
    saveStats(stats);
    engine.setMode(mode, stats.bestByMode[mode]);
  };

  const startRun = () => {
    sound.unlock();
    world.clearObstacles();
    const mode = engine.getMode();
    engine.startRun(mode, stats.bestByMode[mode]);
  };

  const resetToTitle = () => {
    world.clearObstacles();
    engine.resetToTitle();
  };

  const toggleMute = () => {
    sound.unlock();
    stats.muted = sound.toggleMute();
    saveStats(stats);
    hud.setMuted(stats.muted);
  };

  const hud = new HudView(hudRoot, {
    onSelectMode: selectMode,
    onStart: startRun,
    onResetToTitle: resetToTitle,
    onToggleMute: toggleMute,
  });
  hud.setMuted(stats.muted);

  const touch = createTouchControls(canvas, {
    onLeft: () => triggerAction('left'),
    onRight: () => triggerAction('right'),
    onHorn: () => triggerAction('horn'),
  });
  hudRoot.appendChild(touch.element);

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    if (e.repeat && (e.code === 'Space' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'KeyD')) {
      return;
    }

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      triggerAction('left');
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      triggerAction('right');
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (engine.getPhase() === 'title' || engine.getPhase() === 'gameover') {
        startRun();
      } else {
        triggerAction('horn');
      }
    } else if (e.code === 'Enter' && engine.getPhase() !== 'playing') {
      e.preventDefault();
      startRun();
    } else if (e.code === 'KeyR' && engine.getPhase() === 'playing') {
      startRun();
    } else if (e.code === 'KeyM') {
      toggleMute();
    }
  });

  // Fixed-timestep game loop with dynamic quality governor for budget phones
  let accumulator = 0;
  let lastTime = performance.now();
  let visualTime = 0;
  let frameSamples: number[] = [];
  let qualityHigh = true;

  function processEvents(): void {
    for (const ev of engine.drainEvents()) {
      switch (ev.type) {
        case 'lane_hop':
          sound.playHop();
          break;
        case 'horn_fire':
          sound.playHorn(ev.inWindow);
          break;
        case 'clean_clear':
          sound.playChime(ev.combo, false);
          break;
        case 'near_miss':
          sound.playChime(ev.combo, true);
          break;
        case 'bump':
          sound.playBump();
          break;
        case 'game_over': {
          const snap = engine.getSnapshot();
          if (snap.score > stats.bestByMode[snap.mode]) {
            stats.bestByMode[snap.mode] = snap.score;
          }
          if (snap.maxCombo > stats.bestCombo) {
            stats.bestCombo = snap.maxCombo;
          }
          saveStats(stats);
          engine.setBestScore(stats.bestByMode[snap.mode]);
          break;
        }
      }
    }
  }

  function frame(now: number): void {
    requestAnimationFrame(frame);
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    visualTime += rawDt;

    // Simple frame-time governor: downgrade DPR & shadow map gently if rolling average > 28ms
    frameSamples.push(rawDt * 1000);
    if (frameSamples.length >= 60) {
      const avg = frameSamples.reduce((a, b) => a + b, 0) / frameSamples.length;
      frameSamples = [];
      if (qualityHigh && avg > 28) {
        qualityHigh = false;
        sceneMgr.setQuality(false);
      }
    }

    accumulator += rawDt;
    while (accumulator >= FIXED_DT) {
      engine.step(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    processEvents();
    const snap = engine.getSnapshot();
    sound.updateEngine(snap.speed, snap.phase === 'playing');
    world.sync(snap, sceneMgr.camera, visualTime, sceneMgr.scene);
    sceneMgr.renderer.render(sceneMgr.scene, sceneMgr.camera);
    hud.update(snap);
    touch.setVisible(snap.phase === 'playing');
    touch.setHornCooldown(snap.player.hornCooldown / HORN_COOLDOWN_SEC);
  }

  requestAnimationFrame(frame);

  window.addEventListener('beforeunload', () => {
    touch.destroy();
    textures.dispose();
    sceneMgr.dispose();
  });
}

bootstrap();
