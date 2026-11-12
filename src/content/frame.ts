// Isolated-world content script for all frames. Does nothing unless this is a simulated frame.
import { bufferAsks } from './asks';
import type { ToFrame, ToWorker } from '../shared/messages';
import { ASK_KIND, BRIDGE_MARKER, encodeInherit, isAsk, parseFrameConfig, parseInherit, TOUCH_ON_KIND } from './frameConfig';
import { frameRole, parseAmISim, touchWanted, type FrameRole } from './gate';
import { mediaOverride } from './media';
import { needsSwap, swapScheme } from './scheme';
import { pickThemeColor } from './themeColor';
import type { Rgba } from '../overlay/pageTheme';
import { INITIAL_SCROLL, isAtBottom, nextScrollState, rebaseScroll, scrollStateAt } from './scrollDir';
import { watchTitle } from './title';
import { layoutWidthFor, viewportContent } from './viewport';
import { attachTouch } from './touch';

(() => {
  let role: FrameRole;
  try {
    role = frameRole({ isTop: window === window.top, parentIsTop: window.parent === window.top, name: window.name });
  } catch {
    return;
  }
  // Top documents and direct children of top without a device config send nothing at all.
  if (role === 'off') return;
  const isSimFrame = role === 'sim';
  const name = window.name;

  const send = (msg: ToWorker): Promise<unknown> => {
    try {
      return Promise.resolve(chrome.runtime.sendMessage(msg)).catch(() => undefined);
    } catch {
      return Promise.resolve(undefined);
    }
  };

  const hideScrollbars = (): void => {
    const style = document.createElement('style');
    style.textContent = '::-webkit-scrollbar{display:none!important}html{scrollbar-width:none!important}';
    (document.head || document.documentElement).appendChild(style);
  };

  const armTouch = (wanted: boolean): void => {
    try {
      if (wanted && window.matchMedia('(hover: hover)').matches) {
        attachTouch(window);
        // The page's world blocks the mouse's own pointer events from here on (main-world.ts).
        window.postMessage({ [BRIDGE_MARKER]: TOUCH_ON_KIND }, '*');
      }
    } catch {
      /* ignore */
    }
  };

  // A nested frame asks its parent instead of waking the service worker on every embed.
  // The simulated frame answers only after the worker has confirmed this tab.
  if (!isSimFrame) {
    let touch: boolean | null = null;
    const waiting = new Set<Window>();
    const tell = (source: Window): void => {
      if (touch === null) return;
      try {
        source.postMessage(encodeInherit(touch), '*');
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('message', (e) => {
      if (e.source === window.parent) {
        const inherited = parseInherit(e.data);
        if (!inherited || touch !== null) return;
        touch = inherited.touch;
        armTouch(touch);
        hideScrollbars();
        for (const source of waiting) tell(source);
        waiting.clear();
        return;
      }
      if (!isAsk(e.data) || !e.source || e.source === window) return;
      const source = e.source as Window;
      if (touch === null) waiting.add(source);
      else tell(source);
    });
    try {
      window.parent.postMessage({ [BRIDGE_MARKER]: ASK_KIND }, '*');
    } catch {
      /* ignore */
    }
    return;
  }

  const replyP = send({ type: 'frame/am-i-sim' }).then(parseAmISim);

  const scrollTop = (): number => document.scrollingElement?.scrollTop ?? window.scrollY;
  let scroll = INITIAL_SCROLL;

  // Page colour for the overlay's status bar, as a phone browser would pick it. Any CSS colour
  // (named, hsl, oklch...) is resolved to sRGB by painting one canvas pixel, off the page's DOM.
  let paint: CanvasRenderingContext2D | null | undefined;
  const toRgba = (css: string): Rgba | null => {
    if (paint === undefined) {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 1;
        paint = c.getContext('2d', { willReadFrequently: true });
      } catch {
        paint = null;
      }
    }
    const ctx = paint;
    if (!ctx || !css) return null;
    // An invalid colour leaves fillStyle unchanged, so it reads back as either sentinel.
    ctx.fillStyle = '#000';
    ctx.fillStyle = css;
    const first = ctx.fillStyle;
    ctx.fillStyle = '#fff';
    ctx.fillStyle = css;
    if (ctx.fillStyle !== first) return null;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const cfg = parseFrameConfig(name);
  // Match meta media the way the page's own scripts see it.
  // This world's matchMedia is not wrapped, so it answers for the computer: swap here as the page's
  // world does, so a theme-color meta follows the chosen light or dark scheme.
  const swap = cfg ? needsSwap(cfg.ffScheme, window.matchMedia('(prefers-color-scheme: dark)').matches) : false;
  const mediaMatches = (q: string): boolean =>
    mediaOverride(q, cfg?.ffTouch === true) ?? window.matchMedia(swap ? swapScheme(q) : q).matches;
  const bgOf = (el: Element | null): string => (el ? getComputedStyle(el).backgroundColor : '');
  const themeNow = (): ReturnType<typeof pickThemeColor> => {
    const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color" i]')].map((m) => ({
      content: m.content,
      media: m.media,
    }));
    return pickThemeColor(metas, mediaMatches, [bgOf(document.body), bgOf(document.documentElement)], toRgba);
  };
  let lastTheme: string | null = null;
  const reportTheme = (): void => {
    void replyP.then((r) => {
      if (!r.sim) return;
      let t: ReturnType<typeof pickThemeColor>;
      try {
        t = themeNow();
      } catch {
        return;
      }
      const key = `${t.source} ${t.color}`;
      if (key === lastTheme) return;
      lastTheme = key;
      void send({ type: 'frame/theme', color: t.color, source: t.source });
    });
  };
  // The width a phone would lay this page out at (viewport.ts). Only for touch devices, and only
  // once the head is parsed: a viewport meta seen missing earlier may just not be parsed yet.
  let parsed = false;
  let lastLayout: number | null | undefined;
  const reportViewport = (): void => {
    if (!parsed || cfg?.ffTouch !== true) return;
    void replyP.then((r) => {
      if (!r.sim) return;
      const width = layoutWidthFor(viewportContent(document));
      if (width === lastLayout) return;
      lastLayout = width;
      void send({ type: 'frame/viewport', width });
    });
  };
  let themeQueued = false;
  const queueTheme = (): void => {
    if (themeQueued) return;
    themeQueued = true;
    setTimeout(() => {
      themeQueued = false;
      reportTheme();
      reportViewport();
    }, 50);
  };
  const isThemeMeta = (n: Node): boolean => n.nodeName === 'META';
  try {
    new MutationObserver((records) => {
      if (!parsed && document.body) {
        parsed = true;
        reportViewport();
      }
      for (const m of records) {
        const t = m.target;
        const hit =
          m.type === 'attributes'
            ? isThemeMeta(t) || t === document.body || t === document.documentElement
            : [...m.addedNodes, ...m.removedNodes].some(isThemeMeta);
        if (hit) {
          queueTheme();
          return;
        }
      }
    }).observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['content', 'media', 'name', 'class', 'style'],
    });
  } catch {
    /* no document element yet */
  }
  document.addEventListener('DOMContentLoaded', () => {
    parsed = true;
    reportTheme();
    reportViewport();
  }, { once: true });
  window.addEventListener('load', reportTheme, { once: true });

  // Reports raised before the answer arrives are queued behind replyP.
  const report = (): void => {
    reportTheme();
    // The overlay expands its bar on navigation, so restart the scroll tracking from here.
    scroll = scrollStateAt(scrollTop());
    void replyP.then((r) => {
      if (!r.sim) return;
      void send({ type: 'frame/navigated', url: location.href, title: document.title, top: true });
    });
  };

  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || typeof e.data !== 'object') return;
    const kind = (e.data as Record<string, unknown>)[BRIDGE_MARKER];
    if (kind === 'ready' || kind === 'nav') report();
  });
  // A title set after the route change (single-page apps) updates the tab's title too.
  void replyP.then((r) => {
    if (!r.sim) return;
    watchTitle(document, (title) => void send({ type: 'frame/navigated', url: location.href, title, top: true }));
  });
  // Capturing: scroll does not bubble from elements, and the document scroller must be caught.
  window.addEventListener('scroll', () => {
    const el = document.scrollingElement;
    const y = scrollTop();
    const r = nextScrollState(scroll, y, el ? isAtBottom(y, window.innerHeight, el.scrollHeight) : false);
    scroll = r.state;
    const emit = r.emit;
    if (!emit) return;
    void replyP.then((a) => {
      if (a.sim) void send({ type: 'frame/scrolled', dir: emit.dir, atTop: emit.atTop });
    });
  }, { passive: true, capture: true });
  // The overlay resizes this frame when Android's toolbar slides away or back; a scrollTop the
  // browser clamps as a result is not a user scroll.
  window.addEventListener('resize', () => {
    scroll = rebaseScroll(scroll, scrollTop());
  });
  window.addEventListener('pageshow', report);
  window.addEventListener('popstate', report);
  window.addEventListener('hashchange', report);

  const asks = bufferAsks(window, isAsk);

  void replyP.then((r) => {
    if (!r.sim) {
      asks.drop();
      return;
    }

    asks.answer((source) => {
      try {
        source.postMessage(encodeInherit(r.touch), '*');
      } catch {
        /* ignore */
      }
    });

    armTouch(touchWanted(role, name, r));
    hideScrollbars();

    try {
      chrome.runtime.onMessage.addListener((msg: ToFrame) => {
        if (!msg || msg.type !== 'sim/go') return;
        if (msg.action === 'back') history.back();
        else if (msg.action === 'forward') history.forward();
        else if (msg.action === 'reload') location.reload();
      });
    } catch {
      /* extension context invalidated */
    }
  });
})();
