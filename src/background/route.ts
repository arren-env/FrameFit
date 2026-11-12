import type { ToFrame, ToOverlay } from '../shared/messages';
import { canSimulate } from '../sim/url';
import { clampLayoutWidth } from '../content/viewport';
import { amISimReply, themeRelay, type TabEntry } from './lifecycle';

// What the worker does with a message from a tab, decided without touching Chrome.
//   reply:        answer the sender with this value.
//   relay-top:    send this rebuilt message to the tab's top frame (and store lastUrl, if set).
//   apply-device: validate this device and switch the tab to it.
//   exit:         close the device view.
//   go:           send this rebuilt message to every frame of the tab.
//   capture:      capture the visible tab of this window (the sender's tab, checked active).
//   open-tab:     open this http(s) page in a normal, unsimulated tab beside the sender's.
//   request-bypass: turn the service worker bypass on for this tab, asking for the permission first.
export type Route =
  | { kind: 'ignore' }
  | { kind: 'reply'; reply: unknown }
  | { kind: 'relay-top'; message: ToOverlay; lastUrl?: string }
  | { kind: 'apply-device'; device: unknown }
  | { kind: 'exit'; url?: string }
  | { kind: 'go'; message: ToFrame }
  | { kind: 'capture'; windowId: number }
  | { kind: 'open-tab'; url: string }
  | { kind: 'request-bypass' };

// What the worker knows about the sender: its frame and, for a tab, whether it is the active tab.
export interface RouteSender {
  frameId?: number;
  tab?: { active?: boolean; windowId?: number };
}

const NOT_VISIBLE = 'Show this tab to take a screenshot.';

const IGNORE: Route = { kind: 'ignore' };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

// The caller has already checked that the sender is this extension and has a tab.
// frame/* messages are accepted only from a child frame of a tracked tab, sim/* only from its top
// frame. Relayed messages are rebuilt from checked fields, so nothing else a page puts in them passes.
// sim/capture also needs the sender's tab to be the active tab of its window: the API captures
// whatever that window shows, so a background tab must never trigger it.
export function route(msg: unknown, sender: RouteSender, entry: TabEntry | null): Route {
  if (!isRecord(msg) || typeof msg.type !== 'string') return IGNORE;
  const { frameId } = sender;

  if (msg.type === 'frame/am-i-sim') return { kind: 'reply', reply: amISimReply(entry) };

  if (msg.type.startsWith('frame/')) {
    if (!entry || typeof frameId !== 'number' || frameId === 0) return IGNORE;
    switch (msg.type) {
      case 'frame/navigated': {
        if (typeof msg.url !== 'string' || msg.top !== true) return IGNORE;
        const title = typeof msg.title === 'string' ? msg.title : '';
        return { kind: 'relay-top', message: { type: 'frame/navigated', url: msg.url, title, top: true }, lastUrl: msg.url };
      }
      case 'frame/scrolled':
        if (msg.dir !== 'up' && msg.dir !== 'down') return IGNORE;
        return { kind: 'relay-top', message: { type: 'frame/scrolled', dir: msg.dir, atTop: msg.atTop === true } };
      case 'frame/viewport': {
        if (msg.width !== null && typeof msg.width !== 'number') return IGNORE;
        const width = msg.width === null ? null : clampLayoutWidth(msg.width);
        if (msg.width !== null && width === null) return IGNORE;
        return { kind: 'relay-top', message: { type: 'frame/viewport', width } };
      }
      case 'frame/theme': {
        const relay = themeRelay(msg);
        return relay ? { kind: 'relay-top', message: relay } : IGNORE;
      }
    }
    return IGNORE;
  }

  if (!entry || frameId !== 0) return IGNORE;
  switch (msg.type) {
    case 'sim/hello':
      return { kind: 'reply', reply: { device: entry.device } };
    case 'sim/apply-device':
      return { kind: 'apply-device', device: msg.device };
    case 'sim/exit':
      return typeof msg.url === 'string' ? { kind: 'exit', url: msg.url } : { kind: 'exit' };
    case 'sim/go':
      if (msg.action !== 'back' && msg.action !== 'forward' && msg.action !== 'reload') return IGNORE;
      return { kind: 'go', message: { type: 'sim/go', action: msg.action } };
    case 'sim/request-bypass':
      return { kind: 'request-bypass' };
    case 'sim/open-tab':
      return typeof msg.url === 'string' && canSimulate(msg.url) ? { kind: 'open-tab', url: msg.url } : IGNORE;
    case 'sim/capture': {
      const windowId = sender.tab?.windowId;
      if (sender.tab?.active !== true || typeof windowId !== 'number') return { kind: 'reply', reply: { ok: false, error: NOT_VISIBLE } };
      return { kind: 'capture', windowId };
    }
  }
  return IGNORE;
}
