import type { Platform } from '../devices/types';
import type { Scheme } from './scheme';

export interface FrameConfig {
  ffUA: string;
  ffPlatform: Platform;
  ffTouch: boolean;
  ffScheme: Scheme; // the light or dark appearance chosen in the toolbar
  ffScreen?: [number, number]; // the device's screen, CSS px, portrait (desktops: as sold)
  ffPage?: string; // what the page itself last assigned to window.name (see name.ts)
}

// Longer page values are cut: window.name is a string the page owns, not a store for megabytes.
export const MAX_PAGE_NAME = 65536;

export const BRIDGE_MARKER = '__framefit_bridge__';

const PLATFORMS: readonly Platform[] = ['ios', 'ipados', 'android', 'macos', 'windows', 'wearos', 'watchos'];

export function encodeFrameConfig(c: FrameConfig): string {
  return JSON.stringify({
    ffUA: c.ffUA, ffPlatform: c.ffPlatform, ffTouch: c.ffTouch, ffScheme: c.ffScheme, ffScreen: c.ffScreen,
    ffPage: c.ffPage === undefined || c.ffPage === '' ? undefined : c.ffPage.slice(0, MAX_PAGE_NAME),
  });
}

export function firstConfig(names: readonly unknown[]): FrameConfig | null {
  for (const name of names) {
    const cfg = parseFrameConfig(name);
    if (cfg) return cfg;
  }
  return null;
}

export function parseFrameConfig(name: unknown): FrameConfig | null {
  if (typeof name !== 'string' || name === '') return null;
  let v: unknown;
  try {
    v = JSON.parse(name);
  } catch {
    return null;
  }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.ffUA !== 'string' || o.ffUA.length < 1 || o.ffUA.length > 512) return null;
  if (typeof o.ffPlatform !== 'string' || !PLATFORMS.includes(o.ffPlatform as Platform)) return null;
  if (typeof o.ffTouch !== 'boolean') return null;
  if (o.ffScheme !== 'light' && o.ffScheme !== 'dark') return null;
  const cfg: FrameConfig = { ffUA: o.ffUA, ffPlatform: o.ffPlatform as Platform, ffTouch: o.ffTouch, ffScheme: o.ffScheme };
  const side = (n: unknown): boolean => Number.isInteger(n) && (n as number) > 0 && (n as number) <= 10000;
  if (Array.isArray(o.ffScreen) && o.ffScreen.length === 2 && o.ffScreen.every(side)) {
    cfg.ffScreen = [o.ffScreen[0] as number, o.ffScreen[1] as number];
  }
  if (typeof o.ffPage === 'string' && o.ffPage !== '') cfg.ffPage = o.ffPage.slice(0, MAX_PAGE_NAME);
  return cfg;
}

export const INHERIT_KIND = 'inherit';
export const ASK_KIND = 'ask';
// Isolated world -> MAIN world of the same frame: touch emulation is now on (touch.ts).
export const TOUCH_ON_KIND = 'touch-on';

export function encodeInherit(touch: boolean): Record<string, unknown> {
  return { [BRIDGE_MARKER]: INHERIT_KIND, touch };
}

export function parseInherit(data: unknown): { touch: boolean } | null {
  if (!data || typeof data !== 'object') return null;
  const o = data as Record<string, unknown>;
  if (o[BRIDGE_MARKER] !== INHERIT_KIND || typeof o.touch !== 'boolean') return null;
  return { touch: o.touch };
}

export function isAsk(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  return (data as Record<string, unknown>)[BRIDGE_MARKER] === ASK_KIND;
}

export function navigatorPlatformFor(p: Platform): string {
  switch (p) {
    case 'ios':
    case 'watchos':
      return 'iPhone';
    case 'ipados':
      return 'iPad';
    case 'android':
    case 'wearos':
      return 'Linux armv81';
    case 'macos':
      return 'MacIntel';
    case 'windows':
      return 'Win32';
  }
}
