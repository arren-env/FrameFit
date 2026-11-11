import { describe, expect, it, vi } from 'vitest';
import { createToolbar } from '../../src/overlay/toolbar';
import { initialState, reduce } from '../../src/overlay/state';
import { DESKTOP, PHONE, PREFS } from './fixtures';

const names = (el: HTMLElement) => [...el.querySelectorAll('.tools button')].map((b) => b.getAttribute('aria-label'));
const phone = () => initialState(PHONE, 'https://example.com', PREFS);

describe('createToolbar', () => {
  it('has the nine buttons in order and no video buttons', () => {
    const t = createToolbar(vi.fn(), vi.fn());
    t.update(phone());
    expect(names(t.el)).toEqual(['Close device view', 'Devices', 'Device details', 'Rotate', 'Dark appearance', 'Hide device frame', 'Zoom', 'Screenshot', 'Open in new tab']);
    expect(t.el.textContent!.toLowerCase()).not.toMatch(/video|record/);
  });

  it('disables Rotate when the device cannot rotate', () => {
    const t = createToolbar(vi.fn(), vi.fn());
    const rotate = () => t.el.querySelector<HTMLButtonElement>('[aria-label="Rotate"]')!;
    t.update(initialState(DESKTOP, 'https://example.com', PREFS));
    expect(rotate().disabled).toBe(true);
    t.update(phone());
    expect(rotate().disabled).toBe(false);
  });

  it('reflects panelOpen in aria-pressed on Devices', () => {
    const t = createToolbar(vi.fn(), vi.fn());
    const devices = () => t.el.querySelector('[aria-label="Devices"]')!;
    t.update(phone());
    expect(devices().getAttribute('aria-pressed')).toBe('false');
    t.update(reduce(phone(), { type: 'toggle-panel' }));
    expect(devices().getAttribute('aria-pressed')).toBe('true');
  });

  it('dispatches actions and calls onClose', () => {
    const dispatch = vi.fn();
    const onClose = vi.fn();
    const t = createToolbar(dispatch, onClose);
    t.update(phone());
    const click = (label: string) => t.el.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click();
    click('Close device view');
    expect(onClose).toHaveBeenCalledTimes(1);
    click('Devices');
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'toggle-panel' });
    click('Rotate');
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'rotate' });
    click('Device details');
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'toggle-popover', popover: 'info' });
  });

  it('the appearance button is a toggle that is pressed in dark and dispatches toggle-scheme', () => {
    const dispatch = vi.fn();
    const t = createToolbar(dispatch, vi.fn());
    const btn = () => t.el.querySelector<HTMLButtonElement>('[aria-label="Dark appearance"]')!;
    t.update(phone());
    expect(btn().getAttribute('aria-pressed')).toBe('false');
    expect(btn().title).toBe('Appearance: Light. Click for Dark.');
    const lightIcon = btn().innerHTML;
    btn().click();
    expect(dispatch).toHaveBeenLastCalledWith({ type: 'toggle-scheme' });
    t.update(reduce(phone(), { type: 'toggle-scheme' }));
    expect(btn().getAttribute('aria-pressed')).toBe('true');
    expect(btn().title).toBe('Appearance: Dark. Click for Light.');
    // One half-hatched icon for both; the pressed state tells them apart.
    expect(btn().innerHTML).toBe(lightIcon);
  });

  it('info popover lists device facts, the reference note and four limits', () => {
    const t = createToolbar(vi.fn(), vi.fn());
    t.update(reduce(phone(), { type: 'toggle-popover', popover: 'info' }));
    const text = t.el.querySelector('.popover')!.textContent!;
    for (const part of ['Test Phone', 'Acme', '393 × 852', '393 × 798', 'Shown for reference. Not emulated.', PHONE.userAgent]) {
      expect(text).toContain(part);
    }
    expect(t.el.querySelectorAll('.popover li')).toHaveLength(4);
  });

  it('info popover says which values are estimates, only for devices that have some', () => {
    const t = createToolbar(vi.fn(), vi.fn());
    const duo = { ...PHONE, id: 'iphone-duo-folded', name: 'iPhone Duo (folded)' };
    t.update(reduce(initialState(duo, 'https://example.com', PREFS), { type: 'toggle-popover', popover: 'info' }));
    expect(t.el.querySelector('.popover .estimate')!.textContent).toMatch(/estimate/i);
    t.update(reduce(phone(), { type: 'toggle-popover', popover: 'info' }));
    expect(t.el.querySelector('.popover .estimate')).toBeNull();
  });

  it('zoom popover offers the six options and dispatches set-zoom', () => {
    const dispatch = vi.fn();
    const t = createToolbar(dispatch, vi.fn());
    t.update(reduce(phone(), { type: 'toggle-popover', popover: 'zoom' }));
    const opts = [...t.el.querySelectorAll<HTMLButtonElement>('.opt')];
    expect(opts.map((o) => o.textContent)).toEqual(['Fit', '50%', '75%', '100%', '125%', '150%']);
    opts[1].click();
    expect(dispatch).toHaveBeenCalledWith({ type: 'set-zoom', zoom: 0.5 });
  });

  describe('Screenshot menu', () => {
    const shotBtn = (t: ReturnType<typeof createToolbar>) => t.el.querySelector<HTMLButtonElement>('.tools [aria-label="Screenshot"]')!;
    const open = () => reduce(phone(), { type: 'toggle-popover', popover: 'shot' });

    it('the button toggles the menu and reports it', () => {
      const dispatch = vi.fn();
      const t = createToolbar(dispatch, vi.fn(), vi.fn());
      t.update(phone());
      expect(shotBtn(t).getAttribute('aria-haspopup')).toBe('menu');
      expect(shotBtn(t).getAttribute('aria-expanded')).toBe('false');
      shotBtn(t).click();
      expect(dispatch).toHaveBeenLastCalledWith({ type: 'toggle-popover', popover: 'shot' });
      t.update(open());
      expect(shotBtn(t).getAttribute('aria-expanded')).toBe('true');
      expect(shotBtn(t).classList.contains('on')).toBe(true);
    });

    it('is an accessible menu with three choices and a High resolution checkbox, on by default', () => {
      const t = createToolbar(vi.fn(), vi.fn(), vi.fn());
      t.update(open());
      const menu = t.el.querySelector('.popover.shot')!;
      expect(menu.getAttribute('role')).toBe('menu');
      expect(menu.getAttribute('aria-label')).toBe('Screenshot');
      const items = [...menu.querySelectorAll('[role=menuitem]')].map((e) => e.textContent);
      expect(items).toEqual(['Device with frame (PNG)', 'Screen only (PNG)', 'Copy to clipboard']);
      const hi = menu.querySelector('[role=menuitemcheckbox]')!;
      expect(hi.textContent).toContain('High resolution');
      expect(hi.getAttribute('aria-checked')).toBe('true');
    });

    it('choices call onShot with the kind and the resolution setting', () => {
      const onShot = vi.fn();
      const t = createToolbar(vi.fn(), vi.fn(), onShot);
      t.update(open());
      const item = (i: number) => t.el.querySelectorAll<HTMLButtonElement>('.popover.shot [role=menuitem]')[i];
      item(0).click();
      expect(onShot).toHaveBeenLastCalledWith('frame', true);
      t.el.querySelector<HTMLButtonElement>('[role=menuitemcheckbox]')!.click();
      expect(t.el.querySelector('[role=menuitemcheckbox]')!.getAttribute('aria-checked')).toBe('false');
      item(1).click();
      expect(onShot).toHaveBeenLastCalledWith('screen', false);
      t.update(open());
      expect(t.el.querySelector('[role=menuitemcheckbox]')!.getAttribute('aria-checked')).toBe('false');
      item(2).click();
      expect(onShot).toHaveBeenLastCalledWith('copy', false);
    });
  });
});

describe('Open in new tab', () => {
  it('hands the current page to the caller', () => {
    const onOpenTab = vi.fn();
    const t = createToolbar(vi.fn(), vi.fn(), vi.fn(), onOpenTab);
    t.el.querySelector<HTMLButtonElement>('[aria-label="Open in new tab"]')!.click();
    expect(onOpenTab).toHaveBeenCalledTimes(1);
  });
});
