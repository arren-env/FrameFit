import type { Device } from '../devices/types';
import type { AmISimReply, ThemeSource } from '../shared/messages';
import { canSimulate } from '../sim/url';
import { isTouchDevice } from '../sim/geometry';
import { buildRules, idsFromBase, RULES_PER_TAB } from './rules';

// lastUrl: the URL the simulated frame last reported as its top document (set from frame/navigated).
export interface TabEntry { base: number; device: Device; lastUrl?: string }
export interface SessionState { simTabs: Record<string, TabEntry>; nextBase: number }
export interface Deps {
  updateSessionRules(o: { addRules?: chrome.declarativeNetRequest.Rule[]; removeRuleIds?: number[] }): Promise<void>;
  getSessionRules(): Promise<chrome.declarativeNetRequest.Rule[]>;
  getState(): Promise<Partial<SessionState> | undefined>;
  setState(s: SessionState): Promise<void>;
  getRegisteredContentScripts(filter: chrome.scripting.ContentScriptFilter): Promise<chrome.scripting.RegisteredContentScript[]>;
  registerContentScripts(scripts: chrome.scripting.RegisteredContentScript[]): Promise<void>;
  unregisterContentScripts(filter: chrome.scripting.ContentScriptFilter): Promise<void>;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function toEntry(v: unknown): TabEntry | null {
  if (!isRecord(v) || !Number.isInteger(v.base) || (v.base as number) < 1 || !isRecord(v.device)) return null;
  const entry: TabEntry = { base: v.base as number, device: v.device as unknown as Device };
  if (typeof v.lastUrl === 'string' && canSimulate(v.lastUrl)) entry.lastUrl = v.lastUrl;
  return entry;
}

export async function readState(deps: Deps): Promise<SessionState> {
  const raw: unknown = await deps.getState();
  const simTabs: Record<string, TabEntry> = {};
  let nextBase = 1;
  if (isRecord(raw)) {
    if (isRecord(raw.simTabs)) {
      for (const [k, v] of Object.entries(raw.simTabs)) {
        const entry = toEntry(v);
        if (entry) simTabs[k] = entry;
      }
    }
    if (Number.isInteger(raw.nextBase) && (raw.nextBase as number) >= 1) nextBase = raw.nextBase as number;
  }
  // Never hand out a base that an existing entry already covers.
  for (const e of Object.values(simTabs)) nextBase = Math.max(nextBase, e.base + RULES_PER_TAB);
  return { simTabs, nextBase };
}

// State changes are read-modify-write; run them one at a time so concurrent events cannot clobber each other.
let queue: Promise<unknown> = Promise.resolve();
function serialised<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

export function enable(deps: Deps, tabId: number, device: Device): Promise<void> {
  return serialised(() => applyDevice(deps, tabId, device, false)).then(() => undefined);
}

// For a device change from the overlay: switches the device only if the tab is still tracked when
// its turn in the queue comes, so a Close that ran first is not undone. Resolves false if not tracked.
export function enableIfTracked(deps: Deps, tabId: number, device: Device): Promise<boolean> {
  return serialised(() => applyDevice(deps, tabId, device, true));
}

async function applyDevice(deps: Deps, tabId: number, device: Device, onlyIfTracked: boolean): Promise<boolean> {
  const state = await readState(deps);
  const key = String(tabId);
  const existing = state.simTabs[key];
  if (onlyIfTracked && !existing) return false;
  const base = existing ? existing.base : state.nextBase;
  const ids = idsFromBase(base);
  // Throws before any state is written if the tab id or device is unusable.
  const addRules = buildRules(tabId, ids, device);
  await deps.updateSessionRules({ removeRuleIds: [...ids], addRules });
  const previous = existing?.device;
  state.simTabs[key] = existing ? { ...existing, base, device } : { base, device };
  if (!existing) state.nextBase = base + RULES_PER_TAB;
  try {
    await deps.setState(state);
  } catch (e) {
    if (!existing) await deps.updateSessionRules({ removeRuleIds: [...ids] }).catch(() => undefined);
    else if (previous) {
      await deps.updateSessionRules({ removeRuleIds: [...ids], addRules: buildRules(tabId, ids, previous) }).catch(() => undefined);
    }
    throw e;
  }
  return true;
}

export function disable(deps: Deps, tabId: number): Promise<boolean> {
  return serialised(async () => {
    const state = await readState(deps);
    const key = String(tabId);
    const entry = state.simTabs[key];
    if (!entry) return false;
    await deps.updateSessionRules({ removeRuleIds: [...idsFromBase(entry.base)] });
    delete state.simTabs[key];
    await deps.setState(state);
    return true;
  });
}

export async function entryFor(deps: Deps, tabId: number): Promise<TabEntry | null> {
  return (await readState(deps)).simTabs[String(tabId)] ?? null;
}

export async function reconcile(deps: Deps, liveTabIds: number[]): Promise<number[]> {
  const live = new Set(liveTabIds.map(String));
  const state = await readState(deps);
  const removed: number[] = [];
  for (const key of Object.keys(state.simTabs)) {
    if (live.has(key)) continue;
    if (await disable(deps, Number(key))) removed.push(Number(key));
  }
  return removed;
}

// Removes session rules no tracked tab owns: rules left behind if the worker stopped between
// updateSessionRules and setState. A rule is owned only if its id lies in a tracked entry's
// [base, base + RULES_PER_TAB) and its first tabIds entry is that same tab.
export function sweepOrphanRules(deps: Deps): Promise<number[]> {
  return serialised(async () => {
    const rules = await deps.getSessionRules();
    const state = await readState(deps);
    const orphans: number[] = [];
    for (const r of rules) {
      const tabId = r.condition?.tabIds?.[0];
      const entry = typeof tabId === 'number' ? state.simTabs[String(tabId)] : undefined;
      if (!entry || r.id < entry.base || r.id >= entry.base + RULES_PER_TAB) orphans.push(r.id);
    }
    if (orphans.length > 0) await deps.updateSessionRules({ removeRuleIds: orphans });
    return orphans;
  });
}

// The page scripts are registered only while device view is on in at least one tab, so ordinary
// browsing never runs them. Not persisted: session state and session rules do not survive a restart either.
export const CONTENT_SCRIPTS: readonly chrome.scripting.RegisteredContentScript[] = [
  {
    id: 'framefit-main',
    js: ['main-world.js'],
    matches: ['http://*/*', 'https://*/*'],
    allFrames: true,
    runAt: 'document_start',
    world: 'MAIN',
    persistAcrossSessions: false,
  },
  {
    id: 'framefit-frame',
    js: ['frame.js'],
    matches: ['http://*/*', 'https://*/*'],
    allFrames: true,
    runAt: 'document_start',
    persistAcrossSessions: false,
  },
];
const SCRIPT_IDS = CONTENT_SCRIPTS.map((s) => s.id);

export function scriptsWanted(trackedCount: number): boolean {
  return trackedCount > 0;
}

// Idempotent: registers the scripts that are missing or unregisters the ones present, to match
// the tracked tabs. Runs in the state queue, so two calls never both register the same id.
export function syncContentScripts(deps: Deps): Promise<void> {
  return serialised(async () => {
    const state = await readState(deps);
    const present = new Set((await deps.getRegisteredContentScripts({ ids: SCRIPT_IDS })).map((s) => s.id));
    if (scriptsWanted(Object.keys(state.simTabs).length)) {
      const missing = CONTENT_SCRIPTS.filter((s) => !present.has(s.id));
      if (missing.length > 0) await deps.registerContentScripts(missing.map((s) => ({ ...s })));
    } else {
      const ids = SCRIPT_IDS.filter((id) => present.has(id));
      if (ids.length > 0) await deps.unregisterContentScripts({ ids });
    }
  });
}

export function setLastUrl(deps: Deps, tabId: number, url: string): Promise<boolean> {
  return serialised(async () => {
    if (!canSimulate(url)) return false;
    const state = await readState(deps);
    const entry = state.simTabs[String(tabId)];
    if (!entry) return false;
    entry.lastUrl = url;
    await deps.setState(state);
    return true;
  });
}

// Where the tab goes when the device view is closed; null means reload.
export function exitTarget(entry: TabEntry, messageUrl?: string): string | null {
  if (entry.lastUrl) return entry.lastUrl;
  if (messageUrl !== undefined && canSimulate(messageUrl)) return messageUrl;
  return null;
}

export function amISimReply(entry: TabEntry | null): AmISimReply {
  return { sim: entry !== null, touch: entry !== null && isTouchDevice(entry.device) };
}

// frame/theme carries a page-chosen colour to the overlay: only plain hex or numeric rgb()/rgba() pass.
// Every CSS hex form (#rgb, #rgba, #rrggbb, #rrggbbaa), matching what pageTheme.ts parses.
const HEX_COLOUR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_COLOUR = /^rgba?\(\d{1,3}(?:\.\d+)?, ?\d{1,3}(?:\.\d+)?, ?\d{1,3}(?:\.\d+)?(?:, ?(?:\d*\.)?\d+)?\)$/;
export function sanitizeTheme(color: unknown): string | null {
  if (typeof color !== 'string' || color.length > 40) return null;
  return HEX_COLOUR.test(color) || RGB_COLOUR.test(color) ? color : null;
}

// The frame/theme message rebuilt from checked fields, or null when anything is off.
export function themeRelay(msg: unknown): { type: 'frame/theme'; color: string; source: ThemeSource } | null {
  if (!isRecord(msg)) return null;
  const color = sanitizeTheme(msg.color);
  const source = msg.source;
  if (color === null || (source !== 'meta' && source !== 'background')) return null;
  return { type: 'frame/theme', color, source };
}
