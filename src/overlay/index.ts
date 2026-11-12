// Overlay script, injected into the top frame of a simulated tab by the service worker.
// It may run more than once per document, so everything sits behind a guard.
import type { Device } from '../devices/types';
import type { CaptureReply, ToOverlay } from '../shared/messages';
import { validateCatalogue } from '../devices/validate';
import devicesJson from '../devices/devices.json';
import { chromeLocalStore, createSettings } from '../storage/settings';
import type { Size } from '../sim/geometry';
import { h, sheet } from './dom';
import { createCloser, recheckOnRestore, safeSend, stopThenTakeOver } from './runtime';
import { overlayKeyHandler } from './keys';
import { outsideClick } from './outside';
import { createNavBar, NAV_SPACE, needsNavBar } from './navBar';
import { initialState, reduce, type Action, type SimState } from './state';
import { createStage } from './stage';
import { CSS, STAGE_BG } from './styles';
import { createToolbar, type ShotChoice } from './toolbar';
import { downloadBlob, nextFrames, renderShot } from './screenshot';
import { createShooter } from './shooter';
import { openCustomDialog } from './customDialog';
import { createPanel } from './panel';
import { watchFrameFocus } from './frameFocus';

declare global {
  interface Window {
    __framefitOverlay?: boolean;
  }
}

const TOOLBAR_SPACE = 80; // right-edge toolbar plus margin, px

async function main(): Promise<void> {
  if (window.__framefitOverlay) return;
  window.__framefitOverlay = true;
  if (window !== window.top) return;

  const hello = await safeSend<{ device?: Device }>({ type: 'sim/hello' });
  if (!hello?.device) {
    window.__framefitOverlay = false;
    return;
  }
  // The tab is simulated: stop the original page's remaining loads now, not after the prefs read.
  try {
    window.stop();
  } catch {
    /* nothing to stop */
  }

  const settings = createSettings(chromeLocalStore);
  const prefs = await settings.getPrefs().catch(() => null);
  if (!prefs) {
    window.__framefitOverlay = false;
    return;
  }

  let state: SimState = initialState(hello.device, location.href, prefs, window.matchMedia('(prefers-color-scheme: dark)').matches);

  const apply = (a: Action): void => {
    const prev = state;
    state = reduce(state, a);
    render();
    if (state.zoom !== prev.zoom || state.orientation !== prev.orientation) {
      void settings.setPrefs({ zoom: state.zoom, orientation: state.orientation }).catch(() => undefined);
    }
    if (state.scheme !== prev.scheme) void settings.setPrefs({ scheme: state.scheme }).catch(() => undefined);
    if (state.frameless !== prev.frameless) void settings.setPrefs({ frameless: state.frameless }).catch(() => undefined);
  };

  const dispatch = (a: Action): void => {
    if (a.type !== 'set-device') {
      apply(a);
      return;
    }
    // The rules must match the new device before the new frame loads, so wait for the worker.
    void safeSend<{ ok?: boolean; error?: string }>({ type: 'sim/apply-device', device: a.device }).then((r) => {
      if (r?.ok) apply(a);
      else toast(r?.error || 'Could not switch device.');
    });
  };

  const close = createCloser(location);
  const onClose = (): void => {
    void close(state.url);
  };

  // A page answered by its service worker skipped the tab's header rules (see background/swBypass.ts).
  const swControlled = (): boolean => {
    try {
      return Boolean(navigator.serviceWorker?.controller);
    } catch {
      return false;
    }
  };
  const requestBypass = (): void => {
    void safeSend<{ ok?: boolean; asked?: boolean }>({ type: 'sim/request-bypass' }).then((r) => {
      if (r?.asked) toast('Allow it in the FrameFit tab that just opened.', 6000);
      else if (!r?.ok) toast('Could not turn it on in this tab.');
    });
  };
  const stage = createStage(dispatch, (action) => void safeSend({ type: 'sim/go', action }), onClose, {
    request: requestBypass,
    controlled: swControlled,
  });
  const navBar = createNavBar(dispatch, (action) => void safeSend({ type: 'sim/go', action }));
  const toolbar = createToolbar(
    dispatch,
    onClose,
    (choice, hiRes) => shoot(choice, hiRes),
    () => void safeSend({ type: 'sim/open-tab', url: state.url }),
  );

  const catalogue = validateCatalogue(devicesJson).devices;
  const panel = createPanel({
    settings,
    catalogue,
    dispatch,
    openCustom: (existing) => openCustomDialog(root, existing, settings),
    notify: (text) => toast(text),
  });

  function render(): void {
    // Devices with no browser of their own get the address bar on top; the device fits below it.
    const nav = needsNavBar(state.device) ? NAV_SPACE : 0;
    stage.el.style.paddingTop = nav ? `${nav}px` : '';
    const available: Size = { width: window.innerWidth - TOOLBAR_SPACE, height: window.innerHeight - nav };
    navBar.update(state);
    stage.update(state, available);
    toolbar.update(state);
    panel.update(state).catch(() => toast('Could not load your devices.'));
  }

  const host = h('div', { id: 'framefit-host' });
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';
  // Closed: page code cannot reach the overlay through host.shadowRoot. Only this closure holds root.
  const root = host.attachShadow({ mode: 'closed' });
  root.adoptedStyleSheets = [sheet(CSS)];
  const toastEl = h('div', { class: 'toast', role: 'status' });
  let toastTimer = 0;
  const toast = (text: string, ms = 3200): void => {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), ms);
  };
  const swNotice = h('div', { class: 'sw-notice', role: 'status', hidden: true }, [
    h('p', { text: 'This site’s service worker is answering its requests, so the page may load as desktop or not at all.' }),
    h('button', { type: 'button', class: 'go', onclick: () => { swNotice.hidden = true; requestBypass(); } }, [document.createTextNode('Fix')]),
    h('button', { type: 'button', class: 'x', 'aria-label': 'Dismiss', onclick: () => { swNotice.hidden = true; } }, [document.createTextNode('✕')]),
  ]);
  swNotice.hidden = !swControlled();
  root.append(stage.el, navBar.el, toolbar.el, panel.el, toastEl, swNotice);

  // Screenshots: the page never sees the image, and the download anchor stays in the closed root.
  const shooter = createShooter({
    stage,
    hide: [navBar.el, toolbar.el, panel.el, toastEl],
    rerender: render,
    current: () => ({ deviceId: state.device.id, host: state.host }),
    toast,
    capture: () => safeSend<CaptureReply>({ type: 'sim/capture' }),
    viewport: () => ({ width: window.innerWidth, height: window.innerHeight }),
    frames: () => nextFrames(2),
    render: renderShot,
    download: (blob, name) => downloadBlob(blob, name, root),
    clipboard: () =>
      typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write
        ? null
        : (png) => navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]),
  });

  function shoot(choice: ShotChoice, hiRes: boolean): void {
    if (state.popover === 'shot') dispatch({ type: 'toggle-popover', popover: 'shot' });
    void shooter(choice, hiRes);
  }

  window.addEventListener('resize', render);
  // Clicking outside the panel or a popover closes it (outside.ts says what counts as inside).
  // Listen on the shadow root: a closed root hides its nodes from composedPath() seen at window level.
  root.addEventListener('pointerdown', (e) => {
    for (const a of outsideClick(state, e.composedPath(), { panel: panel.el, toolbar: toolbar.el })) dispatch(a);
  });
  // Clicking into the framed page closes the panel and any popover.
  watchFrameFocus(window, host, root, () => {
    if (state.panelOpen) dispatch({ type: 'close-panel' });
    if (state.popover !== 'none') dispatch({ type: 'toggle-popover', popover: state.popover });
  });
  window.addEventListener(
    'keydown',
    overlayKeyHandler({
      escape: () => {
        if (state.panelOpen) dispatch({ type: 'close-panel' });
        else if (state.popover !== 'none') dispatch({ type: 'toggle-popover', popover: state.popover });
      },
      rotate: () => dispatch({ type: 'rotate' }),
      close: onClose,
    }),
  );
  // Back/forward cache: if this document comes back after the view was closed, show the normal page.
  window.addEventListener('pageshow', (e) => void recheckOnRestore(e, () => location.reload()));

  try {
    chrome.runtime.onMessage.addListener((msg: ToOverlay) => {
      if (msg?.type === 'sim/notice') {
        if (typeof msg.text === 'string') toast(msg.text, 9000);
        return;
      }
      if (msg?.type === 'sim/command') {
        if (msg.command === 'rotate') dispatch({ type: 'rotate' });
        else if (msg.command === 'exit') onClose();
        return;
      }
      if (msg?.type === 'frame/scrolled') {
        dispatch({ type: msg.dir === 'down' && !msg.atTop ? 'bars-collapse' : 'bars-expand' });
        return;
      }
      if (msg?.type === 'frame/viewport') {
        dispatch({ type: 'page-viewport', width: typeof msg.width === 'number' ? msg.width : null });
        return;
      }
      if (msg?.type === 'frame/theme') {
        if (typeof msg.color === 'string' && (msg.source === 'meta' || msg.source === 'background')) {
          dispatch({ type: 'page-theme', color: msg.color, source: msg.source });
        }
        return;
      }
      if (msg?.type !== 'frame/navigated' || !msg.top) return;
      stage.pageArrived();
      dispatch({ type: 'frame-navigated', url: msg.url });
      if (msg.title) document.title = msg.title;
    });
  } catch {
    /* context gone; Close falls back to a reload */
  }

  const takeOver = (): void => {
    const title = document.title;
    // Keep the site's tab icon: without its <link rel="icon"> Chrome falls back to /favicon.ico or none.
    const icons = [...document.querySelectorAll('link[rel~="icon" i]')].map((l) => l.cloneNode(false));
    const head = document.createElement('head');
    head.append(...icons);
    document.documentElement.replaceChildren(head, document.createElement('body'));
    document.title = title;
    document.documentElement.style.setProperty('visibility', 'visible', 'important');
    document.documentElement.style.setProperty('overflow', 'hidden', 'important');
    document.documentElement.style.setProperty('background', STAGE_BG, 'important');
    document.body.style.setProperty('margin', '0', 'important');
    document.body.appendChild(host);
    render();
  };

  stopThenTakeOver(window, document, takeOver);
}

void main();
