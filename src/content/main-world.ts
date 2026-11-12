// MAIN-world content script. Acts only inside a simulated frame (device config in window.name,
// or, for a same-origin child, in an ancestor frame's name).
// Must not reference chrome.*: it runs in the page's own world.
import { BRIDGE_MARKER, firstConfig, navigatorPlatformFor, parseFrameConfig, TOUCH_ON_KIND } from './frameConfig';
import { keepLinksInFrame } from './links';
import { installMediaOverride } from './media';
import { installSchemeSwap, needsSwap } from './scheme';
import { installScreen } from './screen';
import { blockMousePointers, signalTouch } from './touch';
import { appVersionFor, installUaData, uaDataFor } from './uaData';
import { installNameGuard, realNameOf } from './name';

function ancestorNames(start: Window): unknown[] {
  const names: unknown[] = [];
  let current = start;
  for (let depth = 0; depth < 8; depth++) {
    try {
      names.push(realNameOf(current));
    } catch {
      break;
    }
    if (current === current.parent) break;
    try {
      void realNameOf(current.parent);
      current = current.parent;
    } catch {
      break;
    }
  }
  return names;
}

(() => {
  try {
    if (window === window.top) return;
    const cfg = firstConfig(ancestorNames(window));
    if (!cfg) return;
    const ownsConfig = parseFrameConfig(window.name) !== null;
    // First, before any page script can assign window.name and lose the config for the next page.
    if (ownsConfig) installNameGuard(window);

    const define = (prop: string, get: () => unknown): void => {
      try {
        Object.defineProperty(Navigator.prototype, prop, { get, configurable: true });
      } catch {
        /* leave this property alone */
      }
    };
    const mobileApple = cfg.ffPlatform === 'ios' || cfg.ffPlatform === 'ipados' || cfg.ffPlatform === 'watchos';
    const vendor = mobileApple || cfg.ffPlatform === 'macos' ? 'Apple Computer, Inc.' : 'Google Inc.';
    const platform = navigatorPlatformFor(cfg.ffPlatform);
    const realTouchPoints = Object.getOwnPropertyDescriptor(Navigator.prototype, 'maxTouchPoints')?.get;
    const uaData = uaDataFor(cfg.ffPlatform, cfg.ffTouch ? 'phone' : 'desktop');
    const appVersion = appVersionFor(cfg.ffUA);

    define('userAgent', () => cfg.ffUA);
    define('platform', () => platform);
    define('vendor', () => vendor);
    define('appVersion', () => appVersion);
    installUaData(Navigator.prototype, uaData);
    define('maxTouchPoints', function (this: Navigator) {
      return cfg.ffTouch ? 5 : realTouchPoints ? realTouchPoints.call(this) : 0;
    });

    if (cfg.ffScreen) installScreen(window, cfg.ffPlatform, cfg.ffScreen);
    if (cfg.ffTouch) {
      signalTouch(window);
      // Only with a real mouse: the same check frame.ts makes before it emulates touch.
      if (window.matchMedia('(hover: hover)').matches) {
        let armed = false;
        window.addEventListener('message', (e) => {
          if (e.source === window && (e.data as Record<string, unknown> | null)?.[BRIDGE_MARKER] === TOUCH_ON_KIND) armed = true;
        });
        blockMousePointers(window, () => armed);
      }
    }
    // Read the computer's scheme before matchMedia is wrapped. If it changes while the frame is
    // open, reload, so the page is swapped (or not) from the start again.
    const computer = window.matchMedia('(prefers-color-scheme: dark)');
    const swap = needsSwap(cfg.ffScheme, computer.matches);
    installMediaOverride(window, cfg.ffTouch, swap);
    if (swap) installSchemeSwap(document);
    computer.addEventListener('change', () => location.reload());

    if (!ownsConfig) return;
    keepLinksInFrame(document);

    const post = (kind: string): void => {
      try {
        window.postMessage({ [BRIDGE_MARKER]: kind }, '*');
      } catch {
        /* ignore */
      }
    };

    for (const name of ['pushState', 'replaceState'] as const) {
      try {
        const orig = history[name];
        history[name] = function (this: History, ...args: Parameters<History['pushState']>) {
          const result = orig.apply(this, args);
          post('nav');
          return result;
        };
      } catch {
        /* ignore */
      }
    }

    document.addEventListener('DOMContentLoaded', () => post('ready'));
    window.addEventListener('load', () => post('ready'));
  } catch {
    /* never break the page */
  }
})();
