import { describe, expect, it } from 'vitest';
import { isDark, omniTint, parseColor, themeFor } from '../../src/overlay/pageTheme';

describe('parseColor', () => {
  it.each([
    ['#fff', { r: 255, g: 255, b: 255, a: 1 }],
    ['#000000', { r: 0, g: 0, b: 0, a: 1 }],
    ['#1A2b3C', { r: 26, g: 43, b: 60, a: 1 }],
    ['#ff000080', { r: 255, g: 0, b: 0, a: 128 / 255 }],
    ['#f008', { r: 255, g: 0, b: 0, a: 136 / 255 }],
    ['rgb(10, 20, 30)', { r: 10, g: 20, b: 30, a: 1 }],
    ['rgba(10,20,30,0.5)', { r: 10, g: 20, b: 30, a: 0.5 }],
    ['rgb(10 20 30 / 0.25)', { r: 10, g: 20, b: 30, a: 0.25 }],
    ['  RGB( 1 , 2 , 3 )  ', { r: 1, g: 2, b: 3, a: 1 }],
    ['rgba(0, 0, 0, 0)', { r: 0, g: 0, b: 0, a: 0 }],
    ['transparent', { r: 0, g: 0, b: 0, a: 0 }],
  ])('parses %s', (css, want) => {
    const got = parseColor(css)!;
    expect(got.r).toBe(want.r);
    expect(got.g).toBe(want.g);
    expect(got.b).toBe(want.b);
    expect(got.a).toBeCloseTo(want.a, 5);
  });

  it('clamps out-of-range channels', () => {
    expect(parseColor('rgb(300, -5, 20)')).toEqual({ r: 255, g: 0, b: 20, a: 1 });
    expect(parseColor('rgba(1, 2, 3, 7)')?.a).toBe(1);
  });

  it.each(['', 'red', 'white', '#ff', '#ggg', '#12345', 'rgb(1,2)', 'rgb(a,b,c)', 'hsl(0 0% 0%)', 'url(x)', 'rgb(1,2,3);x', null, undefined, 42])(
    'returns null for %s',
    (css) => {
      expect(parseColor(css as unknown as string)).toBeNull();
    },
  );
});

describe('isDark', () => {
  it('treats black, navy and dark grey as dark', () => {
    for (const c of ['#000', '#000080', '#202124', '#333']) expect(isDark(parseColor(c)!), c).toBe(true);
  });
  it('treats white, yellow and light grey as light', () => {
    for (const c of ['#fff', '#ffcc00', '#f4f5f7', '#ccc']) expect(isDark(parseColor(c)!), c).toBe(false);
  });
});

describe('themeFor', () => {
  it('defaults to white with dark content', () => {
    expect(themeFor(null)).toEqual({ bg: 'rgb(255, 255, 255)', fg: 'dark' });
    expect(themeFor('nonsense')).toEqual({ bg: 'rgb(255, 255, 255)', fg: 'dark' });
    expect(themeFor('red')).toEqual({ bg: 'rgb(255, 255, 255)', fg: 'dark' });
  });
  it('treats a transparent colour as the white default', () => {
    expect(themeFor('transparent')).toEqual({ bg: 'rgb(255, 255, 255)', fg: 'dark' });
    expect(themeFor('rgba(0, 0, 0, 0)')).toEqual({ bg: 'rgb(255, 255, 255)', fg: 'dark' });
  });
  it('uses light content on dark pages and normalises the colour', () => {
    expect(themeFor('#101010')).toEqual({ bg: 'rgb(16, 16, 16)', fg: 'light' });
    expect(themeFor('rgb(255, 255, 255)')).toEqual({ bg: 'rgb(255, 255, 255)', fg: 'dark' });
  });
  it('composites a translucent colour over white', () => {
    expect(themeFor('rgba(0, 0, 0, 0.5)')).toEqual({ bg: 'rgb(128, 128, 128)', fg: 'dark' });
  });
});

describe('omniTint', () => {
  it('keeps the stock omnibox grey on the default white bar', () => {
    expect(omniTint(themeFor(null))).toBe('#eef1f6');
  });
  it('darkens a light bar and lightens a dark one, staying on the same side', () => {
    const light = parseColor(omniTint(themeFor('#ffe0a0')))!;
    expect(light.r + light.g + light.b).toBeLessThan(0xff + 0xe0 + 0xa0);
    expect(isDark(light)).toBe(false);
    const dark = parseColor(omniTint(themeFor('#202020')))!;
    expect(dark.r).toBeGreaterThan(0x20);
    expect(isDark(dark)).toBe(true);
  });
});
