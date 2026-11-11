import { describe, expect, it } from 'vitest';
import {
  amISimReply, CONTENT_SCRIPTS, disable, enable, enableIfTracked, entryFor, exitTarget, readState, reconcile, scriptsWanted, setLastUrl,
  sweepOrphanRules, syncContentScripts, type Deps, type SessionState,
} from '../../src/background/lifecycle';
import type { Device } from '../../src/devices/types';

const device = (id: string): Device => ({
  id, name: id, brand: 'B', category: 'phone', platform: 'ios', width: 390, height: 844, pixelRatio: 3,
  userAgent: 'UA-' + id, frame: { family: 'iphone', style: 'island', radius: 40, bezel: 12, statusBar: 47 }, year: 2024,
  source: 'https://example.com',
});
const d1 = device('d1');
const d2 = device('d2');

type Call = { addRules?: { id: number; condition: { tabIds?: number[] } }[]; removeRuleIds?: number[] };

type LiveRule = { id: number; condition: { tabIds?: number[] } };

function fake(initial?: unknown, opts: { failRules?: boolean; live?: LiveRule[]; registered?: string[] } = {}) {
  let stored: unknown = initial;
  const calls: Call[] = [];
  const registered = new Map<string, chrome.scripting.RegisteredContentScript>();
  for (const id of opts.registered ?? []) registered.set(id, { id, js: ['x.js'] });
  const scriptCalls: string[] = [];
  const deps: Deps = {
    async getRegisteredContentScripts(filter) {
      return [...registered.values()].filter((s) => !filter?.ids || filter.ids.includes(s.id));
    },
    async registerContentScripts(scripts) {
      for (const s of scripts) {
        if (registered.has(s.id)) throw new Error(`Duplicate script ID '${s.id}'`);
      }
      for (const s of scripts) registered.set(s.id, s);
      scriptCalls.push('register:' + scripts.map((s) => s.id).join(','));
    },
    async unregisterContentScripts(filter) {
      const ids = filter?.ids ?? [...registered.keys()];
      for (const id of ids) registered.delete(id);
      scriptCalls.push('unregister:' + ids.join(','));
    },
    async updateSessionRules(o) {
      if (opts.failRules) throw new Error('rules failed');
      calls.push(o as Call);
    },
    async getSessionRules() { return (opts.live ?? []) as chrome.declarativeNetRequest.Rule[]; },
    async getState() { return stored as Partial<SessionState> | undefined; },
    async setState(s) { stored = JSON.parse(JSON.stringify(s)); },
  };
  return { deps, calls, stored: () => stored, registered, scriptCalls };
}

describe('lifecycle', () => {
  it('enable on empty state allocates base 1 and tab-scoped rules', async () => {
    const f = fake();
    await enable(f.deps, 7, d1);
    expect(f.stored()).toEqual({ simTabs: { '7': { base: 1, device: d1 } }, nextBase: 5 });
    const add = f.calls[0].addRules!;
    expect(add.map((r) => r.id)).toEqual([1, 2, 3, 4]);
    for (const r of add) expect(r.condition.tabIds).toEqual([7]);
  });

  it('enable again keeps base, replaces rules and device', async () => {
    const f = fake();
    await enable(f.deps, 7, d1);
    await enable(f.deps, 7, d2);
    expect(f.stored()).toEqual({ simTabs: { '7': { base: 1, device: d2 } }, nextBase: 5 });
    expect(f.calls[1].removeRuleIds).toEqual([1, 2, 3, 4]);
    expect(f.calls[1].addRules!.map((r) => r.id)).toEqual([1, 2, 3, 4]);
  });

  it('next tab gets the next base; large tab ids give small rule ids', async () => {
    const f = fake();
    await enable(f.deps, 7, d1);
    await enable(f.deps, 8, d1);
    expect((await readState(f.deps)).simTabs['8'].base).toBe(5);
    await enable(f.deps, 1674801485, d1);
    const ids = f.calls[2].addRules!.map((r) => r.id);
    expect(Math.max(...ids)).toBe(12);
    expect(f.calls[2].addRules![0].condition.tabIds).toEqual([1674801485]);
  });

  it('disable removes rules and leaves other tabs; unknown tab is a no-op', async () => {
    const f = fake();
    await enable(f.deps, 7, d1);
    await enable(f.deps, 8, d1);
    const before = f.calls.length;
    expect(await disable(f.deps, 7)).toBe(true);
    expect(f.calls[before].removeRuleIds).toEqual([1, 2, 3, 4]);
    expect(Object.keys((await readState(f.deps)).simTabs)).toEqual(['8']);
    const n = f.calls.length;
    expect(await disable(f.deps, 99)).toBe(false);
    expect(f.calls.length).toBe(n);
  });

  it('works after a restart with no prior enable in this instance', async () => {
    const f = fake({ simTabs: { '7': { base: 1, device: d1 } }, nextBase: 5 });
    expect(await entryFor(f.deps, 7)).toEqual({ base: 1, device: d1 });
    expect(await entryFor(f.deps, 8)).toBeNull();
    expect(await disable(f.deps, 7)).toBe(true);
    expect(f.calls[0].removeRuleIds).toEqual([1, 2, 3, 4]);
  });

  it('readState tolerates missing and garbage', async () => {
    for (const v of [undefined, {}, { simTabs: 'x', nextBase: 'y' }]) {
      expect(await readState(fake(v).deps)).toEqual({ simTabs: {}, nextBase: 1 });
    }
  });

  it('reconcile removes tracked tabs that are not live', async () => {
    const f = fake();
    await enable(f.deps, 7, d1);
    await enable(f.deps, 8, d1);
    expect(await reconcile(f.deps, [8])).toEqual([7]);
    expect(Object.keys((await readState(f.deps)).simTabs)).toEqual(['8']);
  });

  it('drops the rules when saving state fails for a new tab', async () => {
    const f = fake();
    f.deps.setState = async () => { throw new Error('storage failed'); };
    await expect(enable(f.deps, 7, d1)).rejects.toThrow('storage failed');
    expect(f.calls[1].removeRuleIds).toEqual([1, 2, 3, 4]);
    expect(await entryFor(f.deps, 7)).toBeNull();
  });

  it('restores the previous device rules when saving a device change fails', async () => {
    const f = fake();
    await enable(f.deps, 7, d1);
    f.deps.setState = async () => { throw new Error('storage failed'); };
    await expect(enable(f.deps, 7, d2)).rejects.toThrow('storage failed');
    expect((await entryFor(f.deps, 7))?.device).toEqual(d1);
    const restored = f.calls[2].addRules as { action?: { requestHeaders?: { value?: string }[] } }[];
    expect(restored[2].action?.requestHeaders?.[0].value).toBe('UA-d1');
  });

  it('enableIfTracked switches the device of a tracked tab only', async () => {
    const f = fake();
    expect(await enableIfTracked(f.deps, 7, d1)).toBe(false);
    expect(await entryFor(f.deps, 7)).toBeNull();
    expect(f.calls).toHaveLength(0);
    await enable(f.deps, 7, d1);
    expect(await enableIfTracked(f.deps, 7, d2)).toBe(true);
    expect((await entryFor(f.deps, 7))?.device).toEqual(d2);
  });

  it('enableIfTracked queued behind a disable does not re-track the tab', async () => {
    const f = fake();
    await enable(f.deps, 7, d1);
    const off = disable(f.deps, 7);
    const on = enableIfTracked(f.deps, 7, d2);
    expect(await off).toBe(true);
    expect(await on).toBe(false);
    expect(await entryFor(f.deps, 7)).toBeNull();
  });

  it('does not track a new tab if updateSessionRules rejects', async () => {
    const f = fake(undefined, { failRules: true });
    await expect(enable(f.deps, 7, d1)).rejects.toThrow('rules failed');
    expect(await entryFor(f.deps, 7)).toBeNull();
    expect((await readState(f.deps)).nextBase).toBe(1);
  });

  describe('sweepOrphanRules', () => {
    const rule = (id: number, tabIds?: number[]): LiveRule => ({ id, condition: tabIds ? { tabIds } : {} });
    const state = { simTabs: { '7': { base: 1, device: d1 }, '8': { base: 5, device: d1 } }, nextBase: 9 };

    it('keeps rules inside a tracked range for that tab and removes the rest', async () => {
      const live = [
        rule(1, [7]), rule(4, [7]), rule(5, [8]), rule(8, [8]), // owned
        rule(9, [7]), // outside every range
        rule(2, [99]), // in 7's range, untracked tab
        rule(6, [7]), // in 8's range, wrong tab
        rule(3), // no tabIds
        rule(12, [42]), // nothing tracked
      ];
      const f = fake(state, { live });
      expect((await sweepOrphanRules(f.deps)).sort((a, b) => a - b)).toEqual([2, 3, 6, 9, 12]);
      expect(f.calls).toHaveLength(1);
      expect([...f.calls[0].removeRuleIds!].sort((a, b) => a - b)).toEqual([2, 3, 6, 9, 12]);
      expect(f.calls[0].addRules).toBeUndefined();
    });

    it('removes every rule when nothing is tracked', async () => {
      const f = fake(undefined, { live: [rule(1, [7]), rule(2, [7])] });
      expect(await sweepOrphanRules(f.deps)).toEqual([1, 2]);
    });

    it('makes no call when there are no orphans', async () => {
      const f = fake(state, { live: [rule(1, [7])] });
      expect(await sweepOrphanRules(f.deps)).toEqual([]);
      expect(f.calls).toHaveLength(0);
    });

    it('does not remove rules that enable added just before it', async () => {
      const f = fake();
      const live: LiveRule[] = [];
      f.deps.getSessionRules = async () => live as chrome.declarativeNetRequest.Rule[];
      const inner = f.deps.updateSessionRules;
      f.deps.updateSessionRules = async (o) => {
        await inner(o);
        for (const r of o.addRules ?? []) live.push(r as LiveRule);
      };
      const e = enable(f.deps, 7, d1);
      const s = sweepOrphanRules(f.deps);
      await e;
      expect(await s).toEqual([]);
    });
  });

  describe('lastUrl', () => {
    it('stores a simulable top URL for a tracked tab', async () => {
      const f = fake();
      await enable(f.deps, 7, d1);
      expect(await setLastUrl(f.deps, 7, 'https://example.com/b')).toBe(true);
      expect((await entryFor(f.deps, 7))?.lastUrl).toBe('https://example.com/b');
    });

    it('ignores untracked tabs and non-simulable URLs', async () => {
      const f = fake();
      await enable(f.deps, 7, d1);
      expect(await setLastUrl(f.deps, 8, 'https://example.com/')).toBe(false);
      expect(await setLastUrl(f.deps, 7, 'chrome://settings')).toBe(false);
      expect(await setLastUrl(f.deps, 7, 'https://chromewebstore.google.com/x')).toBe(false);
      expect((await entryFor(f.deps, 7))?.lastUrl).toBeUndefined();
      expect(await entryFor(f.deps, 8)).toBeNull();
    });

    it('survives a device change', async () => {
      const f = fake();
      await enable(f.deps, 7, d1);
      await setLastUrl(f.deps, 7, 'https://example.com/c');
      await enable(f.deps, 7, d2);
      expect(await entryFor(f.deps, 7)).toEqual({ base: 1, device: d2, lastUrl: 'https://example.com/c' });
    });

    it('readState keeps the entry but drops a missing or invalid lastUrl', async () => {
      for (const lastUrl of [42, 'chrome://x', 'not a url', null]) {
        const st = await readState(fake({ simTabs: { '7': { base: 1, device: d1, lastUrl } }, nextBase: 5 }).deps);
        expect(st.simTabs['7']).toEqual({ base: 1, device: d1 });
      }
      const ok = await readState(fake({ simTabs: { '7': { base: 1, device: d1, lastUrl: 'http://x.test/' } } }).deps);
      expect(ok.simTabs['7'].lastUrl).toBe('http://x.test/');
    });

    it('exitTarget prefers lastUrl, then a simulable message url, else null (reload)', () => {
      const e = { base: 1, device: d1 };
      expect(exitTarget({ ...e, lastUrl: 'https://a.test/' }, 'https://b.test/')).toBe('https://a.test/');
      expect(exitTarget(e, 'https://b.test/')).toBe('https://b.test/');
      expect(exitTarget(e, 'javascript:alert(1)')).toBeNull();
      expect(exitTarget(e)).toBeNull();
      expect(exitTarget({ ...e, lastUrl: 'https://a.test/' })).toBe('https://a.test/');
    });
  });

  describe('amISimReply', () => {
    it('reports sim and touch from the tracked device category', () => {
      expect(amISimReply(null)).toEqual({ sim: false, touch: false });
      for (const category of ['phone', 'tablet', 'watch'] as const) {
        expect(amISimReply({ base: 1, device: { ...d1, category } })).toEqual({ sim: true, touch: true });
      }
      expect(amISimReply({ base: 1, device: { ...d1, category: 'desktop' } })).toEqual({ sim: true, touch: false });
    });
  });
  describe('content scripts', () => {
    it('scriptsWanted is true only while a tab is tracked', () => {
      expect(scriptsWanted(0)).toBe(false);
      expect(scriptsWanted(1)).toBe(true);
      expect(scriptsWanted(3)).toBe(true);
    });

    it('declares both scripts at document_start in all http(s) frames, MAIN world for main-world.js, not persisted', () => {
      const byId = Object.fromEntries(CONTENT_SCRIPTS.map((s) => [s.id, s]));
      expect(Object.keys(byId).sort()).toEqual(['framefit-frame', 'framefit-main']);
      for (const s of CONTENT_SCRIPTS) {
        expect(s.matches).toEqual(['http://*/*', 'https://*/*']);
        expect(s.allFrames).toBe(true);
        expect(s.runAt).toBe('document_start');
        expect(s.persistAcrossSessions).toBe(false);
      }
      expect(byId['framefit-main'].js).toEqual(['main-world.js']);
      expect(byId['framefit-main'].world).toBe('MAIN');
      expect(byId['framefit-frame'].js).toEqual(['frame.js']);
      expect(byId['framefit-frame'].world).toBeUndefined();
    });

    it('registers on the first enable and does not register twice', async () => {
      const f = fake();
      await syncContentScripts(f.deps);
      expect(f.scriptCalls).toEqual([]);
      await enable(f.deps, 7, d1);
      await syncContentScripts(f.deps);
      expect(f.scriptCalls).toEqual(['register:framefit-main,framefit-frame']);
      await enable(f.deps, 8, d1);
      await syncContentScripts(f.deps);
      await enable(f.deps, 7, d2);
      await syncContentScripts(f.deps);
      expect(f.scriptCalls).toHaveLength(1);
      expect([...f.registered.keys()].sort()).toEqual(['framefit-frame', 'framefit-main']);
    });

    it('concurrent syncs register once', async () => {
      const f = fake();
      await enable(f.deps, 7, d1);
      await Promise.all([syncContentScripts(f.deps), syncContentScripts(f.deps)]);
      expect(f.scriptCalls).toEqual(['register:framefit-main,framefit-frame']);
    });

    it('unregisters only when the last tracked tab is disabled', async () => {
      const f = fake();
      await enable(f.deps, 7, d1);
      await enable(f.deps, 8, d1);
      await syncContentScripts(f.deps);
      await disable(f.deps, 7);
      await syncContentScripts(f.deps);
      expect(f.registered.size).toBe(2);
      await disable(f.deps, 8);
      await syncContentScripts(f.deps);
      expect(f.registered.size).toBe(0);
      expect(f.scriptCalls.at(-1)).toBe('unregister:framefit-main,framefit-frame');
      await syncContentScripts(f.deps);
      expect(f.scriptCalls).toHaveLength(2);
    });

    it('at worker start registers what is missing when tabs are tracked', async () => {
      const f = fake({ simTabs: { '7': { base: 1, device: d1 } }, nextBase: 5 }, { registered: ['framefit-main'] });
      await syncContentScripts(f.deps);
      expect(f.scriptCalls).toEqual(['register:framefit-frame']);
      expect(f.registered.size).toBe(2);
    });

    it('at worker start removes leftovers when nothing is tracked', async () => {
      const f = fake(undefined, { registered: ['framefit-frame'] });
      await syncContentScripts(f.deps);
      expect(f.scriptCalls).toEqual(['unregister:framefit-frame']);
    });

    it('reconcile that drops the last tab leads to unregistering', async () => {
      const f = fake();
      await enable(f.deps, 7, d1);
      await syncContentScripts(f.deps);
      await reconcile(f.deps, []);
      await syncContentScripts(f.deps);
      expect(f.registered.size).toBe(0);
    });
  });
});
