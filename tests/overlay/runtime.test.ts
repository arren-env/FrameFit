import { describe, expect, it, vi } from 'vitest';
import { closeView, createCloser, exitFallback, recheckOnRestore, safeSend, stopThenTakeOver } from '../../src/overlay/runtime';

describe('safeSend', () => {
  it('resolves to null and runs onFail once when sendMessage throws', async () => {
    const onFail = vi.fn();
    const r = await safeSend({ type: 'x' }, onFail, () => Promise.reject(new Error('Extension context invalidated.')));
    expect(r).toBeNull();
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it('also handles a synchronous throw', async () => {
    const onFail = vi.fn();
    const r = await safeSend({ type: 'x' }, onFail, () => {
      throw new Error('boom');
    });
    expect(r).toBeNull();
    expect(onFail).toHaveBeenCalledTimes(1);
  });

  it('returns the reply and does not run onFail on success', async () => {
    const onFail = vi.fn();
    expect(await safeSend({ type: 'x' }, onFail, async () => ({ ok: true }))).toEqual({ ok: true });
    expect(onFail).not.toHaveBeenCalled();
  });

  it('an undefined reply is null without failure', async () => {
    const onFail = vi.fn();
    expect(await safeSend({ type: 'x' }, onFail, async () => undefined)).toBeNull();
    expect(onFail).not.toHaveBeenCalled();
  });

  it('runs onFail when the extension context is gone (no chrome.runtime.id)', async () => {
    const onFail = vi.fn();
    expect(await safeSend({ type: 'x' }, onFail)).toBeNull();
    expect(onFail).toHaveBeenCalledTimes(1);
  });
});

describe('exitFallback', () => {
  const loc = () => ({ assign: vi.fn(), reload: vi.fn() });

  it.each(['https://example.com/a?b#c', 'http://localhost:5173/'])('assigns http(s) URL %s', (url) => {
    const l = loc();
    exitFallback(url, l);
    expect(l.assign).toHaveBeenCalledWith(url);
    expect(l.reload).not.toHaveBeenCalled();
  });

  it.each(['javascript:alert(1)', 'chrome://settings', 'data:text/html,x', 'not a url', ''])('reloads for %s', (url) => {
    const l = loc();
    exitFallback(url, l);
    expect(l.reload).toHaveBeenCalledTimes(1);
    expect(l.assign).not.toHaveBeenCalled();
  });
});

describe('closeView', () => {
  const loc = () => ({ assign: vi.fn(), reload: vi.fn() });
  const URL_A = 'https://example.com/a';

  it('does nothing more when the worker confirms', async () => {
    const l = loc();
    await closeView(URL_A, l, async () => ({ ok: true }));
    expect(l.assign).not.toHaveBeenCalled();
    expect(l.reload).not.toHaveBeenCalled();
  });

  it.each([null, undefined])('falls back when the worker replies %s (tab not tracked)', async (reply) => {
    const l = loc();
    await closeView(URL_A, l, async () => reply);
    expect(l.assign).toHaveBeenCalledTimes(1);
    expect(l.assign).toHaveBeenCalledWith(URL_A);
  });

  it('falls back once when sending throws', async () => {
    const l = loc();
    await closeView(URL_A, l, () => Promise.reject(new Error('gone')));
    expect(l.assign).toHaveBeenCalledTimes(1);
  });

  it('sends sim/exit with the url', async () => {
    const send = vi.fn(async () => ({ ok: true }));
    await closeView(URL_A, loc(), send);
    expect(send).toHaveBeenCalledWith({ type: 'sim/exit', url: URL_A });
  });
});

describe('createCloser', () => {
  it('ignores a second Close while the first is in flight or done', async () => {
    const l = { assign: vi.fn(), reload: vi.fn() };
    let resolve: (v: unknown) => void = () => undefined;
    const send = vi.fn(() => new Promise((r) => (resolve = r)));
    const close = createCloser(l, send);
    const first = close('https://example.com/a');
    const second = close('https://example.com/a');
    resolve(undefined); // tab not tracked: the first Close falls back
    await Promise.all([first, second]);
    await close('https://example.com/a');
    expect(send).toHaveBeenCalledTimes(1);
    expect(l.assign).toHaveBeenCalledTimes(1);
  });
});

describe('recheckOnRestore', () => {
  it('ignores a normal pageshow', async () => {
    const send = vi.fn();
    const reload = vi.fn();
    await recheckOnRestore({ persisted: false }, reload, send);
    expect(send).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it.each([null, undefined, {}, { device: null }])('reloads a page restored from the back/forward cache when hello returns %j', async (reply) => {
    const reload = vi.fn();
    const send = vi.fn(async () => reply);
    await recheckOnRestore({ persisted: true }, reload, send);
    expect(send).toHaveBeenCalledWith({ type: 'sim/hello' });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('reloads when the extension cannot be reached', async () => {
    const reload = vi.fn();
    await recheckOnRestore({ persisted: true }, reload, () => Promise.reject(new Error('gone')));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('keeps the view when the tab still has a device', async () => {
    const reload = vi.fn();
    await recheckOnRestore({ persisted: true }, reload, async () => ({ device: { id: 'x' } }));
    expect(reload).not.toHaveBeenCalled();
  });
});

describe('stopThenTakeOver', () => {
  it('stops loading before taking over a loaded document', () => {
    const order: string[] = [];
    const win = { stop: () => order.push('stop') };
    const doc = { readyState: 'complete', addEventListener: vi.fn() };
    stopThenTakeOver(win, doc, () => order.push('take'));
    expect(order).toEqual(['stop', 'take']);
    expect(doc.addEventListener).not.toHaveBeenCalled();
  });

  it('takes over at once when stop ends parsing', () => {
    const doc = { readyState: 'loading' as DocumentReadyState, addEventListener: vi.fn() };
    const take = vi.fn();
    stopThenTakeOver({ stop: () => void (doc.readyState = 'complete') }, doc, take);
    expect(take).toHaveBeenCalledTimes(1);
  });

  it('waits for DOMContentLoaded if the document is still loading after stop', () => {
    const doc = { readyState: 'loading', addEventListener: vi.fn() };
    const take = vi.fn();
    stopThenTakeOver({ stop: () => undefined }, doc, take);
    expect(take).not.toHaveBeenCalled();
    expect(doc.addEventListener).toHaveBeenCalledWith('DOMContentLoaded', take, { once: true });
  });

  it('still takes over if stop throws', () => {
    const take = vi.fn();
    stopThenTakeOver({ stop: () => { throw new Error('x'); } }, { readyState: 'interactive', addEventListener: vi.fn() }, take);
    expect(take).toHaveBeenCalledTimes(1);
  });
});
