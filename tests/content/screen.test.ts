import { describe, expect, it } from 'vitest';
import { installScreen, screenFor } from '../../src/content/screen';

// A window with its own Screen class, so the real one is left alone.
function fakeWindow(innerWidth: number, innerHeight: number) {
  function Screen(): void { /* stand-in */ }
  Object.defineProperty(Screen.prototype, 'width', { get: () => 1920, configurable: true });
  const win = { Screen, innerWidth, innerHeight } as unknown as Window & { Screen: { prototype: object } };
  const screen = Object.create(Screen.prototype) as Screen;
  return { win, screen };
}

describe('screenFor', () => {
  it('iPhone Safari reports the portrait size whichever way the phone is held', () => {
    expect(screenFor('ios', [393, 852], true)).toEqual({ width: 393, height: 852 });
  });
  it('Android Chrome swaps width and height when turned', () => {
    expect(screenFor('android', [412, 915], true)).toEqual({ width: 915, height: 412 });
    expect(screenFor('android', [412, 915], false)).toEqual({ width: 412, height: 915 });
  });
  it('a desktop reports its size as sold', () => {
    expect(screenFor('macos', [1512, 982], false)).toEqual({ width: 1512, height: 982 });
  });
});

describe('installScreen', () => {
  it('replaces the monitor’s size with the device’s', () => {
    const { win, screen } = fakeWindow(393, 700);
    installScreen(win, 'ios', [393, 852]);
    expect([screen.width, screen.height, screen.availWidth, screen.availHeight]).toEqual([393, 852, 393, 852]);
  });

  it('follows the frame’s current shape on Android', () => {
    const { win, screen } = fakeWindow(915, 380);
    installScreen(win, 'android', [412, 915]);
    expect([screen.width, screen.height]).toEqual([915, 412]);
  });
});
