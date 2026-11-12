import { describe, expect, it, vi } from 'vitest';
import { BYPASS_LOST, bypassServiceWorkers, consentTabId, detachNotice, releaseServiceWorkers, strayTabs, type DebuggerApi } from '../../src/background/swBypass';

function fakeApi(over: Partial<DebuggerApi> = {}): DebuggerApi & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    attach: vi.fn(async () => { calls.push('attach'); }),
    detach: vi.fn(async () => { calls.push('detach'); }),
    sendCommand: vi.fn(async (_t, method) => { calls.push(method); return {}; }),
    ...over,
  };
}

describe('bypassServiceWorkers', () => {
  it('attaches to the tab and turns on the service worker bypass', async () => {
    const api = fakeApi();
    expect(await bypassServiceWorkers(api, 7)).toBe(true);
    expect(api.calls).toEqual(['attach', 'Network.enable', 'Network.setBypassServiceWorker']);
    expect(api.attach).toHaveBeenCalledWith({ tabId: 7 }, '1.3');
    expect(api.sendCommand).toHaveBeenLastCalledWith({ tabId: 7 }, 'Network.setBypassServiceWorker', { bypass: true });
  });

  it('reuses a session this extension already holds when attaching again fails', async () => {
    const api = fakeApi({ attach: vi.fn(async () => { throw new Error('Another debugger is already attached'); }) });
    expect(await bypassServiceWorkers(api, 7)).toBe(true);
    expect(api.sendCommand).toHaveBeenLastCalledWith({ tabId: 7 }, 'Network.setBypassServiceWorker', { bypass: true });
  });

  it('reports false, and leaves another client alone, when neither attaching nor commands work', async () => {
    const api = fakeApi({
      attach: vi.fn(async () => { throw new Error('Cannot access a chrome:// URL'); }),
      sendCommand: vi.fn(async () => { throw new Error('Debugger is not attached'); }),
    });
    expect(await bypassServiceWorkers(api, 7)).toBe(false);
    expect(api.detach).not.toHaveBeenCalled();
  });

  it('detaches again when a command fails', async () => {
    const api = fakeApi({ sendCommand: vi.fn(async () => { throw new Error('no'); }) });
    expect(await bypassServiceWorkers(api, 7)).toBe(false);
    expect(api.detach).toHaveBeenCalledWith({ tabId: 7 });
  });
});

describe('releaseServiceWorkers', () => {
  it('ignores a tab that is not attached', async () => {
    const api = fakeApi({ detach: vi.fn(async () => { throw new Error('Debugger is not attached'); }) });
    await expect(releaseServiceWorkers(api, 7)).resolves.toBeUndefined();
  });
});

describe('detachNotice', () => {
  it('says nothing when the tab closed', () => {
    expect(detachNotice('target_closed')).toBeNull();
  });
  it('explains a cancelled debugging bar or a DevTools takeover', () => {
    expect(detachNotice('canceled_by_user')).toBe(BYPASS_LOST);
    expect(detachNotice('replaced_with_devtools')).toBe(BYPASS_LOST);
    expect(detachNotice(undefined)).toBe(BYPASS_LOST);
  });
});

describe('strayTabs', () => {
  it('lists attached tabs that are not simulated', () => {
    const targets = [
      { tabId: 1, attached: true },
      { tabId: 2, attached: true },
      { tabId: 3, attached: false },
      { attached: true, type: 'worker' },
    ];
    expect(strayTabs(targets, new Set([2]))).toEqual([1]);
  });
});

describe('consentTabId', () => {
  it('reads the tab id from the consent page address', () => {
    expect(consentTabId('?tab=42')).toBe(42);
  });
  it.each(['', '?tab=', '?tab=-1', '?tab=1.5', '?tab=abc', '?tab=12345678901', '?other=1'])('rejects %j', (search) => {
    expect(consentTabId(search)).toBeNull();
  });
});
