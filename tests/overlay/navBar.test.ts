import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Device } from '../../src/devices/types';
import { createNavBar, needsNavBar } from '../../src/overlay/navBar';
import { initialState, type Action } from '../../src/overlay/state';
import { DESKTOP, PHONE, PREFS } from './fixtures';

// Devices that draw no browser of their own (desktops, watches, plain custom sizes) get an
// address bar with Back, Forward and Reload above the device, outside its screen.
const WATCH: Device = { ...PHONE, id: 'w', category: 'watch', platform: 'watchos', width: 205, height: 251, frame: { family: 'apple-watch', style: 'watch', radius: 40, bezel: 10, statusBar: 0 } };

afterEach(() => document.body.replaceChildren());

const mk = () => {
  const dispatch = vi.fn<(a: Action) => void>();
  const onGo = vi.fn();
  const bar = createNavBar(dispatch, onGo);
  document.body.append(bar.el);
  return { bar, dispatch, onGo };
};

describe('needsNavBar', () => {
  it('is true for desktops and watches, false where the device draws a browser', () => {
    expect(needsNavBar(DESKTOP)).toBe(true);
    expect(needsNavBar(WATCH)).toBe(true);
    expect(needsNavBar(PHONE)).toBe(false);
  });
});

describe('nav bar', () => {
  it('shows for a desktop with the host, and hides for a phone', () => {
    const { bar } = mk();
    bar.update(initialState(DESKTOP, 'https://example.com/a', PREFS));
    expect(bar.el.hidden).toBe(false);
    expect(bar.el.querySelector('.host')!.textContent).toBe('example.com');
    bar.update(initialState(PHONE, 'https://example.com/a', PREFS));
    expect(bar.el.hidden).toBe(true);
  });

  it('Back, Forward and Reload drive the framed page', () => {
    const { bar, onGo } = mk();
    bar.update(initialState(DESKTOP, 'https://example.com/a', PREFS));
    for (const label of ['Back', 'Forward', 'Reload']) bar.el.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click();
    expect(onGo.mock.calls.map((c) => c[0])).toEqual(['back', 'forward', 'reload']);
  });

  it('shows the full address while editing and navigates on Enter, local servers over http', () => {
    const { bar, dispatch } = mk();
    bar.update(initialState(DESKTOP, 'https://example.com/a', PREFS));
    const host = bar.el.querySelector<HTMLElement>('.host')!;
    host.focus();
    expect(host.textContent).toBe('https://example.com/a');
    host.textContent = 'localhost:3000';
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'navigate', url: 'http://localhost:3000' });
  });
});
