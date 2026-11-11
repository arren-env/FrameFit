import { afterEach, describe, expect, it, vi } from 'vitest';
import { androidSkin, macMenuClock, statusClock } from '../../src/overlay/screenUi';
import { createStage } from '../../src/overlay/stage';
import { initialState, reduce, type Action, type SimState } from '../../src/overlay/state';
import { CSS } from '../../src/overlay/styles';
import type { Device } from '../../src/devices/types';
import { PHONE, PREFS } from './fixtures';

const PIXEL: Device = { ...PHONE, id: 'p', brand: 'Google', platform: 'android', width: 412, height: 915, frame: { family: 'pixel', style: 'punch-hole', radius: 26, bezel: 10, statusBar: 36 } };
const GALAXY: Device = { ...PIXEL, id: 'g', brand: 'Samsung', frame: { ...PIXEL.frame, family: 'galaxy-s' } };
const IPAD: Device = { ...PHONE, id: 'i', category: 'tablet', platform: 'ipados', width: 820, height: 1180, frame: { family: 'ipad', style: 'tablet', radius: 20, bezel: 20, statusBar: 24 } };
const AVAIL = { width: 1200, height: 900 };

const mk = () => {
  const stage = createStage(vi.fn<(a: Action) => void>(), vi.fn());
  document.body.append(stage.el);
  return stage;
};
const at = (d: Device, pageColor: string | null = null, pageSource: 'meta' | 'background' | null = pageColor ? 'meta' : null): SimState => ({
  ...initialState(d, 'https://example.com', PREFS),
  pageColor,
  pageSource,
});

afterEach(() => {
  document.body.replaceChildren();
});

describe('statusClock', () => {
  const t = (h: number, m: number) => new Date(2026, 10, 10, h, m);
  it.each([
    [21, 5, '9:05'],
    [0, 7, '12:07'],
    [12, 30, '12:30'],
    [9, 41, '9:41'],
    [13, 0, '1:00'],
    [23, 59, '11:59'],
  ])('%i:%i reads %s', (h, m, want) => {
    expect(statusClock(t(h, m))).toBe(want);
  });
});

describe('macMenuClock', () => {
  it('shows the weekday, date and time like the macOS menu bar, without commas', () => {
    const text = macMenuClock(new Date(2026, 10, 11, 9, 5));
    expect(text).not.toContain(',');
    expect(text).toMatch(/11/);
    expect(text).toMatch(/9:05|09:05/);
    expect(text.length).toBeLessThan(30);
  });
});

describe('androidSkin', () => {
  it('gives Samsung devices the One UI look and everyone else the Pixel look', () => {
    expect(androidSkin(GALAXY)).toBe('samsung');
    expect(androidSkin({ ...GALAXY, brand: 'samsung' })).toBe('samsung');
    expect(androidSkin(PIXEL)).toBe('pixel');
    for (const brand of ['OnePlus', 'Xiaomi', 'Generic', 'Honor', '']) expect(androidSkin({ ...PIXEL, brand })).toBe('pixel');
  });
});

describe('status bar glyphs', () => {
  it('iOS: signal, Wi-Fi and battery are filled glyphs and the battery has no text', () => {
    const stage = mk();
    stage.update(at(PHONE), AVAIL);
    const bar = stage.el.querySelector('.status.ios')!;
    expect(bar.querySelector('.clock')?.textContent).toMatch(/^\d{1,2}:\d{2}$/);
    for (const g of ['sg-signal', 'sg-wifi', 'sg-battery']) expect(bar.querySelector(`svg.${g}`), g).not.toBeNull();
    const battery = bar.querySelector('svg.sg-battery')!;
    expect(battery.textContent).toBe('');
    expect(battery.querySelector('text')).toBeNull();
    expect(bar.querySelector('.r')!.textContent).toBe('');
    // Filled, not stroked: the level and bars are fills in currentColor.
    expect(bar.querySelector('svg.sg-signal')!.getAttribute('fill')).toBe('currentColor');
    expect(battery.querySelector('.level')).not.toBeNull();
  });

  it('iPad keeps the 100% text before the battery and the date', () => {
    const stage = mk();
    stage.update(at(IPAD), AVAIL);
    const bar = stage.el.querySelector('.status.ipad')!;
    expect(bar.querySelector('.date')).not.toBeNull();
    const r = bar.querySelector('.r')!;
    expect(r.textContent).toBe('100%');
    const kids = [...r.children];
    expect(kids.findIndex((k) => k.textContent === '100%')).toBeLessThan(kids.findIndex((k) => k.classList.contains('sg-battery')));
    expect(r.querySelector('svg.sg-wifi')).not.toBeNull();
    expect(r.querySelector('svg.sg-signal')).toBeNull();
  });

  it('Samsung and Pixel render different signal and battery glyphs, each with the level inside the battery', () => {
    const p = mk();
    p.update(at(PIXEL), AVAIL);
    const s = mk();
    s.update(at(GALAXY), AVAIL);
    const pBar = p.el.querySelector('.status.android')!;
    const sBar = s.el.querySelector('.status.android')!;
    expect(pBar.classList.contains('pixel')).toBe(true);
    expect(sBar.classList.contains('samsung')).toBe(true);
    const pBat = pBar.querySelector('svg.sg-battery')!;
    const sBat = sBar.querySelector('svg.sg-battery')!;
    expect(pBat.querySelector('text')?.textContent).toBe('86');
    expect(sBat.querySelector('text')?.textContent).toBe('86');
    expect(pBat.outerHTML).not.toBe(sBat.outerHTML);
    expect(pBar.querySelector('svg.sg-signal')!.outerHTML).not.toBe(sBar.querySelector('svg.sg-signal')!.outerHTML);
    expect(pBar.querySelector('svg.sg-wifi')!.outerHTML).not.toBe(sBar.querySelector('svg.sg-wifi')!.outerHTML);
    // Samsung signal: four separate bars. Pixel signal: one triangle.
    expect(sBar.querySelectorAll('svg.sg-signal rect')).toHaveLength(4);
    expect(pBar.querySelectorAll('svg.sg-signal rect')).toHaveLength(0);
    // The number is knocked out of the fill in the page colour.
    expect(pBat.querySelector('text')!.classList.contains('knock')).toBe(true);
    expect(CSS).toMatch(/\.knock\{[^}]*fill:var\(--bar-bg/);
  });
});

describe('page-tinted bars', () => {
  const screen = (stage: ReturnType<typeof mk>) => stage.el.querySelector<HTMLElement>('.screen')!;

  it('defaults to a white bar with dark content', () => {
    const stage = mk();
    stage.update(at(PHONE), AVAIL);
    expect(screen(stage).style.getPropertyValue('--page-bg')).toBe('rgb(255, 255, 255)');
    expect(screen(stage).style.getPropertyValue('--page-fg')).toBe('#000');
    expect(screen(stage).dataset.pageFg).toBe('dark');
  });

  it('a dark page gives light status-bar content and a light home indicator', () => {
    const stage = mk();
    stage.update(at(PHONE, 'rgb(20, 20, 30)'), AVAIL);
    expect(screen(stage).style.getPropertyValue('--page-bg')).toBe('rgb(20, 20, 30)');
    expect(screen(stage).style.getPropertyValue('--page-fg')).toBe('#fff');
    expect(screen(stage).dataset.pageFg).toBe('light');
    expect(screen(stage).style.getPropertyValue('--bar-bg')).toBe('rgb(20, 20, 30)');
    expect(screen(stage).dataset.barFg).toBe('light');
    expect(CSS).toMatch(/\.status\{[^}]*background:var\(--bar-bg[^}]*\}/);
    expect(CSS).toMatch(/\.status\{[^}]*color:var\(--bar-fg[^}]*\}/);
    expect(CSS).toMatch(/\.home-ind\{[^}]*background:var\(--page-fg[^}]*\}/);
    expect(CSS).toMatch(/\.gesture i\{[^}]*background:var\(--page-fg[^}]*\}/);
    expect(CSS).toMatch(/\.gesture\{[^}]*background:var\(--page-bg[^}]*\}/);
    expect(CSS).toMatch(/\.device>\.screen\{[^}]*background:var\(--page-bg[^}]*\}/);
  });

  it('follows the page colour as it changes and resets on navigation', () => {
    const stage = mk();
    let s = at(PHONE);
    s = reduce(s, { type: 'page-theme', color: '#000000', source: 'meta' });
    stage.update(s, AVAIL);
    expect(screen(stage).dataset.pageFg).toBe('light');
    s = reduce(s, { type: 'page-theme', color: '#fafafa', source: 'background' });
    stage.update(s, AVAIL);
    expect(screen(stage).dataset.pageFg).toBe('dark');
    expect(screen(stage).style.getPropertyValue('--page-bg')).toBe('rgb(250, 250, 250)');
    s = reduce(reduce(s, { type: 'page-theme', color: '#000', source: 'meta' }), { type: 'navigate', url: 'https://other.test' });
    stage.update(s, AVAIL);
    expect(screen(stage).style.getPropertyValue('--page-bg')).toBe('rgb(255, 255, 255)');
  });

  it('leaves the iPad Safari toolbar untinted', () => {
    const ipadRule = /\.ipad-bar\{[^}]*\}/.exec(CSS)?.[0] ?? '';
    expect(ipadRule).not.toContain('var(--');
  });

  it('iOS tints the status bar from a background-only report', () => {
    const stage = mk();
    stage.update(at(PHONE, 'rgb(30, 30, 30)', 'background'), AVAIL);
    expect(screen(stage).style.getPropertyValue('--bar-bg')).toBe('rgb(30, 30, 30)');
    expect(screen(stage).dataset.barFg).toBe('light');
  });

  it('iPad tints the status bar from a background-only report', () => {
    const stage = mk();
    stage.update(at(IPAD, 'rgb(30, 30, 30)', 'background'), AVAIL);
    expect(screen(stage).style.getPropertyValue('--bar-bg')).toBe('rgb(30, 30, 30)');
  });

  it('Android keeps a white status bar and Chrome bar for a background-only report; the gesture area follows the page', () => {
    for (const d of [PIXEL, GALAXY]) {
      const stage = mk();
      stage.update(at(d, 'rgb(30, 30, 30)', 'background'), AVAIL);
      expect(screen(stage).style.getPropertyValue('--bar-bg'), d.id).toBe('rgb(255, 255, 255)');
      expect(screen(stage).dataset.barFg).toBe('dark');
      expect(screen(stage).style.getPropertyValue('--omni-bg')).toBe('#eef1f6');
      expect(screen(stage).style.getPropertyValue('--page-bg')).toBe('rgb(30, 30, 30)');
      expect(screen(stage).dataset.pageFg).toBe('light');
    }
  });

  it('Android tints the status bar, Chrome bar and omnibox from a theme-color meta', () => {
    const stage = mk();
    stage.update(at(PIXEL, 'rgb(30, 30, 30)', 'meta'), AVAIL);
    expect(screen(stage).style.getPropertyValue('--bar-bg')).toBe('rgb(30, 30, 30)');
    expect(screen(stage).dataset.barFg).toBe('light');
    const omni = screen(stage).style.getPropertyValue('--omni-bg');
    expect(omni).not.toBe('#eef1f6');
    expect(omni).not.toBe('rgb(30, 30, 30)');
    expect(CSS).toMatch(/\.chrome\{[^}]*background:var\(--bar-bg[^}]*\}/);
    expect(CSS).toMatch(/\.chrome\{[^}]*color:var\(--bar-fg[^}]*\}/);
    expect(CSS).toMatch(/\.chrome \.omni\{[^}]*background:var\(--omni-bg[^}]*\}/);
  });
});
