import { describe, expect, it } from 'vitest';
import { encodeFrameConfig, parseFrameConfig, type FrameConfig } from '../../src/content/frameConfig';
import { installNameGuard, realNameOf } from '../../src/content/name';

const cfg: FrameConfig = { ffUA: 'Mozilla/5.0 test', ffPlatform: 'ios', ffTouch: true, ffScheme: 'light' };

// A window stand-in with window.name as Chromium has it: an own, configurable accessor.
function fakeWindow(initial: string): Window {
  let value = initial;
  const w = {} as Window;
  Object.defineProperty(w, 'name', {
    configurable: true,
    enumerable: true,
    get: () => value,
    set: (v: unknown) => { value = String(v); },
  });
  return w;
}

describe('installNameGuard', () => {
  it('shows the page an empty name at first, like a fresh tab', () => {
    const w = fakeWindow(encodeFrameConfig(cfg));
    expect(installNameGuard(w)).toBe(true);
    expect(w.name).toBe('');
  });

  it('keeps the device config when the page assigns window.name, and gives the page its value back', () => {
    const w = fakeWindow(encodeFrameConfig(cfg));
    installNameGuard(w);
    w.name = 'oauth-state-123';
    expect(w.name).toBe('oauth-state-123');
    const real = realNameOf(w);
    expect(parseFrameConfig(real)).toEqual({ ...cfg, ffPage: 'oauth-state-123' });
  });

  it('carries the page value into the next page of the frame, as window.name does', () => {
    const first = fakeWindow(encodeFrameConfig(cfg));
    installNameGuard(first);
    first.name = 'kept';
    const next = fakeWindow(String(realNameOf(first)));
    installNameGuard(next);
    expect(next.name).toBe('kept');
    expect(parseFrameConfig(realNameOf(next))?.ffUA).toBe(cfg.ffUA);
  });

  it('turns a non-string assignment into a string, as window.name does', () => {
    const w = fakeWindow(encodeFrameConfig(cfg));
    installNameGuard(w);
    (w as unknown as { name: unknown }).name = 42;
    expect(w.name).toBe('42');
  });

  it('leaves a window without a device config alone', () => {
    const w = fakeWindow('plain');
    expect(installNameGuard(w)).toBe(false);
    expect(w.name).toBe('plain');
    expect(realNameOf(w)).toBe('plain');
  });
});
