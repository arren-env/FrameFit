import { describe, expect, it, vi } from 'vitest';
import { overlayKeyHandler } from '../../src/overlay/keys';

const handlers = () => ({ escape: vi.fn(), rotate: vi.fn(), close: vi.fn() });
// jsdom cannot make a trusted event, so a trusted one is a plain object with the same fields.
const trusted = (init: KeyboardEventInit) =>
  ({ isTrusted: true, key: '', code: '', altKey: false, preventDefault: vi.fn(), ...init }) as unknown as KeyboardEvent;

describe('overlayKeyHandler', () => {
  it('ignores synthetic (untrusted) keyboard events from page script', () => {
    const h = handlers();
    window.addEventListener('keydown', overlayKeyHandler(h));
    for (const init of [{ key: 'x', code: 'KeyX', altKey: true }, { key: 'r', code: 'KeyR', altKey: true }, { key: 'Escape' }]) {
      const e = new KeyboardEvent('keydown', init);
      expect(e.isTrusted).toBe(false);
      window.dispatchEvent(e);
    }
    expect(h.close).not.toHaveBeenCalled();
    expect(h.rotate).not.toHaveBeenCalled();
    expect(h.escape).not.toHaveBeenCalled();
  });

  it('acts on trusted Alt+X, Alt+R and Escape', () => {
    const h = handlers();
    const on = overlayKeyHandler(h);
    const x = trusted({ key: 'x', code: 'KeyX', altKey: true });
    on(x);
    expect(h.close).toHaveBeenCalledTimes(1);
    expect(x.preventDefault).toHaveBeenCalled();
    on(trusted({ key: 'r', code: 'KeyR', altKey: true }));
    expect(h.rotate).toHaveBeenCalledTimes(1);
    on(trusted({ key: 'Escape' }));
    expect(h.escape).toHaveBeenCalledTimes(1);
    on(trusted({ key: 'x', code: 'KeyX' }));
    expect(h.close).toHaveBeenCalledTimes(1);
  });
});
