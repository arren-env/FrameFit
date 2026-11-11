// Detects focus moving from the overlay into the framed page. A click inside the iframe never
// reaches the overlay's pointer listeners, but it blurs the top window.
export function watchFrameFocus(win: Window, host: Element, root: ShadowRoot, onFrameFocus: () => void): () => void {
  let timer = 0;
  const onBlur = (): void => {
    win.clearTimeout(timer);
    // activeElement is updated after the window's blur event, so check on the next task.
    timer = win.setTimeout(() => {
      if (win.document.activeElement === host && root.activeElement instanceof HTMLIFrameElement) onFrameFocus();
    }, 0);
  };
  win.addEventListener('blur', onBlur);
  return () => {
    win.clearTimeout(timer);
    win.removeEventListener('blur', onBlur);
  };
}
