import { describe, expect, it } from 'vitest';
import { FAMILIES, defaultColor, styleForFamily } from '../../src/devices/families';
import type { FrameFamily } from '../../src/devices/types';

describe('frame families', () => {
  it('lists every family once', () => {
    expect(new Set(FAMILIES).size).toBe(FAMILIES.length);
    for (const f of ['iphone-pro', 'iphone', 'iphone-notch', 'iphone-home', 'pixel', 'pixel-hole-left',
      'galaxy-ultra', 'galaxy-s', 'galaxy-a', 'galaxy-flip', 'galaxy-fold-open', 'android-hole-left',
      'android-hole-centre', 'android-waterdrop', 'android-notch', 'android-notch-wide', 'android-no-cutout',
      'ipad-pro', 'ipad', 'ipad-mini', 'macbook-notch', 'macbook', 'laptop', 'monitor', 'studio-display', 'studio-display-xdr', 'apple-watch', 'plain'] as const) {
      expect(FAMILIES).toContain(f);
    }
  });

  it.each<[FrameFamily, string]>([
    ['iphone-pro', 'island'],
    ['iphone', 'island'],
    ['iphone-notch', 'notch'],
    ['iphone-home', 'home-button'],
    ['pixel', 'punch-hole'],
    ['pixel-hole-left', 'punch-hole'],
    ['galaxy-ultra', 'punch-hole'],
    ['galaxy-flip', 'punch-hole'],
    ['galaxy-fold-open', 'tablet'],
    ['android-waterdrop', 'notch'],
    ['android-notch-wide', 'notch'],
    ['android-no-cutout', 'no-cutout'],
    ['ipad-pro', 'tablet'],
    ['ipad-mini', 'tablet'],
    ['macbook-notch', 'laptop'],
    ['laptop', 'laptop'],
    ['monitor', 'monitor'],
    ['studio-display', 'monitor'],
    ['studio-display-xdr', 'monitor'],
    ['apple-watch', 'watch'],
    ['plain', 'plain'],
  ])('%s derives style %s', (family, style) => {
    expect(styleForFamily(family)).toBe(style);
  });

  it('has a valid default colour for every family', () => {
    for (const f of FAMILIES) expect(defaultColor(f)).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
