import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseFrameConfig } from '../../src/content/frameConfig';
import { MAC_MENU_BAR, pageViewport, uiInsets } from '../../src/sim/geometry';
import { initialState, reduce, type Action } from '../../src/overlay/state';
import { createStage, iframeAllow, IFRAME_SANDBOX, layOut } from '../../src/overlay/stage';
import type { Device } from '../../src/devices/types';
import { DESKTOP, PHONE, PREFS } from './fixtures';
import { BODY_SHADOW, CSS } from '../../src/overlay/styles';

const ANDROID: Device = { ...PHONE, id: 'a', platform: 'android', width: 412, height: 891, frame: { family: 'galaxy-s', style: 'punch-hole', radius: 26, bezel: 10, statusBar: 36 } };
const IPAD: Device = { ...PHONE, id: 'i', category: 'tablet', platform: 'ipados', width: 820, height: 1180, frame: { family: 'ipad', style: 'tablet', radius: 20, bezel: 20, statusBar: 24 } };
const HOME: Device = { ...PHONE, id: 'h', width: 375, height: 667, frame: { family: 'iphone-home', style: 'home-button', radius: 0, bezel: 22, statusBar: 20 } };

const AVAIL = { width: 1200, height: 900 };
const mk = () => {
  const dispatch = vi.fn<(a: Action) => void>();
  const onGo = vi.fn();
  const stage = createStage(dispatch, onGo);
  document.body.append(stage.el);
  return { stage, dispatch, onGo };
};
const state = () => initialState(PHONE, 'https://example.com/a', PREFS);

afterEach(() => {
  document.body.replaceChildren();
});

describe('createStage', () => {
  it('sizes the iframe to the page viewport and configures it', () => {
    const { stage } = mk();
    const s = state();
    stage.update(s, AVAIL);
    const f = stage.frame();
    const vp = pageViewport(PHONE, 'portrait');
    expect(f.style.width).toBe(`${vp.width}px`);
    expect(f.style.height).toBe(`${vp.height}px`);
    expect(parseFrameConfig(f.name)).toEqual({ ffUA: PHONE.userAgent, ffPlatform: 'ios', ffTouch: true, ffScheme: 'light', ffScreen: [PHONE.width, PHONE.height] });
    expect(stage.el.querySelector('.sheen')).toBeNull();
    expect(f.getAttribute('sandbox')).toBe(IFRAME_SANDBOX);
    expect(f.getAttribute('sandbox')).not.toContain('allow-top-navigation');
    expect(f.getAttribute('src')).toBe(s.url);
    expect(stage.el.contains(f)).toBe(true);
  });

  it('lays a phone page out at its viewport width and scales it to the screen', () => {
    const { stage } = mk();
    const s0 = state();
    const vp = pageViewport(s0.device, s0.orientation, false);
    stage.update(reduce(s0, { type: 'page-viewport', width: 980 }), AVAIL);
    const f = stage.frame();
    const k = vp.width / 980;
    expect(f.style.width).toBe('980px');
    expect(f.style.height).toBe(`${Math.round(vp.height / k)}px`);
    expect(Number(f.style.getPropertyValue('scale'))).toBeCloseTo(k, 6);
    expect(f.style.getPropertyValue('transform-origin')).toMatch(/^0(px)? 0(px)?$/);
    // The flow size stays the screen's, so the bars around the frame do not move.
    expect(f.style.marginRight).toBe(`${vp.width - 980}px`);
    stage.update(reduce(s0, { type: 'page-viewport', width: null }), AVAIL);
    expect(f.style.width).toBe(`${vp.width}px`);
    expect(f.style.getPropertyValue('scale')).toBe('');
    expect(f.style.marginRight).toBe('');
  });

  it('ignores a layout width on desktops', () => {
    const { stage } = mk();
    const s0 = reduce(state(), { type: 'set-device', device: DESKTOP });
    const vp = pageViewport(DESKTOP, s0.orientation, false);
    stage.update(reduce(s0, { type: 'page-viewport', width: 980 }), AVAIL);
    expect(stage.frame().style.width).toBe(`${vp.width}px`);
  });

  it('layOut leaves a device-width page unscaled', () => {
    const f = document.createElement('iframe');
    layOut(f, { width: 390, height: 700 }, null);
    expect(f.style.width).toBe('390px');
    expect(f.style.height).toBe('700px');
    expect(f.style.getPropertyValue('scale')).toBe('');
  });

  it('navigate keeps the same iframe element and changes its src; set-device replaces it', () => {
    const { stage } = mk();
    const s0 = state();
    stage.update(s0, AVAIL);
    const first = stage.frame();
    const name = first.name;
    const s1 = reduce(s0, { type: 'navigate', url: 'https://example.com/b' });
    stage.update(s1, AVAIL);
    expect(stage.frame()).toBe(first);
    expect(first.getAttribute('src')).toBe('https://example.com/b');
    expect(first.name).toBe(name);
    expect(first.isConnected).toBe(true);
    // A re-render with nothing new does not navigate again.
    first.setAttribute('src', 'https://example.com/moved-by-page');
    stage.update({ ...s1, zoom: 0.5 }, AVAIL);
    expect(first.getAttribute('src')).toBe('https://example.com/moved-by-page');
    stage.update(reduce(s1, { type: 'set-device', device: DESKTOP }), AVAIL);
    expect(stage.frame()).not.toBe(first);
    expect(stage.frame().getAttribute('src')).toBe('https://example.com/b');
  });

  it('navigate re-pins powerful features to the new address when it is same-origin, else drops them', () => {
    const { stage } = mk();
    const top = location.origin;
    const s0 = initialState(PHONE, `${top}/a`, PREFS);
    stage.update(s0, AVAIL);
    expect(stage.frame().getAttribute('allow')).toBe(iframeAllow(`${top}/a`, top));
    const s1 = reduce(s0, { type: 'navigate', url: 'https://other.test/' });
    stage.update(s1, AVAIL);
    expect(stage.frame().hasAttribute('allow')).toBe(false);
  });

  it('marks desktop frames as non-touch', () => {
    const { stage } = mk();
    stage.update(initialState(DESKTOP, 'https://example.com', PREFS), AVAIL);
    expect(parseFrameConfig(stage.frame().name)?.ffTouch).toBe(false);
  });

  it('keeps the iframe on orientation change and replaces it when frameKey changes', () => {
    const { stage } = mk();
    const s0 = state();
    stage.update(s0, AVAIL);
    const first = stage.frame();
    const s1 = reduce(s0, { type: 'rotate' });
    stage.update(s1, AVAIL);
    expect(stage.frame()).toBe(first);
    const vp = pageViewport(PHONE, 'landscape');
    expect(first.style.width).toBe(`${vp.width}px`);

    // Record the iframe's name and connection state at the moment it is inserted.
    const original = Element.prototype.replaceWith;
    const seen: { connected: boolean; name: string }[] = [];
    Element.prototype.replaceWith = function (this: Element, ...nodes: (Node | string)[]) {
      for (const n of nodes) if (n instanceof HTMLIFrameElement) seen.push({ connected: n.isConnected, name: n.name });
      return original.apply(this, nodes);
    };
    try {
      stage.update(reduce(s1, { type: 'reload-frame' }), AVAIL);
    } finally {
      Element.prototype.replaceWith = original;
    }
    expect(stage.frame()).not.toBe(first);
    expect(seen).toHaveLength(1);
    expect(seen[0].connected).toBe(false);
    expect(parseFrameConfig(seen[0].name)?.ffUA).toBe(PHONE.userAgent);
  });

  it('iOS: status bar and home indicator in portrait only, with a clock and the Safari bar', () => {
    const { stage } = mk();
    const s = state();
    stage.update(s, AVAIL);
    expect(stage.el.querySelector('.status')).not.toBeNull();
    expect(stage.el.querySelector('.clock')?.textContent).toMatch(/\d{1,2}:\d{2}/);
    expect(stage.el.querySelector('.safari')).not.toBeNull();
    expect(stage.el.querySelector('.home-ind')).not.toBeNull();
    expect(stage.el.querySelector('.chrome')).toBeNull();
    expect(stage.el.querySelector('.gesture')).toBeNull();
    stage.update(reduce(s, { type: 'rotate' }), AVAIL);
    expect(stage.el.querySelector('.status')).toBeNull();
    expect(stage.el.querySelector('.home-ind')).toBeNull();
    expect(stage.el.querySelector('.safari.compact')).not.toBeNull();
    stage.update(s, AVAIL);
    expect(stage.el.querySelector('.status')).not.toBeNull();
    expect(stage.el.querySelector('.safari.compact')).toBeNull();
  });

  it('home-button iPhones get the Safari bar but no home indicator', () => {
    const { stage } = mk();
    stage.update(initialState(HOME, 'https://example.com', PREFS), AVAIL);
    expect(stage.el.querySelector('.safari')).not.toBeNull();
    expect(stage.el.querySelector('.home-ind')).toBeNull();
    expect(stage.el.querySelector('.status')).not.toBeNull();
  });

  it('Android shows the Chrome bar and gesture bar, no Safari bar', () => {
    const { stage } = mk();
    const s = initialState(ANDROID, 'https://example.com/a', PREFS);
    stage.update(s, AVAIL);
    expect(stage.el.querySelector('.status')).not.toBeNull();
    expect(stage.el.querySelector('.chrome')).not.toBeNull();
    expect(stage.el.querySelector('.gesture')).not.toBeNull();
    expect(stage.el.querySelector('.safari')).toBeNull();
    expect(stage.el.querySelector('.home-ind')).toBeNull();
    expect(stage.el.querySelector('.chrome [aria-label="Home"]')?.getAttribute('aria-disabled')).toBe('true');
    expect(stage.el.querySelector('.chrome .host')?.textContent).toBe('example.com');
    stage.update(reduce(s, { type: 'rotate' }), AVAIL);
    expect(stage.el.querySelector('.chrome')).not.toBeNull();
    expect(stage.el.querySelector('.status')).toBeNull();
    expect(stage.el.querySelector('.gesture')).toBeNull();
  });

  it('iPad shows the status bar and the Safari top bar', () => {
    const { stage } = mk();
    stage.update(initialState(IPAD, 'https://example.com', PREFS), AVAIL);
    expect(stage.el.querySelector('.status')).not.toBeNull();
    expect(stage.el.querySelector('.ipad-bar')).not.toBeNull();
    expect(stage.el.querySelector('.safari')).toBeNull();
    expect(stage.el.querySelector('.chrome')).toBeNull();
    expect(stage.el.querySelector('.ipad-bar .host')?.textContent).toBe('example.com');
  });

  it('desktop frames show no platform UI', () => {
    const { stage } = mk();
    stage.update(initialState(DESKTOP, 'https://example.com', PREFS), AVAIL);
    for (const c of ['.status', '.safari', '.chrome', '.ipad-bar', '.gesture', '.home-ind']) {
      expect(stage.el.querySelector(c)).toBeNull();
    }
  });

  it('sizes the iframe to pageViewport on every platform', () => {
    for (const d of [PHONE, HOME, ANDROID, IPAD, DESKTOP]) {
      const { stage } = mk();
      for (const orientation of ['portrait', 'landscape'] as const) {
        stage.update({ ...initialState(d, 'https://example.com', PREFS), orientation }, AVAIL);
        const vp = pageViewport(d, orientation);
        expect(stage.frame().style.width).toBe(`${vp.width}px`);
        expect(stage.frame().style.height).toBe(`${vp.height}px`);
      }
    }
  });

  it('Back and Reload work on every platform', () => {
    for (const d of [PHONE, HOME, ANDROID, IPAD]) {
      const { stage, dispatch, onGo } = mk();
      stage.update(initialState(d, 'https://example.com', PREFS), AVAIL);
      stage.el.querySelector<HTMLButtonElement>('[aria-label="Back"]:not([hidden])')!.click();
      expect(onGo).toHaveBeenCalledWith('back');
      stage.el.querySelector<HTMLButtonElement>('[aria-label="Reload"]')!.click();
      expect(onGo).toHaveBeenCalledWith('reload');
    }
  });

  it('Android landscape has a Back button in the Chrome bar, and portrait keeps it hidden', () => {
    const { stage, onGo } = mk();
    stage.update({ ...initialState(ANDROID, 'https://example.com', PREFS), orientation: 'landscape' }, AVAIL);
    expect(stage.el.querySelector('.gesture')).toBeNull();
    const back = stage.el.querySelector<HTMLButtonElement>('.chrome [aria-label="Back"]')!;
    expect(back.hidden).toBe(false);
    expect(back.parentElement!.firstElementChild).toBe(back);
    back.click();
    expect(onGo).toHaveBeenCalledWith('back');
    stage.update({ ...initialState(ANDROID, 'https://example.com', PREFS), orientation: 'portrait' }, AVAIL);
    expect(stage.el.querySelector<HTMLButtonElement>('.chrome [aria-label="Back"]')!.hidden).toBe(true);
  });

  it('iPhone landscape keeps the page clear of the island on both sides', () => {
    const { stage } = mk();
    stage.update({ ...state(), orientation: 'landscape' }, AVAIL);
    const screen = stage.el.querySelector<HTMLElement>('.screen')!;
    const ins = uiInsets(PHONE, 'landscape');
    expect(ins.left).toBe(PHONE.frame.statusBar);
    expect(screen.style.paddingLeft).toBe(`${ins.left}px`);
    expect(screen.style.paddingRight).toBe(`${ins.right}px`);
    expect(stage.frame().style.width).toBe(`${pageViewport(PHONE, 'landscape').width}px`);
    expect(stage.el.querySelector('svg.cutouts [data-cutout="island"]')).not.toBeNull();
    stage.update(state(), AVAIL);
    expect(screen.style.paddingLeft).toBe('0px');
  });

  const MAC: Device = { ...DESKTOP, id: 'm', platform: 'macos', width: 1512, height: 982, frame: { family: 'macbook-notch', style: 'laptop', radius: 10, bezel: 14, statusBar: 0 } };

  it('notched MacBook pages start below the menu bar', () => {
    const { stage } = mk();
    stage.update(initialState(MAC, 'https://example.com', PREFS), AVAIL);
    const bar = stage.el.querySelector<HTMLElement>('.screen > .menubar')!;
    expect(bar).not.toBeNull();
    expect(bar.style.height).toBe(`${MAC_MENU_BAR}px`);
    expect(bar.compareDocumentPosition(stage.frame()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(stage.frame().style.height).toBe(`${982 - MAC_MENU_BAR}px`);
    stage.update(initialState({ ...MAC, id: 'm2', frame: { ...MAC.frame, family: 'macbook' } }, 'https://example.com', PREFS), AVAIL);
    expect(stage.el.querySelector('.menubar')).toBeNull();
  });

  it('the notched MacBook menu bar shows menus left of the notch and status items right of it', () => {
    const { stage } = mk();
    stage.update(initialState(MAC, 'https://example.com', PREFS), AVAIL);
    const bar = stage.el.querySelector<HTMLElement>('.menubar')!;
    const menus = [...bar.querySelectorAll('.menus > span')].map((e) => e.textContent);
    expect(menus[0]).toBe('Chrome');
    expect(menus).toEqual(expect.arrayContaining(['File', 'Edit', 'View', 'History', 'Window', 'Help']));
    expect(bar.querySelector('.menus .app')!.textContent).toBe('Chrome');
    const right = bar.querySelector('.r')!;
    expect(right.querySelector('.sg-wifi')).not.toBeNull();
    expect(right.querySelector('.sg-battery')).not.toBeNull();
    expect(right.querySelector('.mac-clock')!.textContent).not.toBe('');
    expect(bar.textContent).not.toMatch(//); // no Apple logo
  });

  it('the screen carries the light or dark scheme, so the menu bar can follow it', () => {
    const { stage } = mk();
    const s = initialState(MAC, 'https://example.com', PREFS);
    stage.update(s, AVAIL);
    const screen = stage.el.querySelector<HTMLElement>('.screen')!;
    expect(screen.dataset.scheme).toBe('light');
    stage.update(reduce(s, { type: 'toggle-scheme' }), AVAIL);
    expect(screen.dataset.scheme).toBe('dark');
  });

  it('custom Android and iOS phones keep working Back and Reload', () => {
    const plain = { family: 'plain', style: 'plain', radius: 24, bezel: 12, statusBar: 0 } as const;
    const customs: Device[] = [
      { ...PHONE, id: 'c-a', custom: true, source: 'custom', platform: 'android', frame: { ...plain } },
      { ...PHONE, id: 'c-i', custom: true, source: 'custom', platform: 'ios', frame: { ...plain } },
    ];
    for (const d of customs) {
      const { stage, dispatch, onGo } = mk();
      stage.update(initialState(d, 'https://example.com', PREFS), AVAIL);
      expect(stage.el.querySelector('.status'), d.id).not.toBeNull();
      stage.el.querySelector<HTMLButtonElement>('[aria-label="Back"]:not([hidden])')!.click();
      expect(onGo).toHaveBeenCalledWith('back');
      stage.el.querySelector<HTMLButtonElement>('[aria-label="Reload"]')!.click();
      expect(onGo).toHaveBeenCalledWith('reload');
      expect(stage.frame().style.height).toBe(`${pageViewport(d, 'portrait').height}px`);
    }
  });

  it('leaves room for the body shadow when fitting', () => {
    const { stage } = mk();
    const avail = { width: 2000, height: 700 };
    stage.update(state(), avail);
    const device = stage.el.querySelector<HTMLElement>('.device')!;
    const scale = Number(device.dataset.scale);
    const h = parseFloat(device.style.height);
    // The fitted box plus the shadow's reach below it stays inside the stage padding.
    const below = (avail.height - h * scale) / 2;
    expect(below).toBeGreaterThanOrEqual((BODY_SHADOW.y + BODY_SHADOW.blur) * scale + 20 - 0.01);
    expect(CSS).toContain(`drop-shadow(0 ${BODY_SHADOW.y}px ${BODY_SHADOW.blur}px`);
  });

  it('iPhone Safari bar has Back, the address and More, but no Forward (like iOS Safari)', () => {
    const { stage } = mk();
    stage.update(state(), AVAIL);
    const safari = stage.el.querySelector('.safari')!;
    expect(safari.querySelector('[aria-label="Back"]')).not.toBeNull();
    expect(safari.querySelector('.url')).not.toBeNull();
    expect(safari.querySelector('[aria-label="Forward"]')).toBeNull();
    expect(stage.el.querySelector('[aria-label="Forward"]')).toBeNull();
  });

  it('iPad Forward sends forward', () => {
    const { stage, onGo } = mk();
    stage.update(initialState(IPAD, 'https://example.com', PREFS), AVAIL);
    stage.el.querySelector<HTMLButtonElement>('[aria-label="Forward"]')!.click();
    expect(onGo).toHaveBeenCalledWith('forward');
  });

  it('opens an address typed into the device bar', () => {
    const { stage, dispatch } = mk();
    stage.update(state(), AVAIL);
    const field = stage.el.querySelector<HTMLElement>('.host')!;
    field.textContent = 'other.test/x';
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'navigate', url: 'https://other.test/x' });
  });

  it('keeps the host label current and More disabled', () => {
    const { stage } = mk();
    stage.update({ ...state(), host: 'other.example' }, AVAIL);
    expect(stage.el.querySelector('.host')?.textContent).toBe('other.example');
    expect(stage.el.querySelector('[aria-label="More"]')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('scales with the zoom setting and sizes the wrapper to the scaled box', () => {
    const { stage } = mk();
    stage.update({ ...state(), zoom: 0.5 }, AVAIL);
    expect(stage.el.querySelector<HTMLElement>('.device')!.style.transform).toBe('scale(0.5)');
    // The wrapper is the drawn body (screen + bezel + edge + buttons), scaled.
    const drawn = parseFloat(stage.el.querySelector<HTMLElement>('.device')!.style.width);
    expect(drawn).toBeGreaterThan(393 + 22);
    expect(stage.el.querySelector<HTMLElement>('.fit')!.style.width).toBe(`${drawn * 0.5}px`);
  });

  it('delegates permissions only to a frame on the top document origin', () => {
    const same = mk().stage;
    same.update(initialState(PHONE, `${location.origin}/page`, PREFS), AVAIL);
    const page = `${location.origin}/page`;
    expect(same.frame().getAttribute('allow')).toBe(iframeAllow(page, location.origin));

    const other = mk().stage;
    other.update(initialState(PHONE, 'https://other.example/page', PREFS), AVAIL);
    expect(other.frame().hasAttribute('allow')).toBe(false);
  });
});

describe('stage: screenshot support', () => {
  it('forceScale overrides the zoom until cleared, and reports the scale and body size', () => {
    const { stage } = mk();
    const s = { ...state(), zoom: 0.5 };
    stage.update(s, AVAIL);
    expect(stage.scale()).toBe(0.5);
    const body = stage.bodySize();
    expect(body.width).toBeGreaterThan(393);
    stage.forceScale(1);
    stage.update(s, AVAIL);
    expect(stage.el.querySelector<HTMLElement>('.device')!.style.transform).toBe('scale(1)');
    expect(stage.scale()).toBe(1);
    stage.forceScale(null);
    stage.update(s, AVAIL);
    expect(stage.el.querySelector<HTMLElement>('.device')!.style.transform).toBe('scale(0.5)');
  });

  it('shotParts hands over the device, screen, both SVGs and the screen radius', () => {
    const { stage } = mk();
    stage.update(state(), AVAIL);
    const p = stage.shotParts();
    expect(p.device.classList.contains('device')).toBe(true);
    expect(p.screen.classList.contains('screen')).toBe(true);
    expect(p.svgs.map((e) => e.getAttribute('class'))).toEqual(['body', 'cutouts']);
    expect(p.radius).toBe(PHONE.frame.radius);
    expect(p.view).toEqual(stage.bodySize());
  });
});

describe('styles: screenshot', () => {
  it('drops transitions and the body shadow while shooting, and the cut-outs for screen-only', () => {
    expect(CSS).toContain('.stage.shooting svg.body{filter:none}');
    expect(CSS).toContain('.stage.shot-screen svg.cutouts{visibility:hidden}');
    expect(CSS).toMatch(/\.stage\.shooting \.fit,\.stage\.shooting \.device\{transition:none\}/);
  });
});
