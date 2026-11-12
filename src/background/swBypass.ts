// A site's own service worker answers requests outside FrameFit's tab-scoped header rules: what it
// fetches carries no tab id, and what it serves from its cache never reaches the network. Either
// way the simulated frame keeps the site's X-Frame-Options / frame-ancestors and the desktop UA.
// While device view is on, the tab is told through the debugger to skip service workers, as
// DevTools' "Bypass for network" does. Chrome shows its "is debugging this browser" bar meanwhile.
// Best effort: if it cannot be turned on, the view still opens without it.
// The debugger permission is optional: FrameFit installs without it, and the overlay offers to
// ask for it when the tab's page is answered by a service worker (consent.ts).

export interface DebuggerApi {
  attach(target: { tabId: number }, version: string): Promise<void>;
  detach(target: { tabId: number }): Promise<void>;
  sendCommand(target: { tabId: number }, method: string, params?: object): Promise<unknown>;
}

const PROTOCOL = '1.3';

export async function bypassServiceWorkers(api: DebuggerApi, tabId: number): Promise<boolean> {
  const target = { tabId };
  let attachedNow = true;
  try {
    await api.attach(target, PROTOCOL);
  } catch {
    // Already attached by this extension (a worker restart lost track of it), a restricted page,
    // or another debugger client that refuses company. The commands below tell which.
    attachedNow = false;
  }
  try {
    await api.sendCommand(target, 'Network.enable');
    await api.sendCommand(target, 'Network.setBypassServiceWorker', { bypass: true });
    return true;
  } catch {
    if (attachedNow) await api.detach(target).catch(() => undefined);
    return false;
  }
}

export async function releaseServiceWorkers(api: DebuggerApi, tabId: number): Promise<void> {
  await api.detach({ tabId }).catch(() => undefined);
}

// What the overlay says when Chrome ends the session while device view is still on. A closed tab
// needs no word; anything else (the user cancelled the debugging bar, DevTools took over) means
// the site's service worker is in charge again.
export const BYPASS_LOST =
  'Debugging was turned off, so this site’s service worker is active again. If the page stops loading, close and reopen device view.';

export function detachNotice(reason: string | undefined): string | null {
  return reason === 'target_closed' ? null : BYPASS_LOST;
}

// Tabs that a debugger is attached to but FrameFit no longer simulates: left over when the worker
// stopped between attaching and detaching. Detaching one that is not ours fails harmlessly.
export function strayTabs(
  targets: readonly { tabId?: number; attached: boolean; type?: string }[],
  tracked: ReadonlySet<number>,
): number[] {
  const out: number[] = [];
  for (const t of targets) {
    if (t.attached && typeof t.tabId === 'number' && !tracked.has(t.tabId)) out.push(t.tabId);
  }
  return out;
}

export const DEBUGGER_PERMISSION: chrome.permissions.Permissions = { permissions: ['debugger'] };

// The consent page's address carries the tab it was opened for.
export const CONSENT_PAGE = 'consent.html';

export function consentTabId(search: string): number | null {
  const raw = new URLSearchParams(search).get('tab');
  if (raw === null || !/^\d{1,10}$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}
