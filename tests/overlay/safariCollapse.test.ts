import { afterEach, describe, expect, it, vi } from 'vitest';
import { initialState, reduce, type Action } from '../../src/overlay/state';
import { createStage } from '../../src/overlay/stage';
import { CSS } from '../../src/overlay/styles';
import type { Device } from '../../src/devices/types';
import { DESKTOP, PHONE, PREFS } from './fixtures';

const ANDROID: Device = { ...PHONE, id: 'a', platform: 'android', width: 412, height: 891, frame: { family: 'galaxy-s', style: 'punch-hole', radius: 26, bezel: 10, statusBar: 36 } };
const IPAD: Device = { ...PHONE, id: 'i', category: 'tablet', platform: 'ipados', width: 820, height: 1180, frame: { family: 'ipad', style: 'tablet', radius: 20, bezel: 20, statusBar: 24 } };
const HOME: Device = { ...PHONE, id: 'h', width: 375, height: 667, frame: { family: 'iphone-home', style: 'home-button', radius: 0, bezel: 22, statusBar: 20 } };
const AVAIL = { width: 1200, height: 900 };
const URL_ = 'https://example.com/a';

const mk = () => {
  const dispatch = vi.fn<(a: Action) => void>();
  const onGo = vi.fn();
  const stage = createStage(dispatch, onGo);
  document.body.append(stage.el);
  return { stage, dispatch, onGo };
};
const expanded = (d: Device = PHONE) => initialState(d, URL_, PREFS);
const collapsed = (d: Device = PHONE) => ({ ...expanded(d), barsCollapsed: true });

afterEach(() => {
  document.body.replaceChildren();
});

describe('reducer: safari collapse', () => {
  it('starts expanded', () => {
    expect(expanded().barsCollapsed).toBe(false);
  });

  it('safari-collapse and safari-expand set the flag', () => {
    const c = reduce(expanded(), { type: 'bars-collapse' });
    expect(c.barsCollapsed).toBe(true);
    expect(reduce(c, { type: 'bars-expand' }).barsCollapsed).toBe(false);
  });

  it('frame-navigated and reload-frame reset to expanded', () => {
    const c = reduce(expanded(), { type: 'bars-collapse' });
    expect(reduce(c, { type: 'frame-navigated', url: 'https://example.com/b' }).barsCollapsed).toBe(false);
    expect(reduce(c, { type: 'reload-frame' }).barsCollapsed).toBe(false);
  });
});

describe('stage: Safari bar collapse', () => {
  it('applies the collapsed class on iOS in both orientations, and on home-button iPhones', () => {
    for (const d of [PHONE, HOME]) {
      const { stage } = mk();
      stage.update(expanded(d), AVAIL);
      expect(stage.el.querySelector('.safari.collapsed')).toBeNull();
      stage.update(collapsed(d), AVAIL);
      expect(stage.el.querySelector('.safari.collapsed')).not.toBeNull();
      stage.update({ ...collapsed(d), orientation: 'landscape' }, AVAIL);
      expect(stage.el.querySelector('.safari.collapsed.compact')).not.toBeNull();
      stage.update(expanded(d), AVAIL);
      expect(stage.el.querySelector('.safari.collapsed')).toBeNull();
    }
  });

  it('hides the home indicator when collapsed', () => {
    const { stage } = mk();
    stage.update(collapsed(), AVAIL);
    expect(stage.el.querySelector('.home-ind.collapsed')).not.toBeNull();
    stage.update(expanded(), AVAIL);
    expect(stage.el.querySelector('.home-ind.collapsed')).toBeNull();
  });

  it('does not apply it on Android, iPad or desktop', () => {
    for (const d of [ANDROID, IPAD, DESKTOP]) {
      const { stage } = mk();
      stage.update(collapsed(d), AVAIL);
      expect(stage.el.querySelector('.safari.collapsed, .home-ind.collapsed'), d.id).toBeNull();
      expect(stage.el.querySelector('.safari [inert]'), d.id).toBeNull();
    }
    for (const d of [IPAD, DESKTOP]) {
      const { stage } = mk();
      stage.update(collapsed(d), AVAIL);
      expect(stage.el.querySelector('.collapsed'), d.id).toBeNull();
      expect(stage.el.querySelector('[inert]'), d.id).toBeNull();
    }
  });

  it('makes Back, More and Reload inert and aria-hidden when collapsed, and restores them', () => {
    const { stage } = mk();
    stage.update(collapsed(), AVAIL);
    const hide = stage.el.querySelectorAll<HTMLElement>('.safari .btn, .safari .reload');
    expect(hide).toHaveLength(3);
    for (const el of hide) {
      expect(el.getAttribute('aria-hidden')).toBe('true');
      expect(el.hasAttribute('inert')).toBe(true);
    }
    stage.update(expanded(), AVAIL);
    for (const el of hide) {
      expect(el.hasAttribute('aria-hidden')).toBe(false);
      expect(el.hasAttribute('inert')).toBe(false);
    }
  });

  it('clicking the collapsed pill expands it and does not reload', () => {
    const { stage, dispatch, onGo } = mk();
    stage.update(collapsed(), AVAIL);
    stage.el.querySelector<HTMLElement>('.safari .url')!.click();
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({ type: 'bars-expand' });
    expect(onGo).not.toHaveBeenCalled();
  });

  it('a click on the hidden reload icon only expands', () => {
    const { stage, dispatch } = mk();
    stage.update(collapsed(), AVAIL);
    stage.el.querySelector<HTMLElement>('.safari .reload')!.click();
    expect(dispatch).not.toHaveBeenCalledWith({ type: 'reload-frame' });
  });

  it('expanded: pill click does nothing; Back and Reload still work', () => {
    const { stage, dispatch, onGo } = mk();
    stage.update(expanded(), AVAIL);
    stage.el.querySelector<HTMLElement>('.safari .url')!.click();
    expect(dispatch).not.toHaveBeenCalled();
    stage.el.querySelector<HTMLButtonElement>('.safari [aria-label="Back"]')!.click();
    expect(onGo).toHaveBeenCalledWith('back');
    stage.el.querySelector<HTMLButtonElement>('.safari [aria-label="Reload"]')!.click();
    expect(onGo).toHaveBeenCalledWith('reload');
  });

  it('never changes the iframe size or identity', () => {
    for (const orientation of ['portrait', 'landscape'] as const) {
      const { stage } = mk();
      const s = { ...expanded(), orientation };
      stage.update(s, AVAIL);
      const f = stage.frame();
      const before = [f.style.width, f.style.height];
      stage.update({ ...s, barsCollapsed: true }, AVAIL);
      expect(stage.frame()).toBe(f);
      expect([f.style.width, f.style.height]).toEqual(before);
    }
  });

  it('styles carry the collapsed look, a 250ms ease-out transition and reduced-motion', () => {
    expect(CSS).toContain('.safari.collapsed');
    expect(CSS).toMatch(/transition:[^;}]*250ms ease-out/);
    expect(CSS).toContain('prefers-reduced-motion');
  });
});
