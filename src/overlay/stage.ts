import { encodeFrameConfig } from '../content/frameConfig';
import { clampZoom, fitScale, isTouchDevice, pageViewport, screenUiFor, uiInsets, type Orientation, type Size } from '../sim/geometry';
import type { ScreenUi } from '../devices/types';
import type { ThemeSource } from '../shared/messages';
import { applyBody } from './deviceFrame';
import type { BodyDrawing } from './bodies';
import { h } from './dom';
import { frameLooksFailed } from './frameLoad';
import { omniTint, themeFor } from './pageTheme';
import { createScreenUi } from './screenUi';
import { BODY_SHADOW } from './styles';
import type { Action, SimState } from './state';

export const IFRAME_SANDBOX =
  'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads allow-presentation allow-pointer-lock';

// How long an unreadable frame has, after its load event, for its content script to report in
// before it counts as Chrome's error page (see watchLoad).
export const LOAD_GRACE_MS = 3000;

const ALLOW_FEATURES = ['geolocation', 'camera', 'microphone', 'clipboard-write', 'fullscreen'];

// Pins powerful features to one origin. A later navigation inside the frame does not inherit them.
// A phone lays a page out at the width its viewport meta asks for (980px without one) and scales
// it to the screen; Chrome ignores the meta inside an iframe, so the frame is laid out at that
// width and scaled here. The flow size stays the screen's (negative margins), so the browser bars
// around it do not move. `scale` rather than `transform`: the bar slide animates transform.
export function layOut(frame: HTMLIFrameElement, vp: Size, layoutWidth: number | null): void {
  const width = layoutWidth ?? vp.width;
  const k = vp.width / width;
  const height = Math.round(vp.height / k);
  frame.style.width = `${width}px`;
  frame.style.height = `${height}px`;
  if (width === vp.width) {
    for (const p of ['scale', 'transform-origin', 'margin-right', 'margin-bottom']) frame.style.removeProperty(p);
    return;
  }
  frame.style.setProperty('scale', String(k));
  frame.style.setProperty('transform-origin', '0 0');
  frame.style.setProperty('margin-right', `${vp.width - width}px`);
  frame.style.setProperty('margin-bottom', `${vp.height - height}px`);
}

export function iframeAllow(pageUrl: string, topOrigin: string): string | null {
  try {
    const origin = new URL(pageUrl).origin;
    if (origin !== topOrigin) return null;
    return ALLOW_FEATURES.map((feature) => `${feature} ${origin}`).join('; ');
  } catch {
    return null;
  }
}

// Tints the platform UI through custom properties the stylesheet reads. Content goes white on
// dark colours, black on light ones.
//   --page-*: the page itself: home indicator, gesture bar, side safe areas.
//   --bar-*:  the status bar (and on Android the Chrome toolbar). Safari tints it from the meta or
//             the background; Android Chrome only from a theme-color meta, else its white toolbar.
export function applyPageTheme(
  screen: HTMLElement,
  color: string | null,
  source: ThemeSource | null = color === null ? null : 'meta',
  ui: ScreenUi = 'ios',
): void {
  const page = themeFor(color);
  const android = ui === 'android';
  const bar = android && source !== 'meta' ? themeFor(null) : page;
  const ink = (fg: 'light' | 'dark'): string => (fg === 'light' ? '#fff' : android ? '#1f1f1f' : '#000');
  screen.style.setProperty('--page-bg', page.bg);
  screen.style.setProperty('--page-fg', page.fg === 'light' ? '#fff' : '#000');
  screen.dataset.pageFg = page.fg;
  screen.style.setProperty('--bar-bg', bar.bg);
  screen.style.setProperty('--bar-fg', ink(bar.fg));
  screen.style.setProperty('--omni-bg', omniTint(bar));
  screen.style.setProperty('--bar-line', bar.bg === themeFor(null).bg ? '#e3e3e3' : 'transparent');
  screen.dataset.barFg = bar.fg;
}

// What a screenshot reads from the stage.
export interface ShotParts {
  device: HTMLElement;
  screen: HTMLElement;
  svgs: SVGSVGElement[]; // body, then cut-outs
  view: Size; // the drawing's unscaled size
  radius: number | number[]; // screen corner radius, or four clockwise from top-left; unscaled
}

export interface StageHandle {
  el: HTMLElement;
  update(s: SimState, available: Size): void;
  frame(): HTMLIFrameElement;
  forceScale(scale: number | null): void; // overrides the zoom until cleared (screenshots)
  scale(): number;
  bodySize(): Size;
  shotParts(): ShotParts;
  pageArrived(): void; // the framed page's content script reported in (frame/navigated)
}

export function createStage(
  dispatch: (a: Action) => void,
  onGo: (a: 'back' | 'forward' | 'reload') => void,
  onOpenNormally: () => void = () => undefined,
  bypass: { request: () => void; controlled: () => boolean } | null = null,
): StageHandle {
  const ui = createScreenUi(dispatch, onGo);

  let iframe = h('iframe', { sandbox: IFRAME_SANDBOX, title: 'Simulated page' });
  // Offered only when a service worker answers this page: the likeliest reason it did not load.
  const bypassBtn = h('button', { type: 'button', class: 'primary', hidden: true, onclick: () => bypass?.request() }, [
    document.createTextNode('Load without the service worker'),
  ]);
  const fail = h('div', { class: 'frame-fail', hidden: true }, [
    h('p', { text: 'This page did not load inside the device.' }),
    bypassBtn,
    h('button', { type: 'button', onclick: () => onOpenNormally() }, [document.createTextNode('Open normally')]),
  ]);
  const showFail = (show: boolean): void => {
    fail.hidden = !show;
    if (show) bypassBtn.hidden = !(bypass?.controlled() ?? false);
  };
  const screen = h('div', { class: 'screen' });
  const device = h('div', { class: 'device' }, [screen]);
  const fit = h('div', { class: 'fit' }, [device]);
  const el = h('div', { class: 'stage' }, [fit]);
  screen.append(iframe, fail);

  let lastKey: number | null = null;
  let lastNav: number | null = null;
  let lastOrientation: Orientation | null = null;
  let uiKey = '';
  let forced: number | null = null;
  let lastBars: boolean | null = null; // Android toolbar state last drawn; null off Android
  let lastScale = 1;
  let lastBody: BodyDrawing | null = null;
  let frameless = false;
  let lastView: Size = { width: 0, height: 0 };

  const pulse = (el: HTMLElement, cls: string): void => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };
  device.addEventListener('animationend', (e) => {
    if (e.animationName === 'ff-turn') device.classList.remove('turning');
  });
  screen.addEventListener('animationend', (e) => {
    if (e.animationName === 'ff-on') screen.classList.remove('booting');
    if (e.animationName === 'ff-bar-hide' || e.animationName === 'ff-bar-show') screen.classList.remove('bars-hide', 'bars-show');
  });

  // Android: the toolbar slides away or back. Layout jumps to the new state at once (one resize
  // for the page, as on a device); the slide is drawn with a transform animation.
  function slideBars(s: SimState): void {
    if (screenUiFor(s.device) !== 'android') {
      lastBars = null;
      screen.classList.remove('bars-hide', 'bars-show');
      return;
    }
    if (lastBars !== null && lastBars !== s.barsCollapsed) {
      screen.classList.remove('bars-hide', 'bars-show');
      screen.classList.add(s.barsCollapsed ? 'bars-hide' : 'bars-show');
    }
    lastBars = s.barsCollapsed;
  }

  // A readable location is a same-origin page or, recognisably, an error page. An unreadable one
  // is either a healthy cross-origin page or Chrome's error page, which is opaque too: wait for
  // the page's content script to report in (every real http(s) page does, after its load), and
  // show the banner only if it never does. A late report hides it again.
  let arrived = true;
  let loadWait = 0;
  function watchLoad(frame: HTMLIFrameElement): void {
    fail.hidden = true;
    frame.addEventListener('load', () => {
      window.clearTimeout(loadWait);
      let href = '';
      try {
        href = frame.contentWindow?.location.href ?? '';
      } catch {
        fail.hidden = true;
        arrived = false;
        loadWait = window.setTimeout(() => {
          if (!arrived) showFail(true);
        }, LOAD_GRACE_MS);
        return;
      }
      showFail(frameLooksFailed(href));
    });
  }
  watchLoad(iframe);

  // Attach only the platform UI this device needs. Elements move only when the set changes, so
  // the iframe is never reloaded and a focused control keeps focus across updates.
  function placeUi(s: SimState): void {
    // Frameless shows the page alone: no status bar, browser bars or home indicator.
    const l = frameless
      ? { top: [], bottom: [], overlay: [] }
      : ui.layout(s.device, s.orientation, s.host, s.barsCollapsed, s.url);
    const key = [l.top, l.bottom, l.overlay].map((g) => g.map((e) => ui.all.indexOf(e)).join(',')).join('|');
    if (key === uiKey) return;
    uiKey = key;
    for (const el of ui.all) el.remove();
    iframe.before(...l.top);
    iframe.after(...l.bottom);
    screen.append(...l.overlay);
  }

  // Delegate powerful features only to this origin, not to another origin the page links to.
  // A change to allow takes effect at the frame's next navigation.
  function pinFeatures(f: HTMLIFrameElement, url: string): void {
    const allow = iframeAllow(url, location.origin);
    if (allow) f.setAttribute('allow', allow);
    else f.removeAttribute('allow');
  }

  function newFrame(s: SimState): HTMLIFrameElement {
    const f = h('iframe', { sandbox: IFRAME_SANDBOX, title: 'Simulated page' });
    pinFeatures(f, s.url);
    // The page reads this at document start, so it must be in place before the iframe is attached.
    f.name = encodeFrameConfig({
      ffUA: s.device.userAgent,
      ffScreen: [s.device.width, s.device.height],
      ffPlatform: s.device.platform,
      ffTouch: isTouchDevice(s.device),
      ffScheme: s.scheme,
    });
    f.setAttribute('src', s.url);
    return f;
  }

  return {
    el,
    frame: () => iframe,
    forceScale(scale) {
      forced = scale;
    },
    scale: () => lastScale,
    pageArrived() {
      arrived = true;
      window.clearTimeout(loadWait);
      fail.hidden = true;
    },
    bodySize: () => (frameless ? lastView : lastBody ? { width: lastBody.width, height: lastBody.height } : { width: 0, height: 0 }),
    shotParts() {
      if (frameless) return { device, screen, svgs: [], view: lastView, radius: 0 };
      const b = lastBody;
      return {
        device,
        screen,
        svgs: b ? [b.svg, b.overlay] : [],
        view: b ? { width: b.width, height: b.height } : { width: 0, height: 0 },
        radius: b ? (b.screen.radii ?? b.screen.radius) : 0,
      };
    },
    update(s, available) {
      const vp = pageViewport(s.device, s.orientation, s.barsCollapsed);
      // The device element is sized to the drawn body (buttons, base, stand and bands included);
      // frameless, to the page's viewport alone, with the body hidden and the screen at its origin.
      frameless = s.frameless;
      device.classList.toggle('frameless', frameless);
      let total: Size;
      if (frameless) {
        total = vp;
        device.style.width = `${vp.width}px`;
        device.style.height = `${vp.height}px`;
        Object.assign(screen.style, { left: '0px', top: '0px', width: `${vp.width}px`, height: `${vp.height}px`, borderRadius: '0px' });
      } else {
        const body = applyBody(device, screen, s.device, s.orientation);
        total = { width: body.width, height: body.height };
        lastBody = body;
      }
      // Fit with the shadow's reach on every side, so Fit mode never clips it.
      const reach = BODY_SHADOW.y + BODY_SHADOW.blur;
      const fitBox = { width: total.width + 2 * reach, height: total.height + 2 * reach };
      const scale = forced ?? (s.zoom === 'fit' ? fitScale(fitBox, available) : clampZoom(s.zoom));
      lastScale = scale;
      lastView = total;
      fit.style.width = `${total.width * scale}px`;
      fit.style.height = `${total.height * scale}px`;
      device.style.transform = `scale(${scale})`;
      device.dataset.scale = String(scale);

      if (lastOrientation !== null && lastOrientation !== s.orientation) pulse(device, 'turning');
      lastOrientation = s.orientation;
      if (lastKey !== s.frameKey) {
        const next = newFrame(s);
        watchLoad(next);
        iframe.replaceWith(next);
        iframe = next;
        lastKey = s.frameKey;
        lastNav = s.navKey;
        lastBars = null; // a new page starts with its bars as they are, without a slide
        pulse(screen, 'booting');
      } else if (lastNav !== s.navKey) {
        // Address bar: navigate the existing frame, so its back/forward history is kept. Its name
        // (the device config) stays with the element.
        pinFeatures(iframe, s.url);
        fail.hidden = true;
        iframe.setAttribute('src', s.url);
        lastNav = s.navKey;
      }
      // Side safe areas (iPhone landscape): the screen's padding keeps the bars and the page
      // clear of the cut-out; absolutely placed UI (Safari's floating bar) is centred as before.
      const ins = frameless ? { left: 0, right: 0 } : uiInsets(s.device, s.orientation);
      screen.style.paddingLeft = `${ins.left}px`;
      screen.style.paddingRight = `${ins.right}px`;
      layOut(iframe, vp, isTouchDevice(s.device) ? s.layoutWidth : null);
      applyPageTheme(screen, s.pageColor, s.pageSource, screenUiFor(s.device));
      screen.dataset.scheme = s.scheme; // system UI that follows light or dark (the macOS menu bar)
      placeUi(s);
      slideBars(s);
    },
  };
}
