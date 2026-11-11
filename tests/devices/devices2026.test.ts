import { describe, expect, it } from 'vitest';
import devicesJson from '../../src/devices/devices.json';
import { ESTIMATES } from '../../src/devices/estimates';
import { validateCatalogue } from '../../src/devices/validate';

// Devices released in 2026. Sizes are CSS px (iOS points): iPhone values from Apple's specs and
// iosref.com; Samsung values are Samsung's panel resolution divided by 2.625 (no measured values
// are published; see the device sources note in each entry).
const { devices } = validateCatalogue(devicesJson);
const byId = (id: string) => devices.find((d) => d.id === id);

describe('2026 devices', () => {
  it.each([
    ['iphone-18-pro', 'iPhone 18 Pro', 402, 874, 3, 'iphone-pro', 'ios'],
    ['iphone-18-pro-max', 'iPhone 18 Pro Max', 440, 956, 3, 'iphone-pro', 'ios'],
    ['iphone-duo-folded', 'iPhone Duo (folded)', 466, 678, 3, 'iphone-duo-folded', 'ios'],
    ['iphone-duo-unfolded', 'iPhone Duo (unfolded)', 951, 669, 3, 'iphone-duo-open', 'ios'],
    ['galaxy-z-fold-8-folded', 'Galaxy Z Fold8 (folded)', 475, 751, 2.625, 'galaxy-fold-cover', 'android'],
    ['galaxy-z-fold-8-unfolded', 'Galaxy Z Fold8 (unfolded)', 933, 704, 2.625, 'galaxy-fold-open', 'android'],
    ['galaxy-z-fold-8-ultra-folded', 'Galaxy Z Fold8 Ultra (folded)', 411, 960, 2.625, 'galaxy-fold-cover', 'android'],
    ['galaxy-z-fold-8-ultra-unfolded', 'Galaxy Z Fold8 Ultra (unfolded)', 859, 954, 2.625, 'galaxy-fold-open', 'android'],
    ['galaxy-z-flip-8', 'Galaxy Z Flip8', 411, 960, 2.625, 'galaxy-flip', 'android'],
    ['galaxy-z-flip-8-cover', 'Galaxy Z Flip8 (cover)', 361, 399, 2.625, 'galaxy-flip-cover', 'android'],
  ] as const)('%s: %s, %i x %i at %f', (id, name, width, height, dpr, family, platform) => {
    const d = byId(id);
    expect(d, id).toBeDefined();
    expect(d!.name).toBe(name);
    expect([d!.width, d!.height, d!.pixelRatio]).toEqual([width, height, dpr]);
    expect(d!.frame.family).toBe(family);
    expect(d!.platform).toBe(platform);
    expect(d!.category).toBe('phone');
    expect(d!.year).toBe(2026);
    expect(d!.brand).toBe(platform === 'ios' ? 'Apple' : 'Samsung');
  });

  it('cites the maker for every 2026 device', () => {
    for (const d of devices.filter((x) => x.year === 2026 && x.category === 'phone')) {
      expect(d.source, d.id).toMatch(/^https:\/\/(www\.apple\.com|mnd-assets\.mynewsdesk\.com|news\.samsung\.com|www\.samsung\.com)\//);
    }
  });

  it('notes the estimated values of every 2026 phone, and every note names a real device', () => {
    for (const d of devices.filter((x) => x.year === 2026 && x.category === 'phone')) expect(ESTIMATES[d.id], d.id).toBeTruthy();
    for (const id of Object.keys(ESTIMATES)) expect(byId(id), id).toBeDefined();
  });

  it('does not list unreleased iPhone 18 models', () => {
    for (const id of ['iphone-18', 'iphone-18e', 'iphone-air-2']) expect(byId(id), id).toBeUndefined();
  });
});
