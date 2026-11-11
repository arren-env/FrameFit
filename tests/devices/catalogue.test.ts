import { describe, it, expect } from 'vitest';
import devicesJson from '../../src/devices/devices.json';
import { validateCatalogue } from '../../src/devices/validate';
import { catalogueUserAgent, userAgentFor } from '../../src/devices/userAgents';
import { FAMILIES } from '../../src/devices/families';

describe('device catalogue', () => {
  const result = validateCatalogue(devicesJson);

  it('has no validation errors', () => {
    expect(result.errors).toEqual([]);
  });

  it('every device has an https source', () => {
    expect(result.devices.length).toBeGreaterThanOrEqual(6);
    for (const d of result.devices) expect(d.source.startsWith('https://')).toBe(true);
  });

  it('keeps the original seed ids', () => {
    const ids = result.devices.map((d) => d.id);
    for (const id of ['iphone-15-pro', 'pixel-7', 'iphone-se', 'ipad-pro-13', 'laptop-hidpi', 'monitor-full-hd']) {
      expect(ids).toContain(id);
    }
  });

  it('has both Apple Studio Displays as 27-inch 5K Macs at 2560 x 1440, 2x', () => {
    for (const [id, family] of [['apple-studio-display', 'studio-display'], ['apple-studio-display-xdr', 'studio-display-xdr']]) {
      const d = result.devices.find((x) => x.id === id)!;
      expect(d, id).toBeDefined();
      expect(d.brand).toBe('Apple');
      expect(d.category).toBe('desktop');
      expect(d.platform).toBe('macos');
      expect([d.width, d.height, d.pixelRatio]).toEqual([2560, 1440, 2]);
      expect(d.frame.family).toBe(family);
      expect(d.frame.style).toBe('monitor');
      expect(d.source).toMatch(/^https:\/\/www\.apple\.com\/studio-display/);
    }
  });

  it('covers the required frame styles', () => {
    const styles = new Set(result.devices.map((d) => d.frame.style));
    for (const s of ['home-button', 'island', 'laptop', 'monitor', 'punch-hole', 'tablet']) {
      expect(styles.has(s as never)).toBe(true);
    }
  });

  it('every device userAgent equals catalogueUserAgent(device)', () => {
    for (const d of result.devices) expect(d.userAgent, d.id).toBe(catalogueUserAgent(d));
  });

  it('iPhones that run iOS 27 report Safari 27; older ones keep their last iOS', () => {
    const ua = (id: string): string => result.devices.find((d) => d.id === id)!.userAgent;
    for (const id of ['iphone-11', 'iphone-se', 'iphone-17-pro', 'iphone-duo-folded']) {
      expect(ua(id), id).toContain('Version/27.2 ');
    }
    expect(ua('iphone-xr')).toContain('Version/18.7 ');
    for (const id of ['iphone-x', 'iphone-8', 'iphone-8-plus']) expect(ua(id), id).toContain('iPhone OS 16_7 ');
    expect(userAgentFor('ios')).toContain('Version/27.2 ');
  });

  it('Generic devices have no year; every other device has one', () => {
    for (const d of result.devices) {
      if (d.brand === 'Generic') expect('year' in d, d.id).toBe(false);
      else expect(typeof d.year, d.id).toBe('number');
    }
  });

  it('unfolded foldables use the tablet frame', () => {
    for (const id of ['galaxy-z-fold-7-unfolded', 'galaxy-z-fold-2-unfolded']) {
      const d = result.devices.find((x) => x.id === id)!;
      expect(d.frame.family).toBe('galaxy-fold-open');
      expect(d.frame.style).toBe('tablet');
      expect(d.frame.statusBar).toBe(24);
    }
  });

  it('every device has a known family and a valid colour', () => {
    expect(result.devices).toHaveLength((devicesJson as unknown[]).length);
    for (const d of result.devices) {
      expect(FAMILIES, d.id).toContain(d.frame.family);
      expect(d.frame.color, d.id).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it.each([
    ['iphone-17-pro', 'iphone-pro'],
    ['iphone-17', 'iphone'],
    ['iphone-16e', 'iphone-notch'],
    ['iphone-se', 'iphone-home'],
    ['iphone-8-plus', 'iphone-home'],
    ['pixel-5', 'pixel-hole-left'],
    ['pixel-9-pro-xl', 'pixel'],
    ['galaxy-s25-ultra', 'galaxy-ultra'],
    ['galaxy-a54', 'galaxy-a'],
    ['galaxy-z-flip-7', 'galaxy-flip'],
    ['oneplus-13', 'android-hole-centre'],
    ['oneplus-9', 'android-hole-left'],
    ['xiaomi-redmi-note-8-pro', 'android-waterdrop'],
    ['huawei-mate-30-pro', 'android-notch-wide'],
    ['honor-8x', 'android-notch'],
    ['honor-9x', 'android-no-cutout'],
    ['ipad-mini-7', 'ipad-mini'],
    ['macbook-pro-14-m4', 'macbook-notch'],
    ['macbook-air-13-2020', 'macbook'],
    ['laptop-1366x768', 'laptop'],
    ['monitor-2560x1440', 'monitor'],
    ['apple-watch-series-6-44mm', 'apple-watch'],
  ])('%s uses the %s family', (id, family) => {
    expect(result.devices.find((x) => x.id === id)?.frame.family).toBe(family);
  });

  it('Android phones keep the Android screen UI, including the one with no cut-out', () => {
    for (const d of result.devices.filter((x) => x.platform === 'android' && x.category === 'phone')) {
      expect(d.frame.style, d.id).not.toBe('plain');
    }
  });
});
