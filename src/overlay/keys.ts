export interface KeyHandlers {
  escape(): void;
  rotate(): void;
  close(): void;
}

// The overlay's own shortcuts. The framed page is same-origin with the top document, so its script
// can dispatch keyboard events on this window: only events the browser generated (isTrusted) count.
export function overlayKeyHandler(h: KeyHandlers): (e: KeyboardEvent) => void {
  return (e) => {
    if (!e.isTrusted) return;
    if (e.key === 'Escape') {
      h.escape();
    } else if (e.altKey && e.code === 'KeyR') {
      e.preventDefault();
      h.rotate();
    } else if (e.altKey && e.code === 'KeyX') {
      e.preventDefault();
      h.close();
    }
  };
}
