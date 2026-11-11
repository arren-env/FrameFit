import { afterEach, describe, expect, it, vi } from 'vitest';
import { bufferAsks } from '../../src/content/asks';

const ASK = { ask: true };
const isAsk = (d: unknown): boolean => d === ASK;

function child(): Window {
  const f = document.createElement('iframe');
  document.body.append(f);
  return f.contentWindow!;
}
const ask = (source: Window, data: unknown = ASK): void => {
  window.dispatchEvent(new MessageEvent('message', { data, source }));
};

afterEach(() => document.body.replaceChildren());

describe('bufferAsks', () => {
  it('holds asks until the answer, then answers them and later ones', () => {
    const asks = bufferAsks(window, isAsk);
    const a = child();
    ask(a);
    ask(a);
    const tell = vi.fn();
    asks.answer(tell);
    expect(tell.mock.calls).toEqual([[a]]); // one ask per frame while waiting
    const b = child();
    ask(b);
    expect(tell).toHaveBeenLastCalledWith(b);
    expect(tell).toHaveBeenCalledTimes(2);
  });

  it('ignores other messages', () => {
    const asks = bufferAsks(window, isAsk);
    ask(child(), 'hello');
    const tell = vi.fn();
    asks.answer(tell);
    expect(tell).not.toHaveBeenCalled();
  });

  it('stops listening once dropped, keeping no frames', () => {
    const asks = bufferAsks(window, isAsk);
    ask(child());
    asks.drop();
    ask(child());
    const tell = vi.fn();
    asks.answer(tell);
    expect(tell).not.toHaveBeenCalled();
  });
});
