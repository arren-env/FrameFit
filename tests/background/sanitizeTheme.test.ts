import { describe, expect, it } from 'vitest';
import { sanitizeTheme, themeRelay } from '../../src/background/lifecycle';

describe('sanitizeTheme', () => {
  it.each(['#fff', '#ffff', '#000c', '#A0B1C2', '#a0b1c2ff', 'rgb(1, 2, 3)', 'rgba(255,255,255,0.5)', 'rgba(1, 2, 3, 1)', 'rgb(1.5, 2, 3)'])(
    'keeps %s',
    (c) => {
      expect(sanitizeTheme(c)).toBe(c);
    },
  );

  it.each([
    'red', 'transparent', '#ff', '#12345', '#1234567', 'rgb(1,2)', 'rgb(a, b, c)', 'rgb(1, 2, 3);background:url(x)',
    'url(https://x.test)', 'var(--x)', 'hsl(0, 0%, 0%)', 'rgb(1, 2, 3) ', `rgb(${'1'.repeat(3)}, ${' '.repeat(40)}2, 3)`,
    '', null, undefined, 5, {}, ['#fff'],
  ])('drops %s', (c) => {
    expect(sanitizeTheme(c)).toBeNull();
  });

  it('caps the length at 40 characters', () => {
    const long = `rgba(1, 2, 3, 0.${'5'.repeat(30)})`;
    expect(long.length).toBeGreaterThan(40);
    expect(sanitizeTheme(long)).toBeNull();
  });
});

describe('themeRelay', () => {
  it('rebuilds a valid report with only type, color and source', () => {
    expect(themeRelay({ type: 'frame/theme', color: '#123456', source: 'meta', extra: 'x' })).toEqual({ type: 'frame/theme', color: '#123456', source: 'meta' });
    expect(themeRelay({ type: 'frame/theme', color: 'rgb(1, 2, 3)', source: 'background' })).toEqual({ type: 'frame/theme', color: 'rgb(1, 2, 3)', source: 'background' });
  });
  it.each([undefined, '', 'Meta', 'page', 1, null, {}])('drops a report whose source is %s', (source) => {
    expect(themeRelay({ type: 'frame/theme', color: '#123456', source })).toBeNull();
  });
  it('drops a report with a bad colour', () => {
    expect(themeRelay({ type: 'frame/theme', color: 'red', source: 'meta' })).toBeNull();
  });
});
