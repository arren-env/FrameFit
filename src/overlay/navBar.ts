import type { Device } from '../devices/types';
import { screenUiFor } from '../sim/geometry';
import { normalizeAddress } from '../sim/url';
import { h, svgIcon } from './dom';
import { ICON } from './icons';
import type { Action, SimState } from './state';

// An address bar with Back, Forward and Reload, drawn above the device and outside its screen, for
// devices that draw no browser of their own: desktops, watches and plain custom sizes. Drawing it
// inside the screen would take height from the viewport people pick those sizes for.

export const NAV_SPACE = 56; // the bar plus its margin, taken from the stage's height while shown

export function needsNavBar(device: Device): boolean {
  return screenUiFor(device) === 'none';
}

export function createNavBar(
  dispatch: (a: Action) => void,
  onGo: (a: 'back' | 'forward' | 'reload') => void,
): { el: HTMLElement; update(s: SimState): void } {
  const go = (label: string, action: 'back' | 'forward' | 'reload', paths: readonly string[]): HTMLButtonElement =>
    h('button', { type: 'button', class: 'ico', title: label, 'aria-label': label, onclick: () => onGo(action) }, [svgIcon([...paths], 18)]);

  // Shows the host; the full address while it is being edited, as browsers do.
  const host = h('span', { class: 'host', contenteditable: 'true', role: 'textbox', 'aria-label': 'Address', spellcheck: 'false' });
  host.addEventListener('focus', () => {
    host.textContent = host.dataset.url || host.dataset.host || '';
  });
  host.addEventListener('blur', () => {
    host.textContent = host.dataset.host || '';
  });
  host.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      host.blur();
      return;
    }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const next = normalizeAddress(host.textContent ?? '');
    if (next) dispatch({ type: 'navigate', url: next });
    host.blur();
  });

  const el = h('div', { class: 'navbar', hidden: true }, [
    go('Back', 'back', ICON.back),
    go('Forward', 'forward', ICON.forward),
    go('Reload', 'reload', ICON.reload),
    h('div', { class: 'field' }, [host]),
  ]);

  return {
    el,
    update(s) {
      el.hidden = !needsNavBar(s.device);
      host.dataset.host = s.host;
      host.dataset.url = s.url;
      if (!host.matches(':focus')) host.textContent = s.host;
    },
  };
}
