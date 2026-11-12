import { describe, expect, it } from 'vitest';
import {
  BRIDGE_MARKER,
  encodeFrameConfig,
  encodeInherit,
  firstConfig,
  isAsk,
  navigatorPlatformFor,
  parseFrameConfig,
  parseInherit,
  type FrameConfig,
} from '../../src/content/frameConfig';

describe('frame config', () => {
  it('round-trips', () => {
    for (const ffScheme of ['light', 'dark'] as const) {
      const c: FrameConfig = { ffUA: 'Mozilla/5.0 test', ffPlatform: 'ios', ffTouch: true, ffScheme };
      expect(parseFrameConfig(encodeFrameConfig(c))).toEqual(c);
      const sized: FrameConfig = { ...c, ffScreen: [393, 852] };
      expect(parseFrameConfig(encodeFrameConfig(sized))).toEqual(sized);
      const named: FrameConfig = { ...c, ffPage: 'page value' };
      expect(parseFrameConfig(encodeFrameConfig(named))).toEqual(named);
    }
  });

  it.each([
    ['empty string', ''],
    ['plain text', 'hello'],
    ['empty object', '{}'],
    ['array', '[]'],
    ['numeric ffUA', '{"ffUA":5}'],
    ['long ffUA', JSON.stringify({ ffUA: 'a'.repeat(600), ffPlatform: 'ios', ffTouch: true })],
    ['empty ffUA', JSON.stringify({ ffUA: '', ffPlatform: 'ios', ffTouch: true })],
    ['unknown platform', JSON.stringify({ ffUA: 'x', ffPlatform: 'beos', ffTouch: true })],
    ['non-boolean touch', JSON.stringify({ ffUA: 'x', ffPlatform: 'ios', ffTouch: 'yes', ffScheme: 'light' })],
    ['missing scheme', JSON.stringify({ ffUA: 'x', ffPlatform: 'ios', ffTouch: true })],
    ['unknown scheme', JSON.stringify({ ffUA: 'x', ffPlatform: 'ios', ffTouch: true, ffScheme: 'sepia' })],
    ['undefined', undefined],
    ['number', 42],
  ])('rejects %s', (_label, input) => {
    expect(parseFrameConfig(input)).toBeNull();
  });

  it('maps platforms to navigator.platform', () => {
    expect(navigatorPlatformFor('ios')).toBe('iPhone');
    expect(navigatorPlatformFor('ipados')).toBe('iPad');
    expect(navigatorPlatformFor('android')).toBe('Linux armv81');
    expect(navigatorPlatformFor('wearos')).toBe('Linux armv81');
    expect(navigatorPlatformFor('macos')).toBe('MacIntel');
    expect(navigatorPlatformFor('windows')).toBe('Win32');
    expect(navigatorPlatformFor('watchos')).toBe('iPhone');
  });

  it('exports the bridge marker', () => {
    expect(BRIDGE_MARKER).toBe('__framefit_bridge__');
  });

  it('carries the chosen colour scheme and nothing else', () => {
    const c: FrameConfig = { ffUA: 'Mozilla/5.0 test', ffPlatform: 'android', ffTouch: true, ffScheme: 'dark' };
    expect(Object.keys(JSON.parse(encodeFrameConfig(c)))).toEqual(['ffUA', 'ffPlatform', 'ffTouch', 'ffScheme']);
  });

  it('firstConfig uses the nearest frame that carries one', () => {
    const name = encodeFrameConfig({ ffUA: 'UA', ffPlatform: 'ios', ffTouch: true, ffScheme: 'light' });
    expect(firstConfig(['', 'nope', name])?.ffUA).toBe('UA');
    expect(firstConfig(['', '{}'])).toBeNull();
  });

  it('recognises inherit and ask messages', () => {
    expect(parseInherit(encodeInherit(true))).toEqual({ touch: true });
    expect(parseInherit({ [BRIDGE_MARKER]: 'inherit', touch: 'yes' })).toBeNull();
    expect(isAsk({ [BRIDGE_MARKER]: 'ask' })).toBe(true);
    expect(isAsk(encodeInherit(false))).toBe(false);
  });
});

describe('ffScreen', () => {
  const base = { ffUA: 'UA', ffPlatform: 'ios', ffTouch: true, ffScheme: 'light' };
  it('drops a screen size that is not two positive whole numbers', () => {
    for (const bad of [[393], [0, 852], [-1, 2], ['393', 852], [1.5, 2], [99999, 2]]) {
      expect(parseFrameConfig(JSON.stringify({ ...base, ffScreen: bad }))?.ffScreen, JSON.stringify(bad)).toBeUndefined();
    }
  });
});
