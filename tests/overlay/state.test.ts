import { describe, expect, it } from 'vitest';
import { initialState, reduce } from '../../src/overlay/state';
import { DESKTOP, PHONE, PREFS } from './fixtures';

const base = () => initialState(PHONE, 'https://example.com/a', PREFS);

describe('reduce', () => {
  it('initialState derives the host', () => {
    expect(base().host).toBe('example.com');
    expect(base().frameKey).toBe(0);
    expect(base().navKey).toBe(0);
  });

  it('rotate flips orientation, and is a no-op for devices that cannot rotate', () => {
    const r = reduce(base(), { type: 'rotate' });
    expect(r.orientation).toBe('landscape');
    expect(reduce(r, { type: 'rotate' }).orientation).toBe('portrait');
    const d = initialState(DESKTOP, 'https://example.com', PREFS);
    expect(reduce(d, { type: 'rotate' })).toBe(d);
  });

  it('set-device replaces the device, bumps frameKey, closes the panel', () => {
    const s = reduce(reduce(base(), { type: 'toggle-panel' }), { type: 'set-device', device: DESKTOP });
    expect(s.device).toBe(DESKTOP);
    expect(s.frameKey).toBe(1);
    expect(s.panelOpen).toBe(false);
  });

  it('set-device resets orientation to portrait when the new device cannot rotate', () => {
    const land = reduce(base(), { type: 'rotate' });
    expect(reduce(land, { type: 'set-device', device: DESKTOP }).orientation).toBe('portrait');
    expect(reduce(land, { type: 'set-device', device: { ...PHONE, id: 'x' } }).orientation).toBe('landscape');
  });

  it('set-device and reload-frame do not count as a navigation', () => {
    expect(reduce(base(), { type: 'set-device', device: DESKTOP }).navKey).toBe(0);
    expect(reduce(base(), { type: 'reload-frame' }).navKey).toBe(0);
  });

  it('reload-frame bumps frameKey only', () => {
    const s = base();
    expect(reduce(s, { type: 'reload-frame' })).toEqual({ ...s, frameKey: 1 });
  });

  it('frame-navigated sets url and host without bumping frameKey', () => {
    const s = reduce(base(), { type: 'frame-navigated', url: 'https://other.test/x?y=1' });
    expect(s.url).toBe('https://other.test/x?y=1');
    expect(s.host).toBe('other.test');
    expect(s.frameKey).toBe(0);
  });

  it('frame-navigated keeps the host when the URL does not parse', () => {
    expect(reduce(base(), { type: 'frame-navigated', url: 'not a url' }).host).toBe('example.com');
  });

  it('navigate loads a typed address and ignores junk', () => {
    const next = reduce(base(), { type: 'navigate', url: 'other.test/x' });
    expect(next.url).toBe('https://other.test/x');
    expect(next.host).toBe('other.test');
    // Same iframe, new src: its history is kept.
    expect(next.frameKey).toBe(0);
    expect(next.navKey).toBe(1);
    const s = base();
    expect(reduce(s, { type: 'navigate', url: 'javascript:alert(1)' })).toBe(s);
  });


  it('page-theme records the reported page colour', () => {
    expect(base().pageColor).toBeNull();
    expect(base().pageSource).toBeNull();
    const s = reduce(base(), { type: 'page-theme', color: '#123456', source: 'meta' });
    expect(s.pageColor).toBe('#123456');
    expect(s.pageSource).toBe('meta');
    expect(s.frameKey).toBe(0);
    expect(reduce(s, { type: 'page-theme', color: '#123456', source: 'meta' })).toBe(s);
    expect(reduce(s, { type: 'page-theme', color: '#123456', source: 'background' }).pageSource).toBe('background');
  });

  it('page-viewport records the layout width; a new frame or address clears it', () => {
    expect(base().layoutWidth).toBeNull();
    const s = reduce(base(), { type: 'page-viewport', width: 980 });
    expect(s.layoutWidth).toBe(980);
    expect(reduce(s, { type: 'page-viewport', width: 980 })).toBe(s);
    expect(reduce(s, { type: 'reload-frame' }).layoutWidth).toBeNull();
    expect(reduce(s, { type: 'navigate', url: 'https://example.com/other' }).layoutWidth).toBeNull();
    expect(reduce(s, { type: 'frame-navigated', url: 'https://example.com/spa' }).layoutWidth).toBe(980);
  });

  it('a new document clears the page colour until it reports again', () => {
    const s = reduce(base(), { type: 'page-theme', color: '#123456', source: 'meta' });
    expect(reduce(s, { type: 'navigate', url: 'https://other.test/' }).pageColor).toBeNull();
    expect(reduce(s, { type: 'navigate', url: 'https://other.test/' }).pageSource).toBeNull();
    expect(reduce(s, { type: 'reload-frame' }).pageSource).toBeNull();
    expect(reduce(s, { type: 'reload-frame' }).pageColor).toBeNull();
    expect(reduce(s, { type: 'set-device', device: DESKTOP }).pageColor).toBeNull();
    // Same document: the colour stays until the frame reports a new one.
    expect(reduce(s, { type: 'rotate' }).pageColor).toBe('#123456');
    expect(reduce(s, { type: 'bars-collapse' }).pageColor).toBe('#123456');
  });

  it('the scheme starts from the saved choice, else the computer', () => {
    expect(initialState(PHONE, 'https://example.com', PREFS).scheme).toBe('light');
    expect(initialState(PHONE, 'https://example.com', PREFS, true).scheme).toBe('dark');
    expect(initialState(PHONE, 'https://example.com', { ...PREFS, scheme: 'light' }, true).scheme).toBe('light');
    expect(initialState(PHONE, 'https://example.com', { ...PREFS, scheme: 'dark' }, false).scheme).toBe('dark');
  });

  it('toggle-scheme flips the scheme and reloads the page in it', () => {
    const s = { ...initialState(PHONE, 'https://example.com', PREFS), pageColor: 'rgb(1, 2, 3)', pageSource: 'meta' as const, barsCollapsed: true };
    const d = reduce(s, { type: 'toggle-scheme' });
    expect(d).toEqual({ ...s, scheme: 'dark', frameKey: 1, pageColor: null, pageSource: null, barsCollapsed: false });
    expect(reduce(d, { type: 'toggle-scheme' }).scheme).toBe('light');
  });

  it('set-zoom normalises NaN to 1 and keeps fit', () => {
    expect(reduce(base(), { type: 'set-zoom', zoom: NaN }).zoom).toBe(1);
    expect(reduce(base(), { type: 'set-zoom', zoom: 'fit' }).zoom).toBe('fit');
    expect(reduce(base(), { type: 'set-zoom', zoom: 9 }).zoom).toBe(2);
  });

  it('toggle-panel closes any popover', () => {
    const s = reduce(reduce(base(), { type: 'toggle-popover', popover: 'info' }), { type: 'toggle-panel' });
    expect(s.panelOpen).toBe(true);
    expect(s.popover).toBe('none');
    expect(reduce(s, { type: 'close-panel' }).panelOpen).toBe(false);
  });

  it('toggle-popover closes the panel and toggles off on the second dispatch', () => {
    const open = reduce(reduce(base(), { type: 'toggle-panel' }), { type: 'toggle-popover', popover: 'zoom' });
    expect(open.popover).toBe('zoom');
    expect(open.panelOpen).toBe(false);
    expect(reduce(open, { type: 'toggle-popover', popover: 'zoom' }).popover).toBe('none');
    expect(reduce(open, { type: 'toggle-popover', popover: 'info' }).popover).toBe('info');
  });
});
