import { describe, it, expect } from 'vitest';
import type { Device } from '../../src/devices/types';
import {
  canRotate,
  clampZoom,
  isTouchDevice,
  fitScale,
  MAC_MENU_BAR,
  pageViewport,
  statusBarFor,
  screenSize,
  screenUiFor,
  uiInsets,
} from '../../src/sim/geometry';

function make(over: Omit<Partial<Device>, "frame"> & { frame?: Partial<Device["frame"]> } = {}): Device {
  const { frame, ...rest } = over;
  return {
    id: 'test',
    name: 'Test',
    brand: 'Test',
    category: 'phone',
    platform: 'ios',
    width: 393,
    height: 852,
    pixelRatio: 3,
    userAgent: 'ua',
    frame: { family: 'iphone-pro', style: 'island', radius: 55, bezel: 11, statusBar: 54, ...frame },
    year: 2023,
    source: 'https://example.com',
    ...rest,
  };
}

describe('geometry', () => {
  const phone = make();
  const home = make({ width: 375, height: 667, frame: { style: 'home-button', statusBar: 20 } });
  const desktop = make({ category: 'desktop', width: 1440, height: 900, frame: { style: 'monitor', statusBar: 0 } });

  const ipad = make({ category: 'tablet', platform: 'ipados', width: 820, height: 1180, frame: { style: 'tablet', statusBar: 24 } });
  const android = make({ platform: 'android', width: 412, height: 891, frame: { style: 'punch-hole', statusBar: 36 } });
  const androidTablet = make({ category: 'tablet', platform: 'android', width: 800, height: 1280, frame: { style: 'tablet', statusBar: 24 } });
  const watch = make({ category: 'watch', platform: 'wearos', width: 200, height: 200, frame: { style: 'watch', statusBar: 0 } });
  const plainCustom = make({ platform: 'android', custom: true, frame: { style: 'plain', statusBar: 0 } });

  it('screenUiFor maps each branch', () => {
    expect(screenUiFor(phone)).toBe('ios');
    expect(screenUiFor(make({ frame: { style: 'notch' } }))).toBe('ios');
    expect(screenUiFor(home)).toBe('ios-home');
    expect(screenUiFor(ipad)).toBe('ipados');
    expect(screenUiFor(android)).toBe('android');
    expect(screenUiFor(androidTablet)).toBe('android');
    expect(screenUiFor(make({ platform: 'wearos' }))).toBe('android');
    expect(screenUiFor(desktop)).toBe('none');
    expect(screenUiFor(watch)).toBe('none');
    expect(screenUiFor(plainCustom)).toBe('android');
  });

  const notchPhone = make({ width: 390, height: 844, frame: { family: 'iphone-notch', style: 'notch', statusBar: 44 } });
  const macNotch = make({ category: 'desktop', platform: 'macos', width: 1512, height: 982, frame: { family: 'macbook-notch', style: 'laptop', statusBar: 0 } });
  const mac = make({ category: 'desktop', platform: 'macos', width: 1280, height: 800, frame: { family: 'macbook', style: 'laptop', statusBar: 0 } });
  const z = { top: 0, bottom: 0, left: 0, right: 0 };

  it('uiInsets follows the table', () => {
    expect(uiInsets(phone, 'portrait')).toEqual({ ...z, top: 54 });
    expect(uiInsets(home, 'portrait')).toEqual({ ...z, top: 20 });
    expect(uiInsets(home, 'landscape')).toEqual(z);
    expect(uiInsets(ipad, 'portrait')).toEqual({ ...z, top: 74 });
    expect(uiInsets(ipad, 'landscape')).toEqual({ ...z, top: 74 });
    expect(uiInsets(android, 'portrait')).toEqual({ ...z, top: 92, bottom: 24 });
    expect(uiInsets(android, 'landscape')).toEqual({ ...z, top: 56 });
    expect(uiInsets(desktop, 'portrait')).toEqual(z);
    expect(uiInsets(desktop, 'landscape')).toEqual(z);
    expect(uiInsets(watch, 'portrait')).toEqual(z);
    expect(uiInsets(plainCustom, 'landscape')).toEqual({ ...z, top: 56 });
  });

  it('keeps iPhone landscape content clear of the island or notch on both sides', () => {
    expect(uiInsets(phone, 'landscape')).toEqual({ ...z, left: 54, right: 54 });
    expect(uiInsets(notchPhone, 'landscape')).toEqual({ ...z, left: 44, right: 44 });
    expect(uiInsets(home, 'landscape')).toEqual(z);
  });

  it('starts a notched MacBook page below the menu bar', () => {
    expect(uiInsets(macNotch, 'portrait')).toEqual({ ...z, top: MAC_MENU_BAR });
    expect(uiInsets(macNotch, 'landscape')).toEqual({ ...z, top: MAC_MENU_BAR });
    expect(uiInsets(mac, 'portrait')).toEqual(z);
    expect(MAC_MENU_BAR).toBeGreaterThanOrEqual(30);
  });

  it('screenSize swaps in landscape', () => {
    expect(screenSize(phone, 'portrait')).toEqual({ width: 393, height: 852 });
    expect(screenSize(phone, 'landscape')).toEqual({ width: 852, height: 393 });
  });

  it('Android: a collapsed Chrome toolbar gives its 56px back to the page; the status bar stays', () => {
    expect(uiInsets(android, 'portrait', true)).toEqual({ ...z, top: 36, bottom: 24 });
    expect(uiInsets(android, 'portrait', false)).toEqual({ ...z, top: 92, bottom: 24 });
    expect(uiInsets(android, 'landscape', true)).toEqual(z);
    expect(uiInsets(androidTablet, 'portrait', true)).toEqual({ ...z, top: 24, bottom: 24 });
    expect(pageViewport(android, 'portrait', true)).toEqual({ width: 412, height: pageViewport(android, 'portrait').height + 56 });
    expect(pageViewport(android, 'landscape', true)).toEqual({ width: 891, height: 412 });
  });

  it('collapsed changes nothing for iOS, iPad, desktop or watch', () => {
    for (const d of [phone, home, notchPhone, ipad, desktop, macNotch, watch]) {
      for (const o of ['portrait', 'landscape'] as const) {
        expect(uiInsets(d, o, true)).toEqual(uiInsets(d, o));
        expect(pageViewport(d, o, true)).toEqual(pageViewport(d, o));
      }
    }
  });

  it('pageViewport is the screen minus the insets', () => {
    expect(pageViewport(phone, 'portrait')).toEqual({ width: 393, height: 798 });
    expect(pageViewport(phone, 'landscape')).toEqual({ width: 852 - 108, height: 393 });
    expect(pageViewport(notchPhone, 'landscape')).toEqual({ width: 844 - 88, height: 390 });
    expect(pageViewport(macNotch, 'portrait')).toEqual({ width: 1512, height: 982 - MAC_MENU_BAR });
    expect(pageViewport(home, 'portrait')).toEqual({ width: 375, height: 647 });
    expect(pageViewport(home, 'landscape')).toEqual({ width: 667, height: 375 });
    expect(pageViewport(ipad, 'portrait')).toEqual({ width: 820, height: 1106 });
    expect(pageViewport(ipad, 'landscape')).toEqual({ width: 1180, height: 746 });
    expect(pageViewport(android, 'portrait')).toEqual({ width: 412, height: 775 });
    expect(pageViewport(android, 'landscape')).toEqual({ width: 891, height: 356 });
    expect(pageViewport(desktop, 'portrait')).toEqual({ width: 1440, height: 900 });
  });

  it('statusBarFor uses the device value, or a platform default when it is 0', () => {
    expect(statusBarFor(phone)).toBe(54);
    expect(statusBarFor(make({ frame: { family: 'plain', style: 'plain', statusBar: 0 } }))).toBe(47);
    expect(statusBarFor(make({ platform: 'android', frame: { family: 'plain', style: 'plain', statusBar: 0 } }))).toBe(32);
    expect(statusBarFor(make({ platform: 'android', frame: { family: 'plain', style: 'plain', statusBar: 40 } }))).toBe(40);
  });

  it('custom plain devices get their platform UI', () => {
    const customIos = make({ custom: true, frame: { family: 'plain', style: 'plain', statusBar: 0 } });
    const customIpad = make({ custom: true, category: 'tablet', platform: 'ipados', frame: { family: 'plain', style: 'plain', statusBar: 0 } });
    const customDesk = make({ custom: true, category: 'desktop', platform: 'windows', frame: { family: 'plain', style: 'plain', statusBar: 0 } });
    expect(screenUiFor(customIos)).toBe('ios');
    expect(screenUiFor(customIpad)).toBe('ipados');
    expect(screenUiFor(customDesk)).toBe('none');
    expect(uiInsets(customIos, 'portrait')).toEqual({ ...z, top: 47 });
    // No cut-out is drawn on a plain body, so landscape needs no side safe areas.
    expect(uiInsets(customIos, 'landscape')).toEqual(z);
    expect(uiInsets(plainCustom, 'portrait')).toEqual({ ...z, top: 32 + 56, bottom: 24 });
  });

  it('watches cannot rotate: only phones and tablets turn', () => {
    expect(canRotate(watch)).toBe(false);
    expect(canRotate(ipad)).toBe(true);
    expect(screenSize(watch, 'landscape')).toEqual(screenSize(watch, 'portrait'));
  });

  it('desktop cannot rotate', () => {
    expect(canRotate(desktop)).toBe(false);
    expect(canRotate(phone)).toBe(true);
    expect(screenSize(desktop, 'landscape')).toEqual(screenSize(desktop, 'portrait'));
  });


  describe('fitScale', () => {
    it('fits the limiting axis with per-side padding', () => {
      expect(fitScale({ width: 800, height: 1600 }, { width: 1000, height: 800 }, 20)).toBe(0.475);
    });
    it('never exceeds 1', () => {
      expect(fitScale({ width: 100, height: 100 }, { width: 5000, height: 5000 })).toBe(1);
    });
    it('floors at 0.25 for empty or negative space', () => {
      expect(fitScale({ width: 800, height: 800 }, { width: 0, height: 0 })).toBe(0.25);
      expect(fitScale({ width: 800, height: 800 }, { width: -5, height: -5 })).toBe(0.25);
    });
    it('returns 0.25 for NaN inputs', () => {
      expect(fitScale({ width: NaN, height: 800 }, { width: 1000, height: 1000 })).toBe(0.25);
      expect(fitScale({ width: 800, height: 800 }, { width: NaN, height: 1000 })).toBe(0.25);
      expect(fitScale({ width: 800, height: 800 }, { width: 1000, height: 1000 }, NaN)).toBe(0.25);
      expect(fitScale({ width: 0, height: 0 }, { width: 1000, height: 1000 })).toBe(0.25);
    });
  });

  describe('clampZoom', () => {
    it('handles non-numbers and non-finite', () => {
      expect(clampZoom(NaN)).toBe(1);
      expect(clampZoom('x')).toBe(1);
      expect(clampZoom(undefined)).toBe(1);
      expect(clampZoom(Infinity)).toBe(1);
    });
    it('clamps to 0.25–2', () => {
      expect(clampZoom(0)).toBe(0.25);
      expect(clampZoom(9)).toBe(2);
      expect(clampZoom(1.5)).toBe(1.5);
    });
  });
});

describe('isTouchDevice', () => {
  it('is true for phones, tablets and watches, false for desktops', () => {
    const base = { id: 'x', name: 'x', brand: 'B', platform: 'ios', width: 1, height: 1, pixelRatio: 1, userAgent: 'UA', year: 2024 } as unknown as Device;
    expect(isTouchDevice({ ...base, category: 'phone' })).toBe(true);
    expect(isTouchDevice({ ...base, category: 'tablet' })).toBe(true);
    expect(isTouchDevice({ ...base, category: 'watch' })).toBe(true);
    expect(isTouchDevice({ ...base, category: 'desktop' })).toBe(false);
  });
});
