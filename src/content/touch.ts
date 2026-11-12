// Mouse -> touch emulation for the simulated frame: touch events, drag-to-scroll, inertia.

// Any contenteditable value but "false" makes an element editable ("", "true", "plaintext-only").
const EDITABLE = 'input,textarea,select,[contenteditable]:not([contenteditable="false" i])';
// The mouse's own pointer events. A phone sends only touch pointers, and handlers that act on
// pointerdown (menu triggers that toggle) would otherwise see the mouse's and then the synthetic one.
const MOUSE_POINTER_EVENTS = [
  'pointerdown', 'pointermove', 'pointerup', 'pointercancel',
  'pointerover', 'pointerout', 'pointerenter', 'pointerleave',
] as const;

const isEditable = (el: Element | null): boolean => {
  if (!el || !el.closest) return false;
  return el.closest(EDITABLE) !== null || (el as HTMLElement).isContentEditable === true;
};
const DRAG_THRESHOLD = 5;

// Stops the mouse's own pointer events before the page sees them; text fields keep them, as no
// touch gesture is emulated there. main-world.ts calls this at document_start, so it runs ahead of
// any listener the page adds on window; attachTouch calls it too, for frames main-world cannot see.
// Calling it twice is harmless: the first listener stops the event before the second runs.
// active: while it returns false the mouse's events pass. main-world.ts registers early but turns
// blocking on only when the frame's isolated script reports touch emulation armed: until the
// worker confirms the tab, or when it says the tab is not simulated, nothing would replace them.
export function blockMousePointers(win: Window, active: () => boolean = () => true): () => void {
  const onMousePointer = (ev: Event): void => {
    const p = ev as PointerEvent;
    if (!p.isTrusted || p.pointerType !== 'mouse' || !active()) return;
    if (isEditable(p.target as Element | null)) return;
    p.stopImmediatePropagation();
  };
  for (const type of MOUSE_POINTER_EVENTS) win.addEventListener(type, onMousePointer, true);
  return () => {
    for (const type of MOUSE_POINTER_EVENTS) win.removeEventListener(type, onMousePointer, true);
  };
}

export function signalTouch(win: Window): void {
  try {
    if (!('ontouchstart' in win)) (win as Window & { ontouchstart: null }).ontouchstart = null;
  } catch {
    /* ignore */
  }
}

type TouchCtors = {
  Touch?: new (init: Record<string, unknown>) => unknown;
  TouchEvent?: new (type: string, init: Record<string, unknown>) => Event;
};

export function attachTouch(win: Window, opts: { friction?: number } = {}): () => void {
  const friction = opts.friction ?? 0.95;
  const doc = win.document;
  const ctors = win as unknown as TouchCtors;

  let down: MouseEvent | null = null;
  let startEl: Element | null = null; // touchstart target; later touch events go here, as on a real screen
  let moved = false;
  let lastX = 0;
  let lastY = 0;
  let lastT = 0;
  let velX = 0;
  let velY = 0;
  let raf = 0;
  let targetY: Element | null = null;
  let targetX: Element | null = null;

  const scroller = (el: Element | null, axis: 'x' | 'y'): Element | null => {
    for (let n = el; n && n !== doc.documentElement; n = n.parentElement) {
      const s = win.getComputedStyle(n);
      if (axis === 'y' && /(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight) return n;
      if (axis === 'x' && /(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth) return n;
    }
    return doc.scrollingElement ?? doc.documentElement;
  };

  const pointer = (type: string, ev: MouseEvent): void => {
    try {
      const el = startEl;
      const Ctor = (win as unknown as { PointerEvent?: new (type: string, init: PointerEventInit) => Event }).PointerEvent;
      if (!el || typeof Ctor !== 'function') return;
      el.dispatchEvent(new Ctor(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        pointerId: 1,
        pointerType: 'touch',
        isPrimary: true,
        clientX: ev.clientX,
        clientY: ev.clientY,
        // A move changes no button: the spec's -1. Down and up are the primary (left) button.
        button: type === 'pointermove' ? -1 : 0,
        buttons: type === 'pointerup' ? 0 : 1,
      }));
    } catch {
      /* PointerEvent unavailable */
    }
  };

  const touch = (type: string, ev: MouseEvent): void => {
    try {
      const { Touch, TouchEvent } = ctors;
      const el = startEl;
      if (!Touch || !TouchEvent || !el) return;
      const t = new Touch({
        identifier: 1,
        target: el,
        clientX: ev.clientX,
        clientY: ev.clientY,
        pageX: ev.pageX,
        pageY: ev.pageY,
        screenX: ev.screenX,
        screenY: ev.screenY,
      });
      const list = type === 'touchend' ? [] : [t];
      el.dispatchEvent(
        new TouchEvent(type, {
          bubbles: true,
          cancelable: true,
          composed: true,
          touches: list,
          targetTouches: list,
          changedTouches: [t],
        }),
      );
    } catch {
      /* Touch constructors unavailable or rejected */
    }
  };

  const onDown = (ev: MouseEvent): void => {
    win.cancelAnimationFrame(raf);
    if (ev.button !== 0) return;
    const el = ev.target as Element | null;
    if (isEditable(el)) return;
    down = ev;
    startEl = el;
    moved = false;
    lastX = ev.clientX;
    lastY = ev.clientY;
    lastT = win.performance.now();
    velX = 0;
    velY = 0;
    targetY = scroller(el, 'y');
    targetX = scroller(el, 'x');
    pointer('pointerdown', ev);
    touch('touchstart', ev);
  };

  const onUp = (ev: MouseEvent): void => {
    if (!down) return;
    pointer('pointerup', ev);
    touch('touchend', ev);
    down = null;
    startEl = null;
    if (!moved) return;
    const glide = (): void => {
      velX *= friction;
      velY *= friction;
      if (Math.abs(velX) < 0.5 && Math.abs(velY) < 0.5) return;
      if (targetY) targetY.scrollTop -= velY;
      if (targetX) targetX.scrollLeft -= velX;
      raf = win.requestAnimationFrame(glide);
    };
    raf = win.requestAnimationFrame(glide);
  };

  const onMove = (ev: MouseEvent): void => {
    if (!down) return;
    // The button was released where we could not see it (outside the frame): treat as a release.
    if (ev.buttons === 0) {
      onUp(ev);
      return;
    }
    const now = win.performance.now();
    const dx = ev.clientX - lastX;
    const dy = ev.clientY - lastY;
    if (!moved && Math.hypot(ev.clientX - down.clientX, ev.clientY - down.clientY) > DRAG_THRESHOLD) moved = true;
    if (moved) {
      if (targetY) targetY.scrollTop -= dy;
      if (targetX) targetX.scrollLeft -= dx;
      const dt = Math.max(1, now - lastT);
      velX = (dx / dt) * 16;
      velY = (dy / dt) * 16;
      ev.preventDefault();
      win.getSelection()?.removeAllRanges();
    }
    lastX = ev.clientX;
    lastY = ev.clientY;
    lastT = now;
    pointer('pointermove', ev);
    touch('touchmove', ev);
  };

  const onClick = (ev: MouseEvent): void => {
    if (!moved) return;
    ev.preventDefault();
    ev.stopPropagation();
    moved = false;
  };

  const onDragStart = (ev: Event): void => ev.preventDefault();

  win.addEventListener('mousedown', onDown, true);
  win.addEventListener('mousemove', onMove, true);
  win.addEventListener('mouseup', onUp, true);
  win.addEventListener('click', onClick, true);
  win.addEventListener('dragstart', onDragStart, true);
  const unblock = blockMousePointers(win);

  return () => {
    win.cancelAnimationFrame(raf);
    win.removeEventListener('mousedown', onDown, true);
    win.removeEventListener('mousemove', onMove, true);
    win.removeEventListener('mouseup', onUp, true);
    win.removeEventListener('click', onClick, true);
    win.removeEventListener('dragstart', onDragStart, true);
    unblock();
    down = null;
    startEl = null;
    moved = false;
  };
}
