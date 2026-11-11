import devicesJson from '../devices/devices.json';
import { validateCatalogue, validateDevice } from '../devices/validate';
import type { Device } from '../devices/types';
import { canSimulate } from '../sim/url';
import { chromeLocalStore, createSettings } from '../storage/settings';
import {
  disable, enable, enableIfTracked, entryFor, exitTarget, reconcile, setLastUrl, sweepOrphanRules, syncContentScripts,
  type Deps, type SessionState, type TabEntry,
} from './lifecycle';
import type { CaptureReply } from '../shared/messages';
import { route, type RouteSender } from './route';

const SESSION_KEY = 'ff';
const HIDE_CSS = 'html{visibility:hidden!important}';
const BADGE_NO = '#a33b32';

async function paintBadge(tabId: number, text: string): Promise<void> {
  try {
    await chrome.action.setBadgeText({ tabId, text });
    await chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_NO });
  } catch {
    /* tab already gone */
  }
}

const iconSet = (name: string): Record<string, string> =>
  Object.fromEntries([16, 24, 32].map((n) => [String(n), `icons/${name}-${n}.png`]));

// While device view is on, the toolbar button wears a red cross: clicking it closes the view.
async function paintIcon(tabId: number, on: boolean): Promise<void> {
  try {
    await chrome.action.setIcon({ tabId, path: iconSet(on ? 'icon-close' : 'icon') });
  } catch {
    /* tab already gone */
  }
}

async function hidePage(tabId: number): Promise<void> {
  try {
    await chrome.scripting.insertCSS({ target: { tabId }, css: HIDE_CSS });
  } catch {
    /* restricted page */
  }
}

async function unhidePage(tabId: number): Promise<void> {
  for (let i = 0; i < 8; i++) {
    try {
      await chrome.scripting.removeCSS({ target: { tabId }, css: HIDE_CSS });
    } catch {
      return;
    }
  }
}

const deps: Deps = {
  updateSessionRules: (o) => chrome.declarativeNetRequest.updateSessionRules(o),
  getSessionRules: () => chrome.declarativeNetRequest.getSessionRules(),
  async getState() {
    const r = await chrome.storage.session.get(SESSION_KEY);
    return r[SESSION_KEY] as Partial<SessionState> | undefined;
  },
  async setState(s) {
    await chrome.storage.session.set({ [SESSION_KEY]: s });
  },
  getRegisteredContentScripts: (filter) => chrome.scripting.getRegisteredContentScripts(filter),
  registerContentScripts: (scripts) => chrome.scripting.registerContentScripts(scripts),
  unregisterContentScripts: (filter) => chrome.scripting.unregisterContentScripts(filter),
};

// Brings the registered page scripts in line with the tracked tabs. Failures are left for the
// next sync: every enable, disable and worker start runs one.
const syncScripts = (): Promise<void> => syncContentScripts(deps).catch(() => undefined);

const settings = createSettings(chromeLocalStore);
const catalogue = validateCatalogue(devicesJson).devices;

async function pickDevice(): Promise<Device | null> {
  const prefs = await settings.getPrefs();
  if (prefs.lastDeviceId) {
    const id = prefs.lastDeviceId;
    const found = catalogue.find((d) => d.id === id) ?? (await settings.getCustomDevices()).find((d) => d.id === id);
    if (found) return found;
  }
  return catalogue.find((d) => d.category === 'phone') ?? null;
}

async function reconcileWithTabs(): Promise<void> {
  const tabs = await chrome.tabs.query({});
  await reconcile(deps, tabs.map((t) => t.id).filter((id): id is number => typeof id === 'number'));
  await syncScripts();
}

// Once per worker start: drop session rules that no tracked tab owns, then match the page scripts
// to the tracked tabs (registrations do not survive an extension reload or update).
void sweepOrphanRules(deps).catch(() => undefined).then(syncScripts);

async function forget(tabId: number): Promise<void> {
  await disable(deps, tabId).catch(() => undefined);
  await syncScripts();
}

async function leave(tabId: number, entry: TabEntry, messageUrl?: string): Promise<void> {
  await disable(deps, tabId);
  await syncScripts();
  await paintBadge(tabId, '');
  await paintIcon(tabId, false);
  await unhidePage(tabId);
  try {
    await chrome.action.setTitle({ tabId, title: 'FrameFit: show device view' });
  } catch {
    /* tab already gone */
  }
  const url = exitTarget(entry, messageUrl);
  if (url) await chrome.tabs.update(tabId, { url });
  else await chrome.tabs.reload(tabId);
}

async function toggle(tab: chrome.tabs.Tab): Promise<void> {
  if (tab.id === undefined) return;
  const entry = await entryFor(deps, tab.id);
  if (entry) {
    await leave(tab.id, entry);
  } else if (canSimulate(tab.url)) {
    const device = await pickDevice();
    if (!device) {
      await paintBadge(tab.id, '!');
      return;
    }
    await enable(deps, tab.id, device);
    // The scripts must be registered before the reload below, or the reloaded frame runs without them.
    try {
      await syncContentScripts(deps);
    } catch (e) {
      await forget(tab.id);
      throw e;
    }
    await paintBadge(tab.id, '');
    await paintIcon(tab.id, true);
    try {
      await chrome.action.setTitle({ tabId: tab.id, title: 'FrameFit: close device view' });
    } catch {
      /* ignore */
    }
    await chrome.tabs.reload(tab.id);
  } else {
    await paintBadge(tab.id, '!');
    try {
      await chrome.action.setTitle({ tabId: tab.id, title: 'FrameFit cannot show this page' });
    } catch {
      /* ignore */
    }
  }
}

// Returns the promise so tests can await it; Chrome ignores it. Any failure marks the badge.
chrome.action.onClicked.addListener((tab) =>
  toggle(tab).catch(async () => {
    if (tab.id !== undefined) await paintBadge(tab.id, '!');
  }),
);

chrome.commands.onCommand.addListener((command) => {
  void (async () => {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (tab?.id === undefined) return;
    const entry = await entryFor(deps, tab.id);
    if (!entry) return;
    if (command === 'exit') await leave(tab.id, entry);
    else if (command === 'rotate') {
      await chrome.tabs.sendMessage(tab.id, { type: 'sim/command', command: 'rotate' }).catch(() => undefined);
    }
  })().catch(() => undefined);
});

chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status !== 'loading' && info.status !== 'complete') return;
  if (!canSimulate(tab.url) || !(await entryFor(deps, tabId))) return;
  try {
    if (info.status === 'loading') await hidePage(tabId);
    await chrome.scripting.executeScript({ target: { tabId, allFrames: false }, files: ['overlay.js'], injectImmediately: true });
  } catch {
    // Restricted page or tab already gone.
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void forget(tabId);
  void unhidePage(tabId);
});

// Prerendering or instant navigation swapped the tab: the old id is gone, so drop its entry and rules.
chrome.tabs.onReplaced.addListener((_added, removed) => {
  void forget(removed);
});

chrome.runtime.onStartup.addListener(() => { void reconcileWithTabs().catch(() => undefined); });
chrome.runtime.onInstalled.addListener(() => { void reconcileWithTabs().catch(() => undefined); });

// Captures only the sender's own tab: it is checked again just before the call, so a tab switch
// before or during the capture cannot hand back another tab. Needs the <all_urls> host permission.
async function capture(tabId: number, windowId: number): Promise<CaptureReply> {
  try {
    const tab = await chrome.tabs.get(tabId);
    if (!tab.active || tab.windowId !== windowId) return { ok: false, error: 'Show this tab to take a screenshot.' };
    const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: 'png' });
    // The user may have switched tabs while it ran: then the image may be of another tab. Drop it.
    const [now] = await chrome.tabs.query({ active: true, windowId });
    if (now?.id !== tabId) return { ok: false, error: 'The tab changed during the screenshot. Try again.' };
    return { ok: true, dataUrl };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Could not capture the tab.' };
  }
}

async function handle(
  msg: unknown,
  tabId: number,
  sender: RouteSender,
  respond: (reply: unknown) => void,
): Promise<unknown> {
  const entry = await entryFor(deps, tabId);
  const r = route(msg, sender, entry);
  switch (r.kind) {
    case 'ignore':
      return undefined;
    case 'reply':
      return r.reply;
    case 'relay-top':
      if (r.lastUrl !== undefined) await setLastUrl(deps, tabId, r.lastUrl).catch(() => false);
      await chrome.tabs.sendMessage(tabId, r.message, { frameId: 0 }).catch(() => undefined);
      return undefined;
    case 'apply-device': {
      const v = validateDevice(r.device);
      if (!v.ok) return { ok: false, error: v.errors.join('; ') };
      try {
        // Close may have run since route() read the entry: do not re-track a tab it just released.
        if (!(await enableIfTracked(deps, tabId, v.device))) return { ok: false, error: 'Device view is off in this tab.' };
        await syncScripts();
        await settings.setPrefs({ lastDeviceId: v.device.id });
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : String(e) };
      }
    }
    case 'exit':
      // Reply first: navigating the tab closes the message channel, which would reject the overlay's call.
      respond({ ok: true });
      if (entry) await leave(tabId, entry, r.url);
      return undefined;
    case 'go':
      await chrome.tabs.sendMessage(tabId, r.message).catch(() => undefined);
      return undefined;
    case 'capture':
      return capture(tabId, r.windowId);
    case 'open-tab': {
      // Beside this tab and in front: the point is to inspect the page with DevTools at once.
      const here = await chrome.tabs.get(tabId).catch(() => null);
      await chrome.tabs.create({ url: r.url, ...(here ? { index: here.index + 1, windowId: here.windowId } : {}) }).catch(() => undefined);
      return undefined;
    }
  }
}

chrome.runtime.onMessage.addListener((msg: unknown, sender, sendResponse) => {
  const tabId = sender.tab?.id;
  if (sender.id !== chrome.runtime.id || typeof tabId !== 'number') return;
  if (typeof msg !== 'object' || msg === null || typeof (msg as { type?: unknown }).type !== 'string') return;
  let replied = false;
  const respond = (r: unknown): void => {
    if (replied) return;
    replied = true;
    sendResponse(r);
  };
  const from: RouteSender = { frameId: sender.frameId, tab: { active: sender.tab?.active, windowId: sender.tab?.windowId } };
  handle(msg, tabId, from, respond).then(
    (r) => respond(r),
    () => respond(undefined),
  );
  return true;
});
