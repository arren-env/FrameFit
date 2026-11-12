import { describe, expect, it } from 'vitest';
import { route } from '../../src/background/route';
import type { TabEntry } from '../../src/background/lifecycle';
import type { Device } from '../../src/devices/types';

const device: Device = {
  id: 'd1', name: 'd1', brand: 'B', category: 'phone', platform: 'ios', width: 390, height: 844, pixelRatio: 3,
  userAgent: 'UA', frame: { family: 'iphone', style: 'island', radius: 40, bezel: 12, statusBar: 47 }, year: 2024,
  source: 'https://example.com',
};
const entry: TabEntry = { base: 1, device };
const TOP = { frameId: 0 };
const CHILD = { frameId: 3 };
const NONE = {};
const IGNORE = { kind: 'ignore' };

const frameMessages: Record<string, unknown> = {
  'frame/navigated': { type: 'frame/navigated', url: 'https://example.com/b', title: 'B', top: true },
  'frame/scrolled': { type: 'frame/scrolled', dir: 'down', atTop: false },
  'frame/theme': { type: 'frame/theme', color: '#123456', source: 'meta' },
  'frame/viewport': { type: 'frame/viewport', width: 980 },
};
const simMessages: Record<string, unknown> = {
  'sim/hello': { type: 'sim/hello' },
  'sim/apply-device': { type: 'sim/apply-device', device },
  'sim/exit': { type: 'sim/exit', url: 'https://example.com/a' },
  'sim/go': { type: 'sim/go', action: 'back' },
  'sim/open-tab': { type: 'sim/open-tab', url: 'https://a.test/' },
  'sim/request-bypass': { type: 'sim/request-bypass' },
};

describe('route', () => {
  it.each([null, undefined, 42, 'sim/hello', [], {}, { type: 7 }, { type: 'sim/unknown' }, { type: 'frame/unknown' }])(
    'ignores malformed or unknown message %j',
    (msg) => {
      expect(route(msg, TOP, entry)).toEqual(IGNORE);
      expect(route(msg, CHILD, entry)).toEqual(IGNORE);
    },
  );

  describe('frame/am-i-sim answers any frame', () => {
    it.each([TOP, CHILD, NONE])('sender %j', (sender) => {
      expect(route({ type: 'frame/am-i-sim' }, sender, entry)).toEqual({ kind: 'reply', reply: { sim: true, touch: true } });
      expect(route({ type: 'frame/am-i-sim' }, sender, null)).toEqual({ kind: 'reply', reply: { sim: false, touch: false } });
    });
  });

  describe.each(Object.keys(frameMessages))('%s: child frame of a tracked tab only', (type) => {
    const msg = frameMessages[type];
    it('is ignored for an untracked tab', () => expect(route(msg, CHILD, null)).toEqual(IGNORE));
    it('is ignored from the top frame', () => expect(route(msg, TOP, entry)).toEqual(IGNORE));
    it('is ignored without a frameId', () => expect(route(msg, NONE, entry)).toEqual(IGNORE));
    it('is relayed to the top frame from a child frame', () => {
      expect(route(msg, CHILD, entry).kind).toBe('relay-top');
    });
  });

  describe.each(Object.keys(simMessages))('%s: top frame of a tracked tab only', (type) => {
    const msg = simMessages[type];
    it('is ignored for an untracked tab', () => expect(route(msg, TOP, null)).toEqual(IGNORE));
    it('is ignored from a child frame', () => expect(route(msg, CHILD, entry)).toEqual(IGNORE));
    it('is ignored without a frameId', () => expect(route(msg, NONE, entry)).toEqual(IGNORE));
    it('is handled from the top frame', () => expect(route(msg, TOP, entry)).not.toEqual(IGNORE));
  });

  it('frame/navigated is rebuilt, sets lastUrl, and drops extra fields', () => {
    const r = route({ type: 'frame/navigated', url: 'https://example.com/b', title: 'B', top: true, evil: 1 }, CHILD, entry);
    expect(r).toEqual({
      kind: 'relay-top',
      message: { type: 'frame/navigated', url: 'https://example.com/b', title: 'B', top: true },
      lastUrl: 'https://example.com/b',
    });
  });

  it('frame/navigated without a string url, or not top, is ignored; a bad title becomes empty', () => {
    expect(route({ type: 'frame/navigated', url: 5, title: 'B', top: true }, CHILD, entry)).toEqual(IGNORE);
    expect(route({ type: 'frame/navigated', url: 'https://x.test/', title: 'B', top: false }, CHILD, entry)).toEqual(IGNORE);
    expect(route({ type: 'frame/navigated', url: 'https://x.test/', title: {}, top: true }, CHILD, entry)).toEqual({
      kind: 'relay-top',
      message: { type: 'frame/navigated', url: 'https://x.test/', title: '', top: true },
      lastUrl: 'https://x.test/',
    });
  });

  it('frame/scrolled is rebuilt and checks dir', () => {
    expect(route({ type: 'frame/scrolled', dir: 'down', atTop: 'yes', x: 1 }, CHILD, entry)).toEqual({
      kind: 'relay-top', message: { type: 'frame/scrolled', dir: 'down', atTop: false },
    });
    expect(route({ type: 'frame/scrolled', dir: 'left', atTop: true }, CHILD, entry)).toEqual(IGNORE);
  });

  it('frame/viewport relays a clamped width or null, and drops anything else', () => {
    expect(route({ type: 'frame/viewport', width: 980 }, CHILD, entry)).toEqual({ kind: 'relay-top', message: { type: 'frame/viewport', width: 980 } });
    expect(route({ type: 'frame/viewport', width: null }, CHILD, entry)).toEqual({ kind: 'relay-top', message: { type: 'frame/viewport', width: null } });
    expect(route({ type: 'frame/viewport', width: 1e9 }, CHILD, entry)).toEqual({ kind: 'relay-top', message: { type: 'frame/viewport', width: 5000 } });
    for (const width of ['980', undefined, Number.NaN, {}]) {
      expect(route({ type: 'frame/viewport', width }, CHILD, entry)).toEqual(IGNORE);
    }
  });

  it('frame/theme passes only a sanitised colour', () => {
    expect(route({ type: 'frame/theme', color: 'url(x)', source: 'meta' }, CHILD, entry)).toEqual(IGNORE);
    expect(route({ type: 'frame/theme', color: '#fff', source: 'meta', x: 1 }, CHILD, entry)).toEqual({
      kind: 'relay-top', message: { type: 'frame/theme', color: '#fff', source: 'meta' },
    });
  });

  it('sim/hello replies with the tracked device', () => {
    expect(route({ type: 'sim/hello' }, TOP, entry)).toEqual({ kind: 'reply', reply: { device } });
  });

  it('sim/apply-device hands over the unvalidated device for the worker to validate', () => {
    expect(route({ type: 'sim/apply-device', device: { id: 'x' } }, TOP, entry)).toEqual({ kind: 'apply-device', device: { id: 'x' } });
  });

  it('sim/exit carries a string url only', () => {
    expect(route({ type: 'sim/exit', url: 'https://a.test/' }, TOP, entry)).toEqual({ kind: 'exit', url: 'https://a.test/' });
    expect(route({ type: 'sim/exit', url: 7 }, TOP, entry)).toEqual({ kind: 'exit' });
  });

  it('sim/request-bypass comes only from the top frame of a simulated tab', () => {
    expect(route({ type: 'sim/request-bypass' }, TOP, entry)).toEqual({ kind: 'request-bypass' });
    expect(route({ type: 'sim/request-bypass' }, CHILD, entry)).toEqual(IGNORE);
    expect(route({ type: 'sim/request-bypass' }, TOP, null)).toEqual(IGNORE);
  });

  it('sim/open-tab opens only an http(s) page', () => {
    expect(route({ type: 'sim/open-tab', url: 'https://a.test/x' }, TOP, entry)).toEqual({ kind: 'open-tab', url: 'https://a.test/x' });
    expect(route({ type: 'sim/open-tab', url: 'http://localhost:3000/' }, TOP, entry)).toEqual({ kind: 'open-tab', url: 'http://localhost:3000/' });
    for (const url of ['javascript:alert(1)', 'chrome://settings', 'file:///c:/x', 7, undefined]) {
      expect(route({ type: 'sim/open-tab', url }, TOP, entry), String(url)).toEqual(IGNORE);
    }
  });

  it('sim/go is rebuilt and checks the action', () => {
    for (const action of ['back', 'forward', 'reload'] as const) {
      expect(route({ type: 'sim/go', action, x: 1 }, TOP, entry)).toEqual({ kind: 'go', message: { type: 'sim/go', action } });
    }
    expect(route({ type: 'sim/go', action: 'home' }, TOP, entry)).toEqual(IGNORE);
  });

  describe('sim/capture: top frame of a tracked tab that is the active tab of its window', () => {
    const msg = { type: 'sim/capture' };
    const ACTIVE = { frameId: 0, tab: { active: true, windowId: 5 } };
    it('asks the worker to capture the window of the sender tab', () => {
      expect(route(msg, ACTIVE, entry)).toEqual({ kind: 'capture', windowId: 5 });
      expect(route({ ...msg, windowId: 99 }, ACTIVE, entry)).toEqual({ kind: 'capture', windowId: 5 });
    });
    it('is ignored for an untracked tab', () => expect(route(msg, ACTIVE, null)).toEqual(IGNORE));
    it('is ignored from a child frame', () => {
      expect(route(msg, { frameId: 3, tab: { active: true, windowId: 5 } }, entry)).toEqual(IGNORE);
    });
    it('is ignored without a frameId', () => {
      expect(route(msg, { tab: { active: true, windowId: 5 } }, entry)).toEqual(IGNORE);
    });
    it('is refused, not captured, when the tab is not the active tab', () => {
      for (const sender of [{ frameId: 0, tab: { active: false, windowId: 5 } }, TOP]) {
        const r = route(msg, sender, entry);
        expect(r.kind).toBe('reply');
        expect(r).toMatchObject({ reply: { ok: false } });
      }
    });
    it('is refused without a window id', () => {
      expect(route(msg, { frameId: 0, tab: { active: true } }, entry).kind).toBe('reply');
    });
  });
});
