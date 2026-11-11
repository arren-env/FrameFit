import { afterEach, describe, expect, it, vi } from 'vitest';
import { pageViewport } from '../../src/sim/geometry';
import { createStage } from '../../src/overlay/stage';
import { createToolbar } from '../../src/overlay/toolbar';
import { initialState, reduce } from '../../src/overlay/state';
import { PHONE, PREFS } from './fixtures';

// Frameless: only the page's viewport, at the same size as inside the frame, so the page lays
// out the same and can be viewed at 100% without the body's padding.
afterEach(() => document.body.replaceChildren());

describe('frameless state', () => {
  it('starts from the saved preference and toggles', () => {
    expect(initialState(PHONE, 'https://a.test/', PREFS).frameless).toBe(false);
    const on = initialState(PHONE, 'https://a.test/', { ...PREFS, frameless: true });
    expect(on.frameless).toBe(true);
    expect(reduce(on, { type: 'toggle-frame' }).frameless).toBe(false);
  });
});

describe('frameless stage', () => {
  const mk = () => {
    const stage = createStage(vi.fn(), vi.fn());
    document.body.append(stage.el);
    return stage;
  };

  it('shows just the viewport: no body, no platform bars, square corners', () => {
    const stage = mk();
    const s = { ...initialState(PHONE, 'https://a.test/', PREFS), frameless: true, zoom: 1 as const };
    stage.update(s, { width: 1200, height: 900 });
    const vp = pageViewport(PHONE, 'portrait');
    const device = stage.el.querySelector<HTMLElement>('.device')!;
    expect(device.classList.contains('frameless')).toBe(true);
    expect([device.style.width, device.style.height]).toEqual([`${vp.width}px`, `${vp.height}px`]);
    const screen = stage.el.querySelector<HTMLElement>('.screen')!;
    expect([screen.style.left, screen.style.top, screen.style.borderRadius]).toEqual(['0px', '0px', '0px']);
    expect(screen.querySelector('.status, .safari, .home-ind')).toBeNull();
    expect(stage.frame().style.width).toBe(`${vp.width}px`);
    expect(stage.shotParts().svgs).toEqual([]);
  });

  it('turning the frame back on restores the body and the bars', () => {
    const stage = mk();
    const s = initialState(PHONE, 'https://a.test/', PREFS);
    stage.update({ ...s, frameless: true }, { width: 1200, height: 900 });
    stage.update(s, { width: 1200, height: 900 });
    expect(stage.el.querySelector('.device')!.classList.contains('frameless')).toBe(false);
    expect(stage.el.querySelector('.screen .safari')).not.toBeNull();
    expect(stage.shotParts().svgs.length).toBeGreaterThan(0);
  });
});

describe('frame toggle button', () => {
  it('is pressed while frameless and dispatches toggle-frame', () => {
    const dispatch = vi.fn();
    const t = createToolbar(dispatch, vi.fn());
    t.update({ ...initialState(PHONE, 'https://a.test/', PREFS), frameless: true });
    const btn = t.el.querySelector<HTMLButtonElement>('[aria-label="Hide device frame"]')!;
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    btn.click();
    expect(dispatch).toHaveBeenCalledWith({ type: 'toggle-frame' });
  });
});
