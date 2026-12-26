import { MODE_CONFIGS } from '../core/rushEngine';
import type { GameMode, GameSnapshot, RunSummary } from '../core/types';
import { getRankTitle, shareRunSummary } from './shareCard';

export interface HudCallbacks {
  onSelectMode: (mode: GameMode) => void;
  onStart: () => void;
  onResetToTitle: () => void;
  onToggleMute: () => void;
}

const ARROW_LEFT_SVG = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>`;
const ARROW_RIGHT_SVG = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>`;
const HORN_CALL_SVG = `<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13h5l9-6v18l-9-6H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z" fill="currentColor"/><path d="M23 11.5c1.8 1.2 2.8 2.8 2.8 4.5s-1 3.3-2.8 4.5"/><path d="M26 8c2.6 2 4 4.8 4 8s-1.4 6-4 8"/></svg>`;
const RESET_SVG = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`;
const SOUND_ON_SVG = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`;
const SOUND_OFF_SVG = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
const TROPHY_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5 5 0 0 0 11 15.9V19H8v2h8v-2h-3v-3.1a5 5 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>`;

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export class HudView {
  private readonly root: HTMLElement;
  private readonly speedLines: HTMLElement;
  private readonly bumpFlash: HTMLElement;
  private readonly topBar: HTMLElement;
  private readonly scoreVal: HTMLElement;
  private readonly speedText: HTMLElement;
  private readonly speedFill: HTMLElement;
  private readonly timerLabel: HTMLElement;
  private readonly timerVal: HTMLElement;
  private readonly comboChip: HTMLElement;
  private readonly muteBtn: HTMLButtonElement;
  private readonly resetBtn: HTMLButtonElement;
  private readonly callBanner: HTMLElement;
  private readonly callIcon: HTMLElement;
  private readonly callText: HTMLElement;
  private readonly callCue: HTMLElement;
  private readonly callUrgencyBar: HTMLElement;
  private readonly banterToast: HTMLElement;
  private readonly titleOverlay: HTMLElement;
  private readonly modeButtons: Map<GameMode, HTMLButtonElement> = new Map();
  private readonly bestBadge: HTMLElement;
  private readonly summaryOverlay: HTMLElement;
  private readonly summaryBody: HTMLElement;
  private readonly callbacks: HudCallbacks;
  private lastSummaryRef: RunSummary | null = null;
  private lastBanterId = -1;

  constructor(container: HTMLElement, callbacks: HudCallbacks) {
    this.root = container;
    this.callbacks = callbacks;

    this.root.innerHTML = `
      <div class="speed-lines hidden" data-ref="speed-lines" aria-hidden="true"></div>
      <div class="bump-flash hidden" data-ref="bump-flash" aria-hidden="true"></div>

      <div class="hud-top hidden">
        <div class="hud-left-stack">
          <div class="hud-stat score-card">
            <span class="stat-label">SCORE</span>
            <span class="stat-value" data-ref="score">0</span>
          </div>
          <div class="speed-pill" aria-hidden="true">
            <span data-ref="speed-text">36 KM/H</span>
            <div class="speed-track"><div class="speed-fill" data-ref="speed-fill"></div></div>
          </div>
        </div>

        <div class="hud-stat hud-center timer-card">
          <span class="stat-label" data-ref="timer-label">TIME</span>
          <span class="stat-value" data-ref="timer">2:00</span>
          <span class="combo-chip hidden" data-ref="combo">2x STREAK</span>
        </div>

        <div class="hud-actions">
          <button type="button" class="icon-btn" data-ref="reset" aria-label="Menu / Restart" title="Menu">${RESET_SVG}</button>
          <button type="button" class="icon-btn" data-ref="mute" aria-label="Toggle sound" title="Mute (M)">${SOUND_ON_SVG}</button>
        </div>
      </div>

      <div class="call-banner hidden" role="status" aria-live="polite" data-ref="call-banner">
        <div class="call-main">
          <span class="call-icon" data-ref="call-icon">${ARROW_LEFT_SVG}</span>
          <span class="call-text" data-ref="call-text">LEFT</span>
        </div>
        <div class="call-cue" data-ref="call-cue">Chai cart ahead</div>
        <div class="call-progress"><div class="call-progress-fill" data-ref="call-urgency"></div></div>
      </div>

      <div class="banter-toast hidden" data-ref="banter"></div>

      <div class="overlay title-overlay" data-ref="title-overlay">
        <div class="title-card">
          <div class="brand-emblem">
            <div class="kicker-ribbon">MORNING BAZAAR EDITION</div>
            <h1 class="game-title">
              <span class="title-gali">GALI</span>
              <span class="title-dash">DASH</span>
            </h1>
          </div>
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
          <div class="best-badge" data-ref="best-badge">${TROPHY_SVG} <span>BEST: 0</span></div>
          <button type="button" class="play-btn" data-ref="play-btn">RIDE NOW</button>
          <div class="controls-hint">
            <span><kbd>←</kbd><kbd>→</kbd> / Swipe</span>
            <span><kbd>Space</kbd> Horn</span>
          </div>
        </div>
      </div>

      <div class="overlay summary-overlay hidden" data-ref="summary-overlay">
        <div class="summary-card" data-ref="summary-body"></div>
      </div>
    `;

    this.speedLines = this.root.querySelector('[data-ref="speed-lines"]')!;
    this.bumpFlash = this.root.querySelector('[data-ref="bump-flash"]')!;
    this.topBar = this.root.querySelector('.hud-top')!;
    this.scoreVal = this.root.querySelector('[data-ref="score"]')!;
    this.speedText = this.root.querySelector('[data-ref="speed-text"]')!;
    this.speedFill = this.root.querySelector('[data-ref="speed-fill"]')!;
    this.timerLabel = this.root.querySelector('[data-ref="timer-label"]')!;
    this.timerVal = this.root.querySelector('[data-ref="timer"]')!;
    this.comboChip = this.root.querySelector('[data-ref="combo"]')!;
    this.muteBtn = this.root.querySelector('[data-ref="mute"]')!;
    this.resetBtn = this.root.querySelector('[data-ref="reset"]')!;
    this.callBanner = this.root.querySelector('[data-ref="call-banner"]')!;
    this.callIcon = this.root.querySelector('[data-ref="call-icon"]')!;
    this.callText = this.root.querySelector('[data-ref="call-text"]')!;
    this.callCue = this.root.querySelector('[data-ref="call-cue"]')!;
    this.callUrgencyBar = this.root.querySelector('[data-ref="call-urgency"]')!;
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
  }

  public setMuted(muted: boolean): void {
    this.muteBtn.innerHTML = muted ? SOUND_OFF_SVG : SOUND_ON_SVG;
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  }

  public update(snapshot: GameSnapshot): void {
    const isTitle = snapshot.phase === 'title';
    const isPlaying = snapshot.phase === 'playing';
    const isOver = snapshot.phase === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.summaryOverlay.classList.toggle('hidden', !isOver);

    // Dynamic screen-edge wind lines during boost surge & soft red vignette flash on bump
    const showBoost = isPlaying && snapshot.player.boostTimer > 0.05;
    this.speedLines.classList.toggle('hidden', !showBoost);
    const showBump = isPlaying && snapshot.player.bumpTimer > 0.35;
    this.bumpFlash.classList.toggle('hidden', !showBump);

    if (isTitle) {
      for (const [mode, btn] of this.modeButtons.entries()) {
        const active = mode === snapshot.mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
      }
      const span = this.bestBadge.querySelector('span');
      if (span) {
        span.textContent = `BEST (${MODE_CONFIGS[snapshot.mode].label.toUpperCase()}): ${snapshot.bestScore.toLocaleString()}`;
      }
    }

    // Score & live km/h speedometer
    this.scoreVal.textContent = snapshot.score.toLocaleString();
    const kmh = Math.round(snapshot.speed * 2.15);
    this.speedText.textContent = `${kmh} KM/H`;
    const speedPct = Math.min(100, Math.max(12, ((snapshot.speed - 10) / 30) * 100));
    this.speedFill.style.width = `${speedPct}%`;
    this.speedFill.classList.toggle('boosting', showBoost);

    // Timer / Hearts
    if (snapshot.timeRemainingSec !== null) {
      this.timerLabel.textContent = 'TIME';
      this.timerVal.textContent = formatClock(snapshot.timeRemainingSec);
      this.timerVal.classList.toggle('urgent', snapshot.timeRemainingSec <= 15);
    } else {
      this.timerLabel.textContent = 'HEARTS';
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

    // Overhead highway-gantry call sign with urgency progress meter
    if (isPlaying && snapshot.activeCall) {
      const c = snapshot.activeCall;
      this.callBanner.classList.remove('hidden', 'kind-left', 'kind-right', 'kind-horn');
      this.callBanner.classList.add(`kind-${c.type.toLowerCase()}`);
      this.callBanner.style.transform = `translateX(-50%) scale(${1 + c.urgency * 0.1})`;
      this.callIcon.innerHTML =
        c.type === 'LEFT' ? ARROW_LEFT_SVG : c.type === 'RIGHT' ? ARROW_RIGHT_SVG : HORN_CALL_SVG;
      this.callText.textContent = c.type;
      this.callCue.textContent = c.cue;
      this.callUrgencyBar.style.width = `${Math.round(c.urgency * 100)}%`;
    } else {
      this.callBanner.classList.add('hidden');
    }

    // Reactive Hinglish banter speech bubble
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

    if (isOver && snapshot.summary && snapshot.summary !== this.lastSummaryRef) {
      this.lastSummaryRef = snapshot.summary;
      this.renderSummary(snapshot.summary);
    } else if (!isOver) {
      this.lastSummaryRef = null;
    }
  }

  private renderSummary(summary: RunSummary): void {
    const rank = getRankTitle(summary.score);
    const headline = summary.isNewBest
      ? 'NEW BEST!'
      : summary.reason === 'hearts'
        ? 'OUT OF HEARTS'
        : 'RIDE COMPLETE';

    this.summaryBody.innerHTML = `
      <div class="rank-ribbon" style="--rank-color: ${rank.color}">${rank.label}</div>
      <div class="summary-kicker">${MODE_CONFIGS[summary.mode].label.toUpperCase()} • ${headline}</div>
      <div class="summary-score">${summary.score.toLocaleString()}</div>
      <div class="summary-grid">
        <div><strong>${summary.cleanCalls}</strong><span>CLEAN</span></div>
        <div><strong>${summary.nearMisses}</strong><span>NEAR MISS</span></div>
        <div><strong>${summary.maxCombo}x</strong><span>MAX STREAK</span></div>
        <div><strong>${summary.misses}</strong><span>BUMPS</span></div>
        <div><strong>${summary.distanceMeters}m</strong><span>DISTANCE</span></div>
        <div><strong>${summary.bestScore.toLocaleString()}</strong><span>BEST</span></div>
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
        outcome === 'shared' ? 'SHARED ✓' : outcome === 'copied' ? 'COPIED ✓' : 'SAVED PNG ✓';
      setTimeout(() => {
        shareBtn.textContent = 'SHARE CARD';
      }, 2200);
    });
  }
}
