import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// A minimal fake of the Chrome APIs the service worker uses. It records the order of the calls
// that matter (script registration, reloads, rule changes) in `log`.
type Listener = (...args: any[]) => unknown;
function event() {
  const listeners: Listener[] = [];
  return { listeners, addListener: (fn: Listener) => void listeners.push(fn) };
}

function fakeChrome(opts: { session?: Record<string, unknown>; failRegister?: boolean; failSessionGet?: boolean; activeTab?: boolean; activeAfter?: number } = {}) {
  const log: string[] = [];
  const session: Record<string, unknown> = { ...(opts.session ?? {}) };
  const local: Record<string, unknown> = {};
  const registered = new Set<string>();
  const rules = new Map<number, chrome.declarativeNetRequest.Rule>();
  const badge: Record<number, string> = {};
  const icon: Record<number, string> = {};
  const chromeFake = {
    runtime: { id: 'ext', onMessage: event(), onStartup: event(), onInstalled: event() },
    action: {
      onClicked: event(),
      setBadgeText: async ({ tabId, text }: { tabId: number; text: string }) => void (badge[tabId] = text),
      setBadgeBackgroundColor: async () => undefined,
      setTitle: async () => undefined,
      setIcon: async ({ tabId, path }: { tabId: number; path: Record<string, string> }) => void (icon[tabId] = path['16']),
    },
    commands: { onCommand: event() },
    tabs: {
      onUpdated: event(),
      onRemoved: event(),
      onReplaced: event(),
      query: async (q: { windowId?: number }) => (q.windowId === undefined ? [{ id: 7 }] : [{ id: opts.activeAfter ?? 7 }]),
      reload: async (id: number) => void log.push(`reload:${id}`),
      update: async (id: number, p: { url: string }) => void log.push(`update:${id}:${p.url}`),
      sendMessage: async () => undefined,
      get: async (id: number) => ({ id, active: opts.activeTab ?? true, windowId: 3 }),
      captureVisibleTab: async (windowId: number, o: { format: string }) => {
        log.push(`capture:${windowId}:${o.format}`);
        return 'data:image/png;base64,AA==';
      },
    },
    storage: {
      session: {
        get: async (k: string) => {
          if (opts.failSessionGet) throw new Error('storage down');
          return { [k]: session[k] };
        },
        set: async (o: Record<string, unknown>) => void Object.assign(session, JSON.parse(JSON.stringify(o))),
      },
      local: {
        get: async (k: string) => ({ [k]: local[k] }),
        set: async (o: Record<string, unknown>) => void Object.assign(local, o),
      },
    },
    declarativeNetRequest: {
      getSessionRules: async () => [...rules.values()],
      updateSessionRules: async (o: { addRules?: chrome.declarativeNetRequest.Rule[]; removeRuleIds?: number[] }) => {
        for (const id of o.removeRuleIds ?? []) rules.delete(id);
        for (const r of o.addRules ?? []) rules.set(r.id, r);
        log.push('rules');
      },
    },
    scripting: {
      getRegisteredContentScripts: async (f?: { ids?: string[] }) =>
        [...registered].filter((id) => !f?.ids || f.ids.includes(id)).map((id) => ({ id })),
      registerContentScripts: async (scripts: { id: string }[]) => {
        if (opts.failRegister) throw new Error('register failed');
        for (const s of scripts) registered.add(s.id);
        log.push('register');
      },
      unregisterContentScripts: async (f?: { ids?: string[] }) => {
        for (const id of f?.ids ?? [...registered]) registered.delete(id);
        log.push('unregister');
      },
      insertCSS: async () => undefined,
      removeCSS: async () => undefined,
      executeScript: async () => [],
    },
  };
  return { chrome: chromeFake, log, session, registered, rules, badge, icon };
}

const settle = async () => {
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
};

async function load(f: ReturnType<typeof fakeChrome>) {
  vi.stubGlobal('chrome', f.chrome);
  vi.resetModules();
  await import('../../src/background/index');
  await settle();
  const click = (tab: { id?: number; url?: string }) => f.chrome.action.onClicked.listeners[0](tab) as Promise<void>;
  return { click };
}

const tracked = (f: ReturnType<typeof fakeChrome>) =>
  Object.keys(((f.session.ff ?? {}) as { simTabs?: Record<string, unknown> }).simTabs ?? {});

beforeEach(() => vi.unstubAllGlobals());
afterEach(() => vi.unstubAllGlobals());

describe('service worker wiring', () => {
  it('registers the page scripts before reloading the tab, and unregisters on the last close', async () => {
    const f = fakeChrome();
    const { click } = await load(f);
    expect(f.registered.size).toBe(0);
    await click({ id: 7, url: 'https://example.com/' });
    expect(f.registered.size).toBe(2);
    expect(f.log.indexOf('register')).toBeGreaterThanOrEqual(0);
    expect(f.log.indexOf('register')).toBeLessThan(f.log.indexOf('reload:7'));
    expect(f.badge[7]).toBe('');
    expect(f.icon[7]).toBe('icons/icon-close-16.png');

    await click({ id: 7, url: 'https://example.com/' });
    expect(f.registered.size).toBe(0);
    expect(tracked(f)).toEqual([]);
    expect(f.icon[7]).toBe('icons/icon-16.png');
  });

  it('does not reload and leaves nothing on when registering fails', async () => {
    const f = fakeChrome({ failRegister: true });
    const { click } = await load(f);
    await expect(click({ id: 7, url: 'https://example.com/' })).resolves.toBeUndefined();
    expect(f.log).not.toContain('reload:7');
    expect(tracked(f)).toEqual([]);
    expect(f.rules.size).toBe(0);
    expect(f.badge[7]).toBe('!');
  });

  it('a failing toolbar click resolves and marks the badge', async () => {
    const f = fakeChrome({ failSessionGet: true });
    const { click } = await load(f);
    await expect(click({ id: 7, url: 'https://example.com/' })).resolves.toBeUndefined();
    expect(f.badge[7]).toBe('!');
  });

  it('registers at worker start when tabs are already tracked', async () => {
    const f = fakeChrome();
    const first = await load(f);
    await first.click({ id: 7, url: 'https://example.com/' });
    f.registered.clear(); // as after an extension reload
    await load(f);
    expect(f.registered.size).toBe(2);
  });

  it('onReplaced disables the removed tab and unregisters when it was the last', async () => {
    const f = fakeChrome();
    const { click } = await load(f);
    await click({ id: 7, url: 'https://example.com/' });
    expect(tracked(f)).toEqual(['7']);
    f.chrome.tabs.onReplaced.listeners[0](9, 7);
    await settle();
    expect(tracked(f)).toEqual([]);
    expect(f.rules.size).toBe(0);
    expect(f.registered.size).toBe(0);
  });

  it('sim/capture captures the window of the sender tab as PNG, only while that tab is active', async () => {
    const send = (f: ReturnType<typeof fakeChrome>) =>
      new Promise((resolve) => {
        f.chrome.runtime.onMessage.listeners[0](
          { type: 'sim/capture' },
          { id: 'ext', frameId: 0, tab: { id: 7, active: true, windowId: 3 } },
          resolve,
        );
      });
    const f = fakeChrome();
    const { click } = await load(f);
    await click({ id: 7, url: 'https://example.com/' });
    await expect(send(f)).resolves.toEqual({ ok: true, dataUrl: 'data:image/png;base64,AA==' });
    expect(f.log).toContain('capture:3:png');

    const g = fakeChrome({ activeTab: false });
    const second = await load(g);
    await second.click({ id: 7, url: 'https://example.com/' });
    await expect(send(g)).resolves.toMatchObject({ ok: false });
    expect(g.log.some((l) => l.startsWith('capture'))).toBe(false);
  });
});

describe('sim/capture race', () => {
  it('discards the capture when another tab became active while it ran', async () => {
    const f = fakeChrome({ activeAfter: 8 });
    const { click } = await load(f);
    await click({ id: 7, url: 'https://example.com/' });
    const reply = await new Promise((resolve) => {
      f.chrome.runtime.onMessage.listeners[0](
        { type: 'sim/capture' },
        { id: 'ext', frameId: 0, tab: { id: 7, active: true, windowId: 3 } },
        resolve,
      );
    });
    expect(f.log).toContain('capture:3:png');
    expect(reply).toMatchObject({ ok: false });
    expect(JSON.stringify(reply)).not.toContain('data:');
  });
});
