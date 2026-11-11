import { describe, expect, it } from 'vitest';
import { pickThemeColor, rgbaCss } from '../../src/content/themeColor';
import { parseColor } from '../../src/overlay/pageTheme';

// Stands in for the browser's colour resolver: hex and rgb() only, plus a couple of names.
const NAMES: Record<string, string> = { navy: '#000080', white: '#fff' };
const toRgba = (css: string) => parseColor(NAMES[css.trim()] ?? css);
const dark = (q: string) => q.includes('dark');

describe('pickThemeColor', () => {
  it('uses the first theme-color meta whose media matches', () => {
    const metas = [
      { content: '#111111', media: '(prefers-color-scheme: light)' },
      { content: '#222222', media: '(prefers-color-scheme: dark)' },
      { content: '#333333', media: '' },
    ];
    expect(pickThemeColor(metas, dark, ['#fff'], toRgba)).toEqual({ color: 'rgb(34, 34, 34)', source: 'meta' });
    expect(pickThemeColor(metas, () => false, ['#fff'], toRgba)).toEqual({ color: 'rgb(51, 51, 51)', source: 'meta' });
  });

  it('resolves named colours through the resolver', () => {
    expect(pickThemeColor([{ content: 'navy', media: '' }], dark, [], toRgba)).toEqual({ color: 'rgb(0, 0, 128)', source: 'meta' });
  });

  it('skips invalid and transparent meta values', () => {
    const metas = [
      { content: 'bogus', media: '' },
      { content: 'transparent', media: '' },
      { content: '#00ff00', media: '' },
    ];
    expect(pickThemeColor(metas, dark, [], toRgba)).toEqual({ color: 'rgb(0, 255, 0)', source: 'meta' });
  });

  it('falls back to body, then html, then white, ignoring transparent backgrounds', () => {
    expect(pickThemeColor([], dark, ['rgb(1, 2, 3)', 'rgb(9, 9, 9)'], toRgba)).toEqual({ color: 'rgb(1, 2, 3)', source: 'background' });
    expect(pickThemeColor([], dark, ['rgba(0, 0, 0, 0)', 'rgb(9, 9, 9)'], toRgba)).toEqual({ color: 'rgb(9, 9, 9)', source: 'background' });
    expect(pickThemeColor([], dark, ['rgba(0, 0, 0, 0)', 'transparent'], toRgba)).toEqual({ color: 'rgb(255, 255, 255)', source: 'background' });
    expect(pickThemeColor([], dark, [], toRgba)).toEqual({ color: 'rgb(255, 255, 255)', source: 'background' });
  });

  it('survives a media matcher that throws', () => {
    const boom = () => {
      throw new Error('bad query');
    };
    expect(pickThemeColor([{ content: '#123456', media: '((' }, { content: '#654321', media: '' }], boom, [], toRgba)).toEqual({ color: 'rgb(101, 67, 33)', source: 'meta' });
  });
});

describe('rgbaCss', () => {
  it('formats opaque and translucent colours', () => {
    expect(rgbaCss({ r: 1, g: 2, b: 3, a: 1 })).toBe('rgb(1, 2, 3)');
    expect(rgbaCss({ r: 1, g: 2, b: 3, a: 0.5 })).toBe('rgba(1, 2, 3, 0.5)');
    expect(rgbaCss({ r: 1.4, g: 2.6, b: 3, a: 0.33333 })).toBe('rgba(1, 3, 3, 0.333)');
  });
});
