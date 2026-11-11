import { describe, expect, it } from 'vitest';
import { encodeFrameConfig } from '../../src/content/frameConfig';
import { frameRole, parseAmISim, touchWanted } from '../../src/content/gate';

const touchName = encodeFrameConfig({ ffUA: 'UA', ffPlatform: 'ios', ffTouch: true, ffScheme: 'light' });
const deskName = encodeFrameConfig({ ffUA: 'UA', ffPlatform: 'windows', ffTouch: false, ffScheme: 'light' });

describe('frameRole', () => {
  it('top documents are off', () => {
    expect(frameRole({ isTop: true, parentIsTop: true, name: touchName })).toBe('off');
  });

  it('a direct child of top with a valid config is the simulated frame', () => {
    expect(frameRole({ isTop: false, parentIsTop: true, name: touchName })).toBe('sim');
  });

  it.each(['', 'x', '{}', undefined])('a direct child of top without a valid config (%s) is off', (name) => {
    expect(frameRole({ isTop: false, parentIsTop: true, name })).toBe('off');
  });

  it('deeper frames are nested whatever their name', () => {
    expect(frameRole({ isTop: false, parentIsTop: false, name: '' })).toBe('nested');
    expect(frameRole({ isTop: false, parentIsTop: false, name: touchName })).toBe('nested');
  });
});

describe('parseAmISim', () => {
  it('accepts only strict booleans', () => {
    expect(parseAmISim({ sim: true, touch: true })).toEqual({ sim: true, touch: true });
    expect(parseAmISim({ sim: true })).toEqual({ sim: true, touch: false });
    expect(parseAmISim({ sim: 'yes', touch: 1 })).toEqual({ sim: false, touch: false });
    expect(parseAmISim(undefined)).toEqual({ sim: false, touch: false });
  });
});

describe('touchWanted', () => {
  const on = { sim: true, touch: true };
  const onDesk = { sim: true, touch: false };
  const off = { sim: false, touch: true };

  it('simulated frame follows ffTouch, only in a simulated tab', () => {
    expect(touchWanted('sim', touchName, on)).toBe(true);
    expect(touchWanted('sim', deskName, on)).toBe(false);
    expect(touchWanted('sim', touchName, off)).toBe(false);
  });

  it('nested frames follow the worker reply', () => {
    expect(touchWanted('nested', '', on)).toBe(true);
    expect(touchWanted('nested', '', onDesk)).toBe(false);
    expect(touchWanted('nested', '', off)).toBe(false);
  });

  it('off frames never get touch', () => {
    expect(touchWanted('off', touchName, on)).toBe(false);
  });
});
