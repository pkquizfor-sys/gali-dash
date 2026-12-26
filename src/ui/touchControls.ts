export interface TouchControlCallbacks {
  onLeft: () => void;
  onRight: () => void;
  onHorn: () => void;
}

export interface TouchController {
  element: HTMLElement;
  setVisible: (visible: boolean) => void;
  setHornCooldown: (ratio: number) => void;
  destroy: () => void;
}

const LEFT_SVG = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
const RIGHT_SVG = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`;
const HORN_SVG = `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13h5l9-6v18l-9-6H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z" fill="currentColor"/><path d="M23 11.5c1.8 1.2 2.8 2.8 2.8 4.5s-1 3.3-2.8 4.5"/><path d="M26 8c2.6 2 4 4.8 4 8s-1.4 6-4 8"/></svg>`;

export function createTouchControls(
  canvas: HTMLElement,
  callbacks: TouchControlCallbacks,
): TouchController {
  const wrap = document.createElement('div');
  wrap.className = 'touch-controls hidden';
  wrap.innerHTML = `
    <div class="steer-pads">
      <button type="button" class="pad-btn" data-dir="left" aria-label="Steer left">
        ${LEFT_SVG}
      </button>
      <button type="button" class="pad-btn" data-dir="right" aria-label="Steer right">
        ${RIGHT_SVG}
      </button>
    </div>
    <button type="button" class="horn-btn" aria-label="Honk horn">
      <span class="horn-ring"></span>
      <span class="horn-icon">${HORN_SVG}</span>
      <span class="horn-label">HORN</span>
    </button>
  `;

  const leftBtn = wrap.querySelector('[data-dir="left"]') as HTMLButtonElement;
  const rightBtn = wrap.querySelector('[data-dir="right"]') as HTMLButtonElement;
  const hornBtn = wrap.querySelector('.horn-btn') as HTMLButtonElement;
  const hornRing = wrap.querySelector('.horn-ring') as HTMLElement;

  const fireLeft = (e: Event) => {
    e.preventDefault();
    callbacks.onLeft();
  };
  const fireRight = (e: Event) => {
    e.preventDefault();
    callbacks.onRight();
  };
  const fireHorn = (e: Event) => {
    e.preventDefault();
    callbacks.onHorn();
  };

  leftBtn.addEventListener('pointerdown', fireLeft);
  rightBtn.addEventListener('pointerdown', fireRight);
  hornBtn.addEventListener('pointerdown', fireHorn);

  // Horizontal swipe anywhere on canvas for natural one-handed mobile play
  let swipeStartX: number | null = null;
  let swipeFired = false;

  const onPointerDown = (e: PointerEvent) => {
    swipeStartX = e.clientX;
    swipeFired = false;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (swipeStartX === null || swipeFired) return;
    const dx = e.clientX - swipeStartX;
    if (Math.abs(dx) > 36) {
      swipeFired = true;
      if (dx < 0) callbacks.onLeft();
      else callbacks.onRight();
    }
  };
  const onPointerUp = () => {
    swipeStartX = null;
    swipeFired = false;
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  return {
    element: wrap,
    setVisible(visible: boolean) {
      wrap.classList.toggle('hidden', !visible);
    },
    setHornCooldown(ratio: number) {
      const clamped = Math.max(0, Math.min(1, ratio));
      hornBtn.classList.toggle('cooling', clamped > 0.02);
      hornRing.style.setProperty('--cooldown', String(clamped));
    },
    destroy() {
      leftBtn.removeEventListener('pointerdown', fireLeft);
      rightBtn.removeEventListener('pointerdown', fireRight);
      hornBtn.removeEventListener('pointerdown', fireHorn);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    },
  };
}
