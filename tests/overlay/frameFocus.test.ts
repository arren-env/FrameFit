import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { watchFrameFocus } from '../../src/overlay/frameFocus';

describe('watchFrameFocus', () => {
  let host: HTMLDivElement;
  let root: ShadowRoot;
  let iframe: HTMLIFrameElement;
  let button: HTMLButtonElement;
  let outside: HTMLButtonElement;
  let onFrameFocus: ReturnType<typeof vi.fn<() => void>>;
  let stop: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    host = document.createElement('div');
    root = host.attachShadow({ mode: 'closed' });
    iframe = document.createElement('iframe');
    button = document.createElement('button');
    root.append(button, iframe);
    outside = document.createElement('button');
    document.body.append(host, outside);
    onFrameFocus = vi.fn<() => void>();
    stop = watchFrameFocus(window, host, root, onFrameFocus);
  });

  afterEach(() => {
    stop();
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it('fires when the window blurs because focus moved into the framed page', () => {
    iframe.focus();
    expect(document.activeElement).toBe(host);
    window.dispatchEvent(new Event('blur'));
    vi.runAllTimers();
    expect(onFrameFocus).toHaveBeenCalledTimes(1);
  });

  it('does not fire when focus is on an overlay control (for example the window lost focus to another app)', () => {
    button.focus();
    expect(document.activeElement).toBe(host);
    window.dispatchEvent(new Event('blur'));
    vi.runAllTimers();
    expect(onFrameFocus).not.toHaveBeenCalled();
  });

  it('does not fire when focus is outside the host', () => {
    outside.focus();
    window.dispatchEvent(new Event('blur'));
    vi.runAllTimers();
    expect(onFrameFocus).not.toHaveBeenCalled();
  });

  it('stops after the returned function is called', () => {
    stop();
    iframe.focus();
    window.dispatchEvent(new Event('blur'));
    vi.runAllTimers();
    expect(onFrameFocus).not.toHaveBeenCalled();
  });
});
