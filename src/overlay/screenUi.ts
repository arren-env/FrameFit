import type { Device } from '../devices/types';
import {
  DUO_BOTTOM, DUO_RAIL, DUO_STATUS, IPADOS_STATUS_BAR, MAC_MENU_BAR, screenUiFor, statusBarFor, uiInsets, type Orientation,
} from '../sim/geometry';
import { normalizeAddress } from '../sim/url';
import { h, svgIcon } from './dom';
import { ICON } from './icons';
import type { Action } from './state';
import {
  iosBattery, iosSignal, iosWifi, pixelBattery, pixelSignal, pixelWifi, samsungBattery, samsungSignal, samsungWifi,
} from './statusGlyphs';

// Platform screen UI drawn over or around the page iframe: status bars, browser bars, gesture
// bar and home indicator. Styled in styles.ts. Elements are created once; `layout` decides
// which of them the current device and orientation need, and the stage attaches them.

export interface ScreenUiLayout {
  top: HTMLElement[]; // in flow, above the iframe
  bottom: HTMLElement[]; // in flow, below the iframe
  overlay: HTMLElement[]; // absolutely positioned over the page
}

export interface ScreenUiHandle {
  all: HTMLElement[];
  layout(device: Device, o: Orientation, host: string, barsCollapsed?: boolean, pageUrl?: string): ScreenUiLayout;
}

// Phone and tablet status bars show h:mm on a 12-hour clock with no day period, e.g. "9:41".
export function statusClock(date: Date): string {
  const h = date.getHours() % 12 || 12;
  return `${h}:${String(date.getMinutes()).padStart(2, '0')}`;
}

const clockText = (): string => statusClock(new Date());

// Samsung phones get One UI's status bar; every other Android brand the AOSP / Pixel one.
export function androidSkin(device: Device): 'samsung' | 'pixel' {
  return device.brand.trim().toLowerCase() === 'samsung' || device.frame.family.startsWith('galaxy-') ? 'samsung' : 'pixel';
}

// Real battery state is not available to the page, so the bars show a fixed level.
const IOS_BATTERY = 1;
const ANDROID_BATTERY = 0.86;

// The macOS menu bar clock: weekday, date and time in the browser's locale, e.g. "Tue 11 Nov 9:05".
export function macMenuClock(date: Date): string {
  const day = date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }).replace(/,/g, '');
  return `${day} ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}

// Pages render in Chrome, so the menus are Chrome's. No Apple logo: it is Apple's trademark.
const MAC_MENUS = ['Chrome', 'File', 'Edit', 'View', 'History', 'Bookmarks', 'Profiles', 'Tab', 'Window', 'Help'];

function dateText(): string {
  return new Date().toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

export function createScreenUi(
  dispatch: (a: Action) => void,
  onGo: (a: 'back' | 'forward' | 'reload') => void,
): ScreenUiHandle {
  const clocks: HTMLElement[] = [];
  const clock = (): HTMLElement => {
    const el = h('span', { class: 'clock', text: clockText() });
    clocks.push(el);
    return el;
  };
  const macClock = h('span', { class: 'mac-clock', text: macMenuClock(new Date()) });
  setInterval(() => {
    const t = clockText();
    for (const c of clocks) c.textContent = t;
    macClock.textContent = macMenuClock(new Date());
  }, 15000);

  // True while the iOS Safari bar is collapsed: its buttons are then inert and a click only expands it.
  let collapsed = false;
  const hosts: HTMLElement[] = [];
  const host = (): HTMLElement => {
    const el = h('span', {
      class: 'host',
      contenteditable: 'true',
      role: 'textbox',
      'aria-label': 'Address',
      spellcheck: 'false',
    });
    el.addEventListener('focus', () => {
      el.textContent = el.dataset.url || el.dataset.host || '';
    });
    el.addEventListener('blur', () => {
      el.textContent = el.dataset.host || '';
    });
    el.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const next = normalizeAddress(el.textContent ?? '');
      if (next) dispatch({ type: 'navigate', url: next });
      else el.textContent = el.dataset.host || '';
      el.blur();
    });
    hosts.push(el);
    return el;
  };
  const back = (cls: string): HTMLButtonElement =>
    h('button', { class: cls, title: 'Back', 'aria-label': 'Back', onclick: () => { if (!collapsed) onGo('back'); } }, [
      svgIcon([...ICON.back], 22),
    ]);
  const reload = (size: number): HTMLButtonElement =>
    h('button', { class: 'reload', title: 'Reload', 'aria-label': 'Reload', onclick: () => { if (!collapsed) onGo('reload'); } }, [
      svgIcon([...ICON.reload], size),
    ]);
  const more = (cls: string, paths: readonly string[]): HTMLButtonElement =>
    h('button', { class: cls, title: 'More', 'aria-label': 'More', 'aria-disabled': 'true', disabled: true }, [svgIcon([...paths], 22)]);
  const hidden = { 'aria-hidden': 'true' };

  // Status bars (one per platform; only one is ever attached).
  // Glyphs are sized in em against these bar fonts (iOS 17px; iPad 13px text with glyphs drawn at the 15px scale; Android 14px).
  const iosStatus = h('div', { class: 'status ios', ...hidden }, [
    clock(),
    h('span', { class: 'r' }, [iosSignal(17), iosWifi(17), iosBattery(17, IOS_BATTERY)]),
  ]);
  const ipadStatus = h('div', { class: 'status ipad', ...hidden }, [
    h('span', { class: 'l' }, [clock(), h('span', { class: 'date', text: dateText() })]),
    h('span', { class: 'r' }, [iosWifi(15), h('span', { class: 'pct', text: '100%' }), iosBattery(15, IOS_BATTERY)]),
  ]);
  const pixelStatus = h('div', { class: 'status android pixel', ...hidden }, [
    clock(),
    h('span', { class: 'r' }, [pixelWifi(14), pixelSignal(14), pixelBattery(14, ANDROID_BATTERY)]),
  ]);
  const samsungStatus = h('div', { class: 'status android samsung', ...hidden }, [
    clock(),
    h('span', { class: 'r' }, [samsungWifi(14), samsungSignal(14), samsungBattery(14, ANDROID_BATTERY)]),
  ]);

  // Safari floating bar (iPhone) and home indicator. Like iOS Safari: back, the address and more;
  // no forward button (the iPad top bar keeps one).
  const safariBack = back('btn glass');
  const safariMore = more('btn glass', ICON.more);
  const safariReload = reload(15);
  const lines = svgIcon([...ICON.lines], 15);
  lines.setAttribute('class', 'lines');
  const expand = (): void => {
    if (collapsed) dispatch({ type: 'bars-expand' });
  };
  const pill = h('div', {
    class: 'url glass',
    onclick: expand,
    onkeydown: (e: KeyboardEvent) => {
      if (collapsed && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        expand();
      }
    },
  }, [lines, host(), safariReload]);
  const safari = h('div', { class: 'safari' }, [safariBack, pill, safariMore]);
  const fadeable = [safariBack, safariReload, safariMore];
  const setCollapsed = (on: boolean): void => {
    collapsed = on;
    for (const el of hosts) el.setAttribute('contenteditable', on ? 'false' : 'true');
    safari.classList.toggle('collapsed', on);
    homeInd.classList.toggle('collapsed', on);
    for (const el of fadeable) {
      el.toggleAttribute('inert', on);
      if (on) el.setAttribute('aria-hidden', 'true');
      else el.removeAttribute('aria-hidden');
    }
    if (on) {
      pill.setAttribute('role', 'button');
      pill.setAttribute('tabindex', '0');
      pill.setAttribute('aria-label', 'Show toolbar');
    } else {
      pill.removeAttribute('role');
      pill.removeAttribute('tabindex');
      pill.removeAttribute('aria-label');
    }
  };
  const homeInd = h('div', { class: 'home-ind', ...hidden });

  // iPhone Duo, folded: the side column on the camera edge, in the order Apple's guidelines and
  // photos show: the status bar under the camera, primary navigation (Back, Forward) next, then a
  // gap, and the overflow (More) at the foot. Below the page sits the strip that holds the address
  // bar. Safari fills both with the page's colour.
  const duoForward = h('button', {
    class: 'btn glass', title: 'Forward', 'aria-label': 'Forward', onclick: () => { if (!collapsed) onGo('forward'); },
  }, [svgIcon([...ICON.forward], 22)]);
  const duoRail = h('div', { class: 'duo-rail' }, [
    h('span', { class: 'duo-status', ...hidden }, [clock(), h('span', { class: 'icons' }, [iosWifi(15), iosBattery(15, IOS_BATTERY)])]),
    back('btn glass'),
    duoForward,
    h('span', { class: 'grow' }),
    more('btn glass', ICON.more),
  ]);
  const duoBase = h('div', { class: 'duo-base', ...hidden });

  // Chrome top bar and gesture bar (Android). The gesture pill doubles as Back, like the system
  // back gesture; the omnibox carries Reload. Landscape has no gesture bar, so the Chrome bar
  // gets its own Back button there.
  const chromeBack = back('ico');
  const chromeForward = h('button', {
    class: 'ico', title: 'Forward', 'aria-label': 'Forward', onclick: () => onGo('forward'),
  }, [svgIcon([...ICON.forward], 20)]);
  const chrome = h('div', { class: 'chrome' }, [
    chromeBack,
    chromeForward,
    h('button', { class: 'ico', title: 'Home', 'aria-label': 'Home', 'aria-disabled': 'true', disabled: true }, [svgIcon([...ICON.home], 20)]),
    h('div', { class: 'omni' }, [svgIcon([...ICON.globe], 15), host(), reload(15)]),
    h('div', { class: 'tabs', 'aria-hidden': 'true', text: '1' }),
    more('ico', ICON.moreV),
  ]);
  const gesture = h('div', { class: 'gesture' }, [
    h('button', { title: 'Back', 'aria-label': 'Back', onclick: () => onGo('back') }, [h('i')]),
  ]);

  // Safari top bar (iPad).
  const ipadBar = h('div', { class: 'ipad-bar' }, [
    h('button', { class: 'ico', title: 'Back', 'aria-label': 'Back', onclick: () => onGo('back') }, [svgIcon([...ICON.back], 22)]),
    h('button', { class: 'ico', title: 'Forward', 'aria-label': 'Forward', onclick: () => onGo('forward') }, [
      svgIcon([...ICON.forward], 22),
    ]),
    h('div', { class: 'url' }, [host(), reload(15)]),
  ]);

  // macOS menu bar on notched MacBooks: the app's menus left of the notch, status items right of
  // it. Each side is kept narrower than the space beside the notch (styles.ts), so nothing sits under it.
  const menubar = h('div', { class: 'menubar', ...hidden }, [
    h('span', { class: 'menus' }, MAC_MENUS.map((m, i) => h('span', { class: i === 0 ? 'app' : undefined, text: m }))),
    h('span', { class: 'r' }, [iosWifi(13), iosBattery(13, IOS_BATTERY), macClock]),
  ]);

  const sized = (el: HTMLElement, height: number, font: number): HTMLElement => {
    el.style.height = `${height}px`;
    el.style.fontSize = `${font}px`;
    return el;
  };

  return {
    all: [iosStatus, ipadStatus, pixelStatus, samsungStatus, safari, homeInd, chrome, gesture, ipadBar, menubar, duoRail, duoBase],
    layout(device, o, hostText, barsCollapsed = false, pageUrl = '') {
      for (const el of hosts) {
        el.dataset.host = hostText;
        if (pageUrl) el.dataset.url = pageUrl;
        if (!el.matches(':focus')) el.textContent = hostText;
      }
      const ui = screenUiFor(device);
      const portrait = o === 'portrait';
      const out: ScreenUiLayout = { top: [], bottom: [], overlay: [] };
      setCollapsed(barsCollapsed && (ui === 'ios' || ui === 'ios-home' || ui === 'ios-duo'));
      // Android Chrome's toolbar slides away whole; while it is away its controls are out of reach.
      const chromeAway = barsCollapsed && ui === 'android';
      chrome.classList.toggle('collapsed', chromeAway);
      chrome.toggleAttribute('inert', chromeAway);
      if (chromeAway) chrome.setAttribute('aria-hidden', 'true');
      else chrome.removeAttribute('aria-hidden');
      safari.classList.toggle('compact', !portrait && ui !== 'ios-duo');
      // The iPhone Duo moves Safari's bar; any other device gets it back where iOS puts it.
      safari.classList.remove('duo', 'duo-top');
      safari.style.left = '';
      safari.style.right = '';
      homeInd.style.marginLeft = '';
      iosStatus.classList.toggle('home', ui === 'ios-home');
      chromeBack.hidden = portrait;
      chromeForward.hidden = portrait;
      if (ui === 'ios' || ui === 'ios-home') {
        if (portrait) out.top.push(sized(iosStatus, uiInsets(device, o).top, ui === 'ios' ? 17 : 15));
        out.overlay.push(safari);
        if (ui === 'ios' && portrait) out.overlay.push(homeInd);
      } else if (ui === 'ios-duo') {
        if (device.frame.family === 'iphone-duo-folded') {
          const clear = `${DUO_RAIL + 12}px`;
          safari.classList.add('duo');
          if (portrait) safari.style.right = clear;
          else safari.style.left = clear;
          // The home indicator centres under the page, not under the whole screen.
          homeInd.style.marginLeft = `${-70 + (portrait ? -DUO_RAIL / 2 : DUO_RAIL / 2)}px`;
          duoRail.classList.toggle('left', !portrait);
          out.bottom.push(sized(duoBase, DUO_BOTTOM, 15));
          out.overlay.push(duoRail, safari, homeInd);
        } else {
          safari.classList.add('duo-top');
          out.top.push(sized(iosStatus, DUO_STATUS, 17));
          out.overlay.push(safari, homeInd);
        }
      } else if (ui === 'ipados') {
        out.top.push(sized(ipadStatus, IPADOS_STATUS_BAR, 13), ipadBar);
      } else if (ui === 'android') {
        const status = androidSkin(device) === 'samsung' ? samsungStatus : pixelStatus;
        if (portrait) out.top.push(sized(status, statusBarFor(device), 14));
        out.top.push(chrome);
        if (portrait) out.bottom.push(gesture);
      } else if (device.frame.family === 'macbook-notch') {
        menubar.style.height = `${MAC_MENU_BAR}px`;
        out.top.push(menubar);
      }
      return out;
    },
  };
}
