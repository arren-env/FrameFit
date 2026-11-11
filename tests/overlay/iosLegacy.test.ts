import { afterEach, describe, expect, it, vi } from 'vitest';
import devicesJson from '../../src/devices/devices.json';
import { validateCatalogue } from '../../src/devices/validate';
import type { Device } from '../../src/devices/types';
import { createStage } from '../../src/overlay/stage';
import { initialState } from '../../src/overlay/state';
import { HOME_STRIP, LEGACY_BAR, LEGACY_MINI, LEGACY_TOP, pageViewport, safariMajor, screenUiFor } from '../../src/sim/geometry';
import { PREFS } from './fixtures';

// iPhones Apple left on iOS 16 or 18 get the Safari those releases ship: a solid bar at the foot
// of the screen, not iOS 26's floating one.
const { devices } = validateCatalogue(devicesJson);
const byId = (id: string): Device => devices.find((d) => d.id === id)!;
const XR = byId('iphone-xr'); // notch, iOS 18
const EIGHT = byId('iphone-8'); // home button, iOS 16

afterEach(() => document.body.replaceChildren());

const mk = () => {
  const stage = createStage(vi.fn(), vi.fn());
  document.body.append(stage.el);
  return stage;
};

describe('Safari version', () => {
  it('reads the Version token, not the frozen OS token', () => {
    expect(safariMajor(byId('iphone-17-pro').userAgent)).toBe(27);
    expect(safariMajor(XR.userAgent)).toBe(18);
    expect(safariMajor('Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) TestUA')).toBeNull();
  });
});

describe('iOS 15-18 Safari geometry', () => {
  it('is used only for iPhones on an iOS before 26', () => {
    expect(screenUiFor(XR)).toBe('ios-legacy');
    expect(screenUiFor(EIGHT)).toBe('ios-legacy');
    expect(screenUiFor(byId('iphone-x'))).toBe('ios-legacy');
    expect(screenUiFor(byId('iphone-11'))).toBe('ios');
    expect(screenUiFor(byId('iphone-se'))).toBe('ios-home');
  });

  it('takes the bar out of the page in portrait, and less of it once collapsed', () => {
    const sb = XR.frame.statusBar;
    expect(pageViewport(XR, 'portrait').height).toBe(XR.height - sb - LEGACY_BAR - HOME_STRIP);
    expect(pageViewport(XR, 'portrait', true).height).toBe(XR.height - sb - LEGACY_MINI - HOME_STRIP);
    // A home-button iPhone has no home-indicator strip.
    expect(pageViewport(EIGHT, 'portrait').height).toBe(EIGHT.height - EIGHT.frame.statusBar - LEGACY_BAR);
  });

  it('puts one row on top in landscape that goes away on scroll', () => {
    expect(pageViewport(EIGHT, 'landscape')).toEqual({ width: EIGHT.height, height: EIGHT.width - LEGACY_TOP });
    expect(pageViewport(EIGHT, 'landscape', true)).toEqual({ width: EIGHT.height, height: EIGHT.width });
  });
});

describe('iOS 15-18 Safari bar', () => {
  it('portrait: the bar sits below the page with its toolbar row, no floating bar', () => {
    const stage = mk();
    stage.update(initialState(XR, 'https://example.com', PREFS), { width: 1200, height: 900 });
    const bar = stage.el.querySelector<HTMLElement>('.legacy')!;
    expect(bar).not.toBeNull();
    expect(stage.el.querySelector('.safari')).toBeNull();
    expect(bar.previousElementSibling).toBe(stage.frame());
    expect(bar.style.height).toBe(`${LEGACY_BAR + HOME_STRIP}px`);
    expect(bar.querySelector('.host')!.textContent).toBe('example.com');
    const labels = [...bar.querySelectorAll('.lrow button')].map((b) => b.getAttribute('aria-label'));
    expect(labels).toEqual(['Back', 'Forward', 'Share', 'Bookmarks', 'Tabs']);
    expect(stage.el.querySelector('.home-ind')).not.toBeNull();
  });

  it('home-button iPhone: no home indicator', () => {
    const stage = mk();
    stage.update(initialState(EIGHT, 'https://example.com', PREFS), { width: 1200, height: 900 });
    expect(stage.el.querySelector<HTMLElement>('.legacy')!.style.height).toBe(`${LEGACY_BAR}px`);
    expect(stage.el.querySelector('.home-ind')).toBeNull();
  });

  it('collapsed: shrinks to the host and a tap on it expands', () => {
    const dispatch = vi.fn();
    const stage = createStage(dispatch, vi.fn());
    document.body.append(stage.el);
    stage.update({ ...initialState(XR, 'https://example.com', PREFS), barsCollapsed: true }, { width: 1200, height: 900 });
    const bar = stage.el.querySelector<HTMLElement>('.legacy')!;
    expect(bar.classList.contains('collapsed')).toBe(true);
    expect(bar.style.height).toBe(`${LEGACY_MINI + HOME_STRIP}px`);
    expect(bar.querySelector('.lrow')!.hasAttribute('inert')).toBe(true);
    bar.querySelector<HTMLElement>('.field')!.click();
    expect(dispatch).toHaveBeenCalledWith({ type: 'bars-expand' });
  });

  it('landscape: the bar moves above the page', () => {
    const stage = mk();
    stage.update({ ...initialState(XR, 'https://example.com', PREFS), orientation: 'landscape' }, { width: 1200, height: 900 });
    const bar = stage.el.querySelector<HTMLElement>('.legacy')!;
    expect(bar.classList.contains('land')).toBe(true);
    expect(bar.nextElementSibling).toBe(stage.frame());
    expect(bar.style.height).toBe(`${LEGACY_TOP}px`);
  });

  it('switching to an iOS 27 iPhone brings the floating bar back', () => {
    const stage = mk();
    stage.update(initialState(XR, 'https://example.com', PREFS), { width: 1200, height: 900 });
    stage.update(initialState(byId('iphone-11'), 'https://example.com', PREFS), { width: 1200, height: 900 });
    expect(stage.el.querySelector('.legacy')).toBeNull();
    expect(stage.el.querySelector('.safari')).not.toBeNull();
  });
});
