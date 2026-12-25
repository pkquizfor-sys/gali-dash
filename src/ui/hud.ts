import { HORN_COOLDOWN_SEC } from '../core/physics';
import { MODE_CONFIGS } from '../core/rushEngine';
import type { GameMode, GameSnapshot, RunSummary } from '../core/types';
import { shareRunSummary } from './shareCard';

export interface HudCallbacks {
  onSelectMode: (mode: GameMode) => void;
  onStart: () => void;
  onResetToTitle: () => void;
  onToggleMute: () => void;
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export class HudView {
  private readonly root: HTMLElement;
  private readonly topBar: HTMLElement;
  private readonly scoreVal: HTMLElement;
  private readonly timerVal: HTMLElement;
  private readonly comboChip: HTMLElement;
  private readonly muteBtn: HTMLButtonElement;
  private readonly resetBtn: HTMLButtonElement;
  private readonly callBanner: HTMLElement;
  private readonly callIcon: HTMLElement;
  private readonly callText: HTMLElement;
  private readonly callCue: HTMLElement;
  private readonly banterToast: HTMLElement;
  private readonly titleOverlay: HTMLElement;
  private readonly modeButtons: Map<GameMode, HTMLButtonElement> = new Map();
  private readonly bestBadge: HTMLElement;
  private readonly summaryOverlay: HTMLElement;
  private readonly summaryBody: HTMLElement;
  private lastSummaryRef: RunSummary | null = null;
  private lastBanterId = -1;

  constructor(container: HTMLElement, callbacks: HudCallbacks) {
    this.root = container;
    this.root.innerHTML = `
      <div class="hud-top hidden">
        <div class="hud-stat">
          <span class="stat-label">SCORE</span>
          <span class="stat-value" data-ref="score">0</span>
        </div>
        <div class="hud-stat hud-center">
          <span class="stat-label" data-ref="timer-label">TIME</span>
          <span class="stat-value" data-ref="timer">2:00</span>
          <span class="combo-chip hidden" data-ref="combo">2x</span>
        </div>
        <div class="hud-actions">
          <button type="button" class="icon-btn" data-ref="reset" aria-label="Restart run" title="Restart (R)">↻</button>
          <button type="button" class="icon-btn" data-ref="mute" aria-label="Toggle sound" title="Mute (M)">🔊</button>
        </div>
      </div>

      <div class="call-banner hidden" role="status" aria-live="polite" data-ref="call-banner">
        <div class="call-main">
          <span class="call-icon" data-ref="call-icon">◀</span>
          <span class="call-text" data-ref="call-text">LEFT</span>
        </div>
        <div class="call-cue" data-ref="call-cue">Chai cart ahead</div>
      </div>

      <div class="banter-toast hidden" data-ref="banter"></div>

      <div class="overlay title-overlay" data-ref="title-overlay">
        <div class="title-card">
          <div class="kicker">☀️ MORNING BAZAAR EDITION</div>
          <h1 class="game-title">GALI <span>DASH</span></h1>
          <p class="subtitle">Weave past autos, chai carts &amp; sleepy dogs.<br/>Honk like you own the lane.</p>
          <div class="mode-pills" role="radiogroup" aria-label="Select game mode">
            ${(['rush', 'safe', 'endless'] as GameMode[])
              .map(
                (m) => `<button type="button" class="mode-pill" data-mode="${m}">
                  <strong>${MODE_CONFIGS[m].label}</strong>
                  <small>${MODE_CONFIGS[m].tagline}</small>
                </button>`,
              )
              .join('')}
          </div>
          <div class="best-badge" data-ref="best-badge">BEST SCORE: 0</div>
          <button type="button" class="play-btn" data-ref="play-btn">RIDE NOW</button>
          <div class="controls-hint">
            <span><kbd>←</kbd><kbd>→</kbd> or Swipe to Dodge</span>
            <span><kbd>Space</kbd> or 📣 to Honk</span>
          </div>
        </div>
      </div>

      <div class="overlay summary-overlay hidden" data-ref="summary-overlay">
        <div class="summary-card" data-ref="summary-body"></div>
      </div>
    `;

    this.topBar = this.root.querySelector('.hud-top')!;
    this.scoreVal = this.root.querySelector('[data-ref="score"]')!;
    this.timerVal = this.root.querySelector('[data-ref="timer"]')!;
    this.comboChip = this.root.querySelector('[data-ref="combo"]')!;
    this.muteBtn = this.root.querySelector('[data-ref="mute"]')!;
    this.resetBtn = this.root.querySelector('[data-ref="reset"]')!;
    this.callBanner = this.root.querySelector('[data-ref="call-banner"]')!;
    this.callIcon = this.root.querySelector('[data-ref="call-icon"]')!;
    this.callText = this.root.querySelector('[data-ref="call-text"]')!;
    this.callCue = this.root.querySelector('[data-ref="call-cue"]')!;
    this.banterToast = this.root.querySelector('[data-ref="banter"]')!;
    this.titleOverlay = this.root.querySelector('[data-ref="title-overlay"]')!;
    this.bestBadge = this.root.querySelector('[data-ref="best-badge"]')!;
    this.summaryOverlay = this.root.querySelector('[data-ref="summary-overlay"]')!;
    this.summaryBody = this.root.querySelector('[data-ref="summary-body"]')!;

    this.root.querySelectorAll('.mode-pill').forEach((node) => {
      const btn = node as HTMLButtonElement;
      const mode = btn.dataset.mode as GameMode;
      this.modeButtons.set(mode, btn);
      btn.addEventListener('click', () => callbacks.onSelectMode(mode));
    });

    this.root.querySelector('[data-ref="play-btn"]')!.addEventListener('click', () => callbacks.onStart());
    this.muteBtn.addEventListener('click', () => callbacks.onToggleMute());
    this.resetBtn.addEventListener('click', () => callbacks.onResetToTitle());
    this.callbacks = callbacks;
  }

  private readonly callbacks: HudCallbacks;

  public setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  }

  public update(snapshot: GameSnapshot): void {
    const isTitle = snapshot.phase === 'title';
    const isPlaying = snapshot.phase === 'playing';
    const isOver = snapshot.phase === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.summaryOverlay.classList.toggle('hidden', !isOver);

    // Highlight active mode pill on title screen
    if (isTitle) {
      for (const [mode, btn] of this.modeButtons.entries()) {
        const active = mode === snapshot.mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
      }
      this.bestBadge.textContent = `BEST (${MODE_CONFIGS[snapshot.mode].label.toUpperCase()}): ${snapshot.bestScore.toLocaleString()}`;
    }

    // Top bar stats
    this.scoreVal.textContent = snapshot.score.toLocaleString();
    const timerLabel = this.root.querySelector('[data-ref="timer-label"]')!;
    if (snapshot.timeRemainingSec !== null) {
      timerLabel.textContent = 'TIME';
      this.timerVal.textContent = formatClock(snapshot.timeRemainingSec);
      this.timerVal.classList.toggle('urgent', snapshot.timeRemainingSec <= 15);
    } else {
      timerLabel.textContent = 'HEARTS';
      const filled = '♥'.repeat(snapshot.hearts ?? 0);
      const empty = '♡'.repeat(Math.max(0, (snapshot.maxHearts ?? 3) - (snapshot.hearts ?? 0)));
      this.timerVal.textContent = filled + empty;
      this.timerVal.classList.toggle('urgent', (snapshot.hearts ?? 0) === 1);
    }

    if (snapshot.combo >= 2 && isPlaying) {
      this.comboChip.classList.remove('hidden');
      this.comboChip.textContent = `${snapshot.combo}x STREAK`;
    } else {
      this.comboChip.classList.add('hidden');
    }

    // Call banner (color-blind safe: icon + uppercase word + cue)
    if (isPlaying && snapshot.activeCall) {
      const c = snapshot.activeCall;
      this.callBanner.classList.remove('hidden', 'kind-left', 'kind-right', 'kind-horn');
      this.callBanner.classList.add(`kind-${c.type.toLowerCase()}`);
      this.callBanner.style.transform = `translateX(-50%) scale(${1 + c.urgency * 0.14})`;
      this.callIcon.textContent = c.type === 'LEFT' ? '◀' : c.type === 'RIGHT' ? '▶' : '📣';
      this.callText.textContent = c.type;
      this.callCue.textContent = c.cue;
    } else {
      this.callBanner.classList.add('hidden');
    }

    // Reactive Hinglish banter toast
    if (snapshot.banter && isPlaying) {
      this.banterToast.classList.remove('hidden', 'mood-good', 'mood-close', 'mood-bump', 'mood-horn', 'mood-info');
      this.banterToast.classList.add(`mood-${snapshot.banter.mood}`);
      if (snapshot.banter.id !== this.lastBanterId) {
        this.lastBanterId = snapshot.banter.id;
        this.banterToast.textContent = snapshot.banter.text;
        this.banterToast.classList.remove('pop');
        void this.banterToast.offsetWidth;
        this.banterToast.classList.add('pop');
      }
    } else {
      this.banterToast.classList.add('hidden');
    }

    // Summary overlay rendered once per finished run
    if (isOver && snapshot.summary && snapshot.summary !== this.lastSummaryRef) {
      this.lastSummaryRef = snapshot.summary;
      this.renderSummary(snapshot.summary);
    } else if (!isOver) {
      this.lastSummaryRef = null;
    }

    // Expose horn cooldown ratio helper (used by touchControls from main.ts)
    void HORN_COOLDOWN_SEC;
  }

  private renderSummary(summary: RunSummary): void {
    const headline = summary.reason === 'hearts' ? 'Out of Hearts!' : 'Ride Over!';
    this.summaryBody.innerHTML = `
      <div class="summary-kicker">${MODE_CONFIGS[summary.mode].label.toUpperCase()} • ${summary.isNewBest ? '🏆 NEW BEST!' : headline}</div>
      <div class="summary-score">${summary.score.toLocaleString()}</div>
      <div class="summary-grid">
        <div><strong>${summary.cleanCalls}</strong><span>Clean Calls</span></div>
        <div><strong>${summary.nearMisses}</strong><span>Near Misses</span></div>
        <div><strong>${summary.maxCombo}x</strong><span>Max Streak</span></div>
        <div><strong>${summary.misses}</strong><span>Bumps</span></div>
        <div><strong>${summary.distanceMeters}m</strong><span>Distance</span></div>
        <div><strong>${summary.bestScore.toLocaleString()}</strong><span>Best Score</span></div>
      </div>
      <div class="summary-actions">
        <button type="button" class="play-btn" data-action="replay">RIDE AGAIN</button>
        <button type="button" class="share-btn" data-action="share">SHARE CARD</button>
      </div>
      <button type="button" class="link-btn" data-action="menu">Change Mode</button>
    `;

    this.summaryBody.querySelector('[data-action="replay"]')!.addEventListener('click', () => {
      this.callbacks.onStart();
    });
    this.summaryBody.querySelector('[data-action="menu"]')!.addEventListener('click', () => {
      this.callbacks.onResetToTitle();
    });
    const shareBtn = this.summaryBody.querySelector('[data-action="share"]') as HTMLButtonElement;
    shareBtn.addEventListener('click', async () => {
      const outcome = await shareRunSummary(summary);
      shareBtn.textContent =
        outcome === 'shared' ? 'SHARED ✓' : outcome === 'copied' ? 'COPIED TO CLIPBOARD ✓' : 'SAVED PNG ✓';
      setTimeout(() => {
        shareBtn.textContent = 'SHARE CARD';
      }, 2200);
    });
  }
}
