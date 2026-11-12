import type { Device } from '../devices/types';
import { canRotate, clampZoom, type Orientation } from '../sim/geometry';
import { normalizeAddress } from '../sim/url';
import type { Prefs } from '../storage/settings';
import type { ThemeSource } from '../shared/messages';
import type { Scheme } from '../content/scheme';

export interface SimState {
  device: Device;
  orientation: Orientation;
  zoom: number | 'fit';
  url: string;
  host: string;
  panelOpen: boolean;
  popover: 'none' | Popover;
  frameKey: number; // bumped when the iframe element must be recreated (device change, reload)
  navKey: number; // bumped when the same iframe is sent to a new address, so its history is kept
  barsCollapsed: boolean; // browser bars collapsed after scrolling down: iOS Safari to a host pill, Android Chrome's toolbar slid away
  pageColor: string | null; // the page's theme colour as the frame reported it; null until it does
  pageSource: ThemeSource | null; // where pageColor came from: a theme-color meta or the background
  layoutWidth: number | null; // width the page asks a phone to lay it out at (viewport meta); null: the device's own
  scheme: Scheme; // the device's light or dark appearance, which the page's prefers-color-scheme follows
  frameless: boolean; // only the page's viewport is shown, without the drawn device
}

export type Popover = 'info' | 'zoom' | 'shot';

export type Action =
  | { type: 'set-device'; device: Device }
  | { type: 'rotate' }
  | { type: 'set-zoom'; zoom: number | 'fit' }
  | { type: 'navigate'; url: string }
  | { type: 'frame-navigated'; url: string }
  | { type: 'reload-frame' }
  | { type: 'toggle-scheme' }
  | { type: 'toggle-frame' }
  | { type: 'bars-collapse' }
  | { type: 'bars-expand' }
  | { type: 'page-theme'; color: string; source: ThemeSource }
  | { type: 'page-viewport'; width: number | null }
  | { type: 'toggle-panel' }
  | { type: 'close-panel' }
  | { type: 'toggle-popover'; popover: Popover };

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

// computerDark: the computer's own appearance, used until a scheme has been chosen.
export function initialState(device: Device, url: string, prefs: Prefs, computerDark = false): SimState {
  return {
    device,
    orientation: canRotate(device) ? prefs.orientation : 'portrait',
    zoom: prefs.zoom,
    url,
    host: hostOf(url) ?? '',
    panelOpen: false,
    popover: 'none',
    frameKey: 0,
    navKey: 0,
    barsCollapsed: false,
    pageColor: null,
    pageSource: null,
    layoutWidth: null,
    scheme: prefs.scheme ?? (computerDark ? 'dark' : 'light'),
    frameless: prefs.frameless ?? false,
  };
}

export function reduce(s: SimState, a: Action): SimState {
  switch (a.type) {
    case 'set-device':
      return {
        ...s,
        device: a.device,
        orientation: canRotate(a.device) ? s.orientation : 'portrait',
        panelOpen: false,
        popover: 'none',
        frameKey: s.frameKey + 1,
        barsCollapsed: false,
        pageColor: null,
        pageSource: null,
        layoutWidth: null,
      };
    case 'rotate':
      if (!canRotate(s.device)) return s;
      return { ...s, orientation: s.orientation === 'portrait' ? 'landscape' : 'portrait' };
    case 'set-zoom':
      return { ...s, zoom: a.zoom === 'fit' ? 'fit' : clampZoom(a.zoom), popover: 'none' };
    case 'navigate': {
      const url = normalizeAddress(a.url);
      if (!url || url === s.url) return s;
      return { ...s, url, host: hostOf(url) ?? s.host, navKey: s.navKey + 1, barsCollapsed: false, pageColor: null, pageSource: null, layoutWidth: null };
    }
    case 'frame-navigated':
      return { ...s, url: a.url, host: hostOf(a.url) ?? s.host, barsCollapsed: false };
    case 'reload-frame':
      return { ...s, frameKey: s.frameKey + 1, barsCollapsed: false, pageColor: null, pageSource: null, layoutWidth: null };
    case 'toggle-scheme':
      // The page reads its scheme as it starts, so it is loaded again in the new one.
      return {
        ...s,
        scheme: s.scheme === 'dark' ? 'light' : 'dark',
        frameKey: s.frameKey + 1,
        barsCollapsed: false,
        pageColor: null,
        pageSource: null,
        layoutWidth: null,
      };
    case 'toggle-frame':
      return { ...s, frameless: !s.frameless };
    case 'bars-collapse':
      return s.barsCollapsed ? s : { ...s, barsCollapsed: true };
    case 'bars-expand':
      return s.barsCollapsed ? { ...s, barsCollapsed: false } : s;
    case 'page-viewport':
      return s.layoutWidth === a.width ? s : { ...s, layoutWidth: a.width };
    case 'page-theme':
      return s.pageColor === a.color && s.pageSource === a.source ? s : { ...s, pageColor: a.color, pageSource: a.source };
    case 'toggle-panel':
      return { ...s, panelOpen: !s.panelOpen, popover: 'none' };
    case 'close-panel':
      return { ...s, panelOpen: false };
    case 'toggle-popover':
      return { ...s, popover: s.popover === a.popover ? 'none' : a.popover, panelOpen: false };
  }
}
