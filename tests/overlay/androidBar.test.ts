import { afterEach, describe, expect, it, vi } from 'vitest';
import { initialState, reduce, type Action } from '../../src/overlay/state';
import { createStage } from '../../src/overlay/stage';
import { CSS } from '../../src/overlay/styles';
import { pageViewport } from '../../src/sim/geometry';
import type { Device } from '../../src/devices/types';
import { PHONE, PREFS } from './fixtures';

const ANDROID: Device = { ...PHONE, id: 'a', platform: 'android', width: 412, height: 891, frame: { family: 'galaxy-s', style: 'punch-hole', radius: 26, bezel: 10, statusBar: 36 } };
const AVAIL = { width: 1200, height: 900 };
const URL_ = 'https://example.com/a';

const mk = () => {
  const stage = createStage(vi.fn<(a: Action) => void>(), vi.fn());
  document.body.append(stage.el);
  return stage;
};
const expanded = (d: Device = ANDROID) => initialState(d, URL_, PREFS);
const collapsed = (d: Device = ANDROID) => ({ ...expanded(d), barsCollapsed: true });

afterEach(() => {
  document.body.replaceChildren();
});

describe('Android Chrome toolbar hides on scroll', () => {
  it('the same iframe grows by the toolbar height when collapsed and shrinks back, in both orientations', () => {
    for (const orientation of ['portrait', 'landscape'] as const) {
      const stage = mk();
      const s = { ...expanded(), orientation };
      stage.update(s, AVAIL);
      const f = stage.frame();
      const h = pageViewport(ANDROID, orientation).height;
      expect(f.style.height).toBe(`${h}px`);
      stage.update({ ...s, barsCollapsed: true }, AVAIL);
      expect(stage.frame()).toBe(f);
      expect(f.style.height).toBe(`${h + 56}px`);
      expect(f.style.width).toBe(`${pageViewport(ANDROID, orientation).width}px`);
      stage.update(s, AVAIL);
      expect(stage.frame()).toBe(f);
      expect(f.style.height).toBe(`${h}px`);
    }
  });

  it('the Chrome bar gets a collapsed class; the status bar stays', () => {
    const stage = mk();
    stage.update(expanded(), AVAIL);
    expect(stage.el.querySelector('.chrome.collapsed')).toBeNull();
    stage.update(collapsed(), AVAIL);
    expect(stage.el.querySelector('.chrome.collapsed')).not.toBeNull();
    expect(stage.el.querySelector('.status.android')).not.toBeNull();
    expect(stage.el.querySelector('.status.collapsed')).toBeNull();
    stage.update(expanded(), AVAIL);
    expect(stage.el.querySelector('.chrome.collapsed')).toBeNull();
  });

  it('a collapsed bar is inert to the keyboard and screen readers, and comes back usable', () => {
    const stage = mk();
    stage.update(collapsed(), AVAIL);
    const bar = stage.el.querySelector<HTMLElement>('.chrome')!;
    expect(bar.hasAttribute('inert')).toBe(true);
    expect(bar.getAttribute('aria-hidden')).toBe('true');
    stage.update(expanded(), AVAIL);
    expect(bar.hasAttribute('inert')).toBe(false);
    expect(bar.hasAttribute('aria-hidden')).toBe(false);
  });

  it('marks the screen to slide the bar away and back, only on a change', () => {
    const stage = mk();
    const screen = () => stage.el.querySelector<HTMLElement>('.screen')!;
    stage.update(expanded(), AVAIL);
    expect(screen().classList.contains('bars-hide')).toBe(false);
    expect(screen().classList.contains('bars-show')).toBe(false);
    stage.update(collapsed(), AVAIL);
    expect(screen().classList.contains('bars-hide')).toBe(true);
    stage.update(expanded(), AVAIL);
    expect(screen().classList.contains('bars-show')).toBe(true);
    expect(screen().classList.contains('bars-hide')).toBe(false);
  });

  it('iOS is unchanged: no Chrome bar, no slide, and the frame keeps its size', () => {
    const stage = mk();
    stage.update(expanded(PHONE), AVAIL);
    const before = stage.frame().style.height;
    stage.update(collapsed(PHONE), AVAIL);
    expect(stage.frame().style.height).toBe(before);
    expect(stage.el.querySelector('.chrome')).toBeNull();
    expect(stage.el.querySelector('.screen.bars-hide')).toBeNull();
  });

  it('a new frame (device change or reload) after a collapsed bar plays no slide', () => {
    const stage = mk();
    const screen = () => stage.el.querySelector<HTMLElement>('.screen')!;
    const s = expanded();
    stage.update(s, AVAIL);
    const c = { ...s, barsCollapsed: true };
    stage.update(c, AVAIL);
    screen().classList.remove('bars-hide');
    stage.update(reduce(c, { type: 'set-device', device: { ...ANDROID, id: 'b' } }), AVAIL);
    expect(screen().classList.contains('bars-show')).toBe(false);
    stage.update(c, AVAIL);
    stage.update(reduce(c, { type: 'reload-frame' }), AVAIL);
    expect(screen().classList.contains('bars-show')).toBe(false);
  });

  it('a device change starts with the bars shown', () => {
    expect(reduce(collapsed(), { type: 'set-device', device: PHONE }).barsCollapsed).toBe(false);
  });

  it('styles slide the bar over about 200ms and respect reduced motion', () => {
    expect(CSS).toContain('.chrome.collapsed{margin-top:-56px}');
    expect(CSS).toContain('.screen.bars-hide .chrome,.screen.bars-hide iframe{animation:ff-bar-hide 200ms ease-out}');
    expect(CSS).toContain('.screen.bars-show .chrome,.screen.bars-show iframe{animation:ff-bar-show 200ms ease-out}');
    const reduced = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion:reduce)'));
    expect(reduced).toMatch(/\.screen\.bars-hide \.chrome[^}]*animation:none/);
  });
});
