type Send = (message: unknown) => Promise<unknown>;

function contextValid(): boolean {
  try {
    return typeof chrome !== 'undefined' && !!chrome.runtime?.id;
  } catch {
    return false;
  }
}

// The one place the overlay talks to the extension. Resolves to null on any failure.
// onFail runs once when the call throws or the extension context is gone.
export async function safeSend<T = unknown>(
  message: unknown,
  onFail?: () => void,
  send?: Send,
): Promise<T | null> {
  try {
    if (!send && !contextValid()) throw new Error('Extension context invalidated');
    const reply = await (send ?? ((m) => chrome.runtime.sendMessage(m)))(message);
    return (reply ?? null) as T | null;
  } catch {
    onFail?.();
    return null;
  }
}

// Close when the extension cannot be reached: go to the frame's URL if it is a web page, else reload.
export function exitFallback(url: string, loc: Pick<Location, 'assign' | 'reload'>): void {
  let ok = false;
  try {
    const p = new URL(url).protocol;
    ok = p === 'http:' || p === 'https:';
  } catch {
    ok = false;
  }
  if (ok) loc.assign(url);
  else loc.reload();
}

// Close always closes. The worker replies { ok: true } before it navigates the tab. safeSend turns
// no reply (the tab is not tracked) and a failed send into null; on null, leave on our own.
export async function closeView(url: string, loc: Pick<Location, 'assign' | 'reload'>, send?: Send): Promise<void> {
  const reply = await safeSend({ type: 'sim/exit', url }, undefined, send);
  if (reply === null) exitFallback(url, loc);
}

// Close for the overlay: only the first call does anything. After it the page is leaving, either
// by the worker or by the fallback, so a second click must not navigate again.
export function createCloser(loc: Pick<Location, 'assign' | 'reload'>, send?: Send): (url: string) => Promise<void> {
  let closing = false;
  return async (url) => {
    if (closing) return;
    closing = true;
    await closeView(url, loc, send);
  };
}

// A page restored from the back/forward cache brings this overlay back with it. If the tab no
// longer has a device, reload so the normal page returns.
export async function recheckOnRestore(e: { persisted: boolean }, reload: () => void, send?: Send): Promise<void> {
  if (!e.persisted) return;
  const hello = await safeSend<{ device?: unknown }>({ type: 'sim/hello' }, undefined, send);
  if (!hello?.device) reload();
}

// Stops the original page's remaining loads and not-yet-run scripts, then takes over the document.
// Scripts that already ran are not undone. If stopping did not end parsing, wait for the DOM.
export function stopThenTakeOver(
  win: { stop(): void },
  doc: { readonly readyState: DocumentReadyState | string; addEventListener: Document['addEventListener'] },
  takeOver: () => void,
): void {
  try {
    win.stop();
  } catch {
    /* nothing to stop */
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', takeOver, { once: true });
  else takeOver();
}
