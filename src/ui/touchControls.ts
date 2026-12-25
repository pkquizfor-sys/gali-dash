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

export function createTouchControls(
  canvas: HTMLElement,
  callbacks: TouchControlCallbacks,
): TouchController {
  const wrap = document.createElement('div');
  wrap.className = 'touch-controls hidden';
  wrap.innerHTML = `
    <div class="steer-pads">
      <button type="button" class="pad-btn" data-dir="left" aria-label="Steer left">
        <span aria-hidden="true">◀</span>
      </button>
      <button type="button" class="pad-btn" data-dir="right" aria-label="Steer right">
        <span aria-hidden="true">▶</span>
      </button>
    </div>
    <button type="button" class="horn-btn" aria-label="Honk horn">
      <span class="horn-ring"></span>
      <span class="horn-icon" aria-hidden="true">📣</span>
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
