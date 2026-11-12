import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStage, LOAD_GRACE_MS } from '../../src/overlay/stage';
import { initialState } from '../../src/overlay/state';
import { PHONE, PREFS } from './fixtures';

// Chrome's error page is opaque to the overlay, so reading its location throws, exactly as a
// healthy cross-origin page does. What tells them apart: a real page's content script reports
// in after it loads (frame/navigated); an error page runs no content scripts.
const mk = (bypass: { request: () => void; controlled: () => boolean } | null = null) => {
  const stage = createStage(vi.fn(), vi.fn(), undefined, bypass);
  document.body.append(stage.el);
  stage.update(initialState(PHONE, 'https://example.com/a', PREFS), { width: 1200, height: 900 });
  const iframe = stage.frame();
  Object.defineProperty(iframe, 'contentWindow', {
    configurable: true,
    get: () => ({ get location(): never { throw new DOMException('Blocked a frame', 'SecurityError'); } }),
  });
  const banner = stage.el.querySelector<HTMLElement>('.frame-fail')!;
  return { stage, iframe, banner };
};

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('load failure banner', () => {
  it('shows when an unreadable frame never reports in', () => {
    vi.useFakeTimers();
    const { iframe, banner } = mk();
    iframe.dispatchEvent(new Event('load'));
    expect(banner.hidden).toBe(true); // not before the grace period
    vi.advanceTimersByTime(LOAD_GRACE_MS);
    expect(banner.hidden).toBe(false);
  });

  it('stays hidden when the page reports in after loading', () => {
    vi.useFakeTimers();
    const { stage, iframe, banner } = mk();
    iframe.dispatchEvent(new Event('load'));
    stage.pageArrived();
    vi.advanceTimersByTime(LOAD_GRACE_MS);
    expect(banner.hidden).toBe(true);
  });

  it('hides again if a slow page reports in late', () => {
    vi.useFakeTimers();
    const { stage, iframe, banner } = mk();
    iframe.dispatchEvent(new Event('load'));
    vi.advanceTimersByTime(LOAD_GRACE_MS);
    stage.pageArrived();
    expect(banner.hidden).toBe(true);
  });

  it('offers to skip the service worker only when one answers the page', () => {
    vi.useFakeTimers();
    const request = vi.fn();
    let controlled = true;
    const { iframe, banner } = mk({ request, controlled: () => controlled });
    const offer = () => [...banner.querySelectorAll('button')].find((b) => b.textContent === 'Load without the service worker')!;
    iframe.dispatchEvent(new Event('load'));
    vi.advanceTimersByTime(LOAD_GRACE_MS);
    expect(offer().hidden).toBe(false);
    offer().click();
    expect(request).toHaveBeenCalledOnce();
    controlled = false;
    iframe.dispatchEvent(new Event('load'));
    vi.advanceTimersByTime(LOAD_GRACE_MS);
    expect(offer().hidden).toBe(true);
  });

  it('never offers it without a way to ask', () => {
    vi.useFakeTimers();
    const { iframe, banner } = mk(null);
    iframe.dispatchEvent(new Event('load'));
    vi.advanceTimersByTime(LOAD_GRACE_MS);
    const offer = [...banner.querySelectorAll('button')].find((b) => b.textContent === 'Load without the service worker')!;
    expect(offer.hidden).toBe(true);
  });
});
