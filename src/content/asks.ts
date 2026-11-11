// Child frames ask whether they are inside a simulation. Asks that arrive before this frame has
// its own answer wait for it; later ones are answered at once. One listener, which drop() removes
// (this frame is not simulated), so no child window is held after it is no longer needed.
export interface Asks {
  answer(tell: (source: Window) => void): void;
  drop(): void;
}

export function bufferAsks(win: Window, isAsk: (data: unknown) => boolean): Asks {
  const pending = new Set<Window>();
  let tell: ((source: Window) => void) | null = null;
  const onMessage = (e: MessageEvent): void => {
    if (!isAsk(e.data) || e.source === win || !e.source) return;
    if (tell) tell(e.source as Window);
    else pending.add(e.source as Window);
  };
  win.addEventListener('message', onMessage);
  return {
    answer(fn) {
      tell = fn;
      for (const source of pending) fn(source);
      pending.clear();
    },
    drop() {
      win.removeEventListener('message', onMessage);
      pending.clear();
    },
  };
}
