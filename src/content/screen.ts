import type { Platform } from '../devices/types';

// window.screen for a simulated frame: the device's screen, not the computer's monitor. Mobile
// detection often reads screen.width, so it must agree with the User-Agent.
// Pure: imported by the MAIN-world script, so it must not reference chrome.*.

// Apple's mobile Safari reports the portrait size however the device is held; Chrome on Android
// swaps the two when turned. A desktop reports its size as sold.
const PORTRAIT_ONLY: ReadonlySet<Platform> = new Set(['ios', 'ipados', 'watchos']);

export function screenFor(platform: Platform, size: [number, number], landscape: boolean): { width: number; height: number } {
  const [w, h] = size;
  return landscape && !PORTRAIT_ONLY.has(platform) ? { width: h, height: w } : { width: w, height: h };
}

// The page's own shape tells landscape from portrait: rotating the device resizes the frame
// without reloading it. avail* match the full size (no taskbar or dock to subtract on a phone).
export function installScreen(win: Window, platform: Platform, size: [number, number]): void {
  const proto = (win as unknown as { Screen?: { prototype: object } }).Screen?.prototype;
  if (!proto) return;
  const now = (): { width: number; height: number } => screenFor(platform, size, win.innerWidth > win.innerHeight);
  const props: [string, () => number][] = [
    ['width', () => now().width],
    ['height', () => now().height],
    ['availWidth', () => now().width],
    ['availHeight', () => now().height],
  ];
  for (const [prop, get] of props) {
    try {
      Object.defineProperty(proto, prop, { get, configurable: true });
    } catch {
      /* leave this property alone */
    }
  }
}
