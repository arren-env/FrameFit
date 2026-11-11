import type { Device, ScreenUi } from '../devices/types';

export type Orientation = 'portrait' | 'landscape';
export interface Size {
  width: number;
  height: number;
}

const MIN_SCALE = 0.25;

// The one touch rule: the frame config (stage) and the worker's am-i-sim reply both use it.
const TOUCH_CATEGORIES: ReadonlySet<Device['category']> = new Set(['phone', 'tablet', 'watch']);
export function isTouchDevice(device: Device): boolean {
  return TOUCH_CATEGORIES.has(device.category);
}

// Phones and tablets turn. Desktops do not, and a watch is worn one way up: turned, its bands
// would stick out sideways.
export function canRotate(device: Device): boolean {
  return device.category === 'phone' || device.category === 'tablet';
}

export function screenSize(device: Device, o: Orientation): Size {
  if (o === 'landscape' && canRotate(device)) return { width: device.height, height: device.width };
  return { width: device.width, height: device.height };
}

// Status bar height; a custom device that leaves it at 0 gets the platform default.
const DEFAULT_STATUS_BAR: Partial<Record<Device['platform'], number>> = { ios: 47, android: 32, wearos: 32 };
export function statusBarFor(device: Device): number {
  return device.frame.statusBar || (DEFAULT_STATUS_BAR[device.platform] ?? 0);
}

const ANDROID_CHROME_BAR = 56;
const ANDROID_GESTURE_BAR = 24;
export const IPADOS_STATUS_BAR = 24;
export const IPADOS_TOP_BAR = 50;
// The macOS menu bar on notched MacBooks: the page starts below it, clear of the notch.
export const MAC_MENU_BAR = 32;
// iPhone Duo, from WebKit's Safari 27.1 viewport table: folded, Safari's controls and the status
// bar sit in a column along the camera edge (466 - 382) and the address bar below the page
// (678 - 618); unfolded, the status bar is on top (951 - 902, 669 - 620).
export const DUO_RAIL = 84;
export const DUO_BOTTOM = 60;
export const DUO_STATUS = 49;
// Safari on iOS 15-18 (iPhones left on an older iOS): a solid bar at the foot of the screen, the
// address field over a row of Back, Forward, Share, Bookmarks and Tabs, above the home-indicator
// strip. Scrolling down shrinks it to the host name alone; in landscape it is one row along the top
// and goes away on scroll. Estimates (no published table): 55 + 44 for the bar, 34 for the strip,
// so a notch iPhone's page is 133px shorter than the screen less the status bar.
export const LEGACY_BAR = 99;
export const LEGACY_MINI = 26;
export const LEGACY_TOP = 50;
export const HOME_STRIP = 34;

// Safari's release, from the Version token of a User-Agent; null when there is none.
export function safariMajor(userAgent: string): number | null {
  const m = /Version\/(\d+)/.exec(userAgent);
  return m ? Number(m[1]) : null;
}
// The first iOS with Safari's floating bottom bar.
const FLOATING_SAFARI = 26;

export function screenUiFor(device: Device): ScreenUi {
  const { category, platform, frame } = device;
  if (category === 'desktop' || category === 'watch') return 'none';
  if (platform === 'ipados') return 'ipados';
  if (platform === 'android' || platform === 'wearos') return 'android';
  if (platform === 'ios' && frame.family.startsWith('iphone-duo')) return 'ios-duo';
  if (platform === 'ios') {
    const safari = safariMajor(device.userAgent);
    if (safari !== null && safari < FLOATING_SAFARI) return 'ios-legacy';
    return frame.style === 'home-button' ? 'ios-home' : 'ios';
  }
  return 'none';
}

export interface Insets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

// Pixels the page loses to platform UI and safe areas. Safari's iOS bar floats over the page,
// so it costs nothing. In landscape an island or notch iPhone keeps the page clear of the
// cut-out on both sides, like Safari's default safe-area insets. `collapsed`: Android Chrome's
// toolbar has slid away after a scroll down, so the page gets its height back; the status bar stays.
// Safari on iOS 15-18 is the exception among iPhones: its bar is solid and the page ends above it.
export function uiInsets(device: Device, o: Orientation, collapsed = false): Insets {
  const portrait = o === 'portrait';
  const none: Insets = { top: 0, bottom: 0, left: 0, right: 0 };
  switch (screenUiFor(device)) {
    case 'ios': {
      const sb = statusBarFor(device);
      if (portrait) return { ...none, top: sb };
      const cut = device.frame.style === 'island' || device.frame.style === 'notch';
      return cut ? { ...none, left: sb, right: sb } : none;
    }
    case 'ios-home':
      return portrait ? { ...none, top: statusBarFor(device) } : none;
    case 'ios-legacy': {
      const sb = statusBarFor(device);
      const homeButton = device.frame.style === 'home-button';
      if (portrait) {
        const strip = homeButton ? 0 : HOME_STRIP;
        return { ...none, top: sb, bottom: (collapsed ? LEGACY_MINI : LEGACY_BAR) + strip };
      }
      const side = homeButton ? 0 : sb;
      return { top: collapsed ? 0 : LEGACY_TOP, bottom: 0, left: side, right: side };
    }
    case 'ios-duo':
      // Folded, the column follows the camera: the right edge in portrait, the left once turned.
      if (device.frame.family === 'iphone-duo-folded') {
        return portrait ? { ...none, right: DUO_RAIL, bottom: DUO_BOTTOM } : { ...none, left: DUO_RAIL, bottom: DUO_BOTTOM };
      }
      return { ...none, top: DUO_STATUS };
    case 'ipados':
      return { ...none, top: IPADOS_STATUS_BAR + IPADOS_TOP_BAR };
    case 'android': {
      const bar = collapsed ? 0 : ANDROID_CHROME_BAR;
      return portrait
        ? { ...none, top: statusBarFor(device) + bar, bottom: ANDROID_GESTURE_BAR }
        : { ...none, top: bar };
    }
    default:
      return device.frame.family === 'macbook-notch' ? { ...none, top: MAC_MENU_BAR } : none;
  }
}

export function pageViewport(device: Device, o: Orientation, collapsed = false): Size {
  const s = screenSize(device, o);
  const i = uiInsets(device, o, collapsed);
  return { width: s.width - i.left - i.right, height: s.height - i.top - i.bottom };
}

export function fitScale(outer: Size, available: Size, padding = 20): number {
  const usableW = available.width - 2 * padding;
  const usableH = available.height - 2 * padding;
  const scale = Math.min(usableW / outer.width, usableH / outer.height);
  if (!Number.isFinite(scale)) return MIN_SCALE;
  return Math.min(1, Math.max(MIN_SCALE, scale));
}

export function clampZoom(z: unknown): number {
  if (typeof z !== 'number' || !Number.isFinite(z)) return 1;
  return Math.min(2, Math.max(0.25, z));
}
