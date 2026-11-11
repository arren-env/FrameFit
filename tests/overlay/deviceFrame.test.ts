import { describe, expect, it } from 'vitest';
import devicesJson from '../../src/devices/devices.json';
import { styleForFamily } from '../../src/devices/families';
import type { Device, FrameFamily } from '../../src/devices/types';
import { validateCatalogue } from '../../src/devices/validate';
import { pageViewport } from '../../src/sim/geometry';
import { applyBody } from '../../src/overlay/deviceFrame';
import { initialState } from '../../src/overlay/state';
import { createStage } from '../../src/overlay/stage';
import { CSS } from '../../src/overlay/styles';
import { PHONE, PREFS } from './fixtures';

const catalogue = validateCatalogue(devicesJson).devices;
const byId = (id: string) => catalogue.find((d) => d.id === id)!;

const withFamily = (family: FrameFamily, extra: Partial<Device> = {}): Device => ({
  ...PHONE,
  ...extra,
  frame: { family, style: styleForFamily(family), radius: 20, bezel: 12, statusBar: 0 },
});
function els() {
  const dev = document.createElement('div');
  const scr = document.createElement('div');
  scr.className = 'screen';
  dev.append(scr);
  return { dev, scr };
}

describe('applyBody', () => {
  it('mounts the body under the screen and the cut-outs over it', () => {
    const { dev, scr } = els();
    const b = applyBody(dev, scr, withFamily('iphone-pro'), 'portrait');
    const kids = [...dev.children];
    expect(kids.indexOf(dev.querySelector('svg.body')!)).toBeLessThan(kids.indexOf(scr));
    expect(kids.indexOf(dev.querySelector('svg.cutouts')!)).toBeGreaterThan(kids.indexOf(scr));
    expect(dev.dataset.family).toBe('iphone-pro');
    expect(dev.dataset.orientation).toBe('portrait');
    expect(dev.style.width).toBe(`${b.width}px`);
    expect(scr.style.left).toBe(`${b.screen.x}px`);
    expect(scr.style.top).toBe(`${b.screen.y}px`);
    expect(scr.style.borderRadius).toBe(`${b.screen.radius}px`);
  });

  it('keeps one body and one cut-out layer across repeated calls, and reuses an unchanged drawing', () => {
    const { dev, scr } = els();
    const d = withFamily('pixel');
    applyBody(dev, scr, d, 'portrait');
    const first = dev.querySelector('svg.body');
    applyBody(dev, scr, d, 'portrait');
    applyBody(dev, scr, d, 'portrait');
    expect(dev.querySelectorAll('svg.body')).toHaveLength(1);
    expect(dev.querySelectorAll('svg.cutouts')).toHaveLength(1);
    expect(dev.querySelector('svg.body')).toBe(first);
    applyBody(dev, scr, d, 'landscape');
    expect(dev.querySelector('svg.body')).not.toBe(first);
    expect(dev.querySelectorAll('svg.body')).toHaveLength(1);
  });

  it('leaves no island behind when switching to an iPad', () => {
    const { dev, scr } = els();
    applyBody(dev, scr, withFamily('iphone-pro'), 'portrait');
    expect(dev.querySelector('[data-cutout="island"]')).not.toBeNull();
    applyBody(dev, scr, withFamily('ipad', { category: 'tablet', platform: 'ipados' }), 'portrait');
    expect(dev.querySelector('[data-cutout]')).toBeNull();
    expect(dev.dataset.family).toBe('ipad');
  });
});

describe('stage with drawn bodies', () => {
  function mount(d: Device, available = { width: 1200, height: 1000 }) {
    const stage = createStage(() => {}, () => {});
    document.body.append(stage.el);
    stage.update(initialState(d, 'https://example.com', PREFS), available);
    return stage;
  }

  it('shows the Dynamic Island on iPhone 17 Pro, above the status bar', () => {
    const stage = mount(byId('iphone-17-pro'));
    const device = stage.el.querySelector<HTMLElement>('.device')!;
    const screen = device.querySelector<HTMLElement>('.screen')!;
    const cut = device.querySelector('svg.cutouts')!;
    expect(cut.querySelector('[data-cutout="island"]')).not.toBeNull();
    expect(screen.querySelector('.status')).not.toBeNull();
    // Later sibling of the screen, and a higher z-index than the isolated screen (whose own
    // children, .status z 2, .safari z 3, .home-ind z 4, stay inside the screen's stack).
    expect(screen.compareDocumentPosition(cut) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const z = (sel: string) => Number(new RegExp(`${sel.replace('.', '\\.')}\\{[^}]*z-index:(\\d+)`).exec(CSS)?.[1]);
    expect(CSS).toMatch(/\.device>\.screen\{[^}]*isolation:isolate/);
    expect(z('svg.cutouts')).toBeGreaterThan(z('.device>.screen'));
    document.body.replaceChildren();
  });

  it('draws the home-button chin and top band on iPhone SE', () => {
    const stage = mount(byId('iphone-se'));
    const device = stage.el.querySelector<HTMLElement>('.device')!;
    expect(device.querySelector('[data-part="home-button"]')).not.toBeNull();
    const screen = device.querySelector<HTMLElement>('.screen')!;
    expect(parseFloat(screen.style.top)).toBeGreaterThan(60);
    expect(parseFloat(device.style.height) - parseFloat(screen.style.top) - 667).toBeGreaterThan(parseFloat(screen.style.top));
    document.body.replaceChildren();
  });

  it('fits the real drawn bounds', () => {
    const stage = mount(PHONE);
    stage.update({ ...initialState(PHONE, 'https://example.com', PREFS), zoom: 0.5 }, { width: 1200, height: 1000 });
    const device = stage.el.querySelector<HTMLElement>('.device')!;
    const fit = stage.el.querySelector<HTMLElement>('.fit')!;
    expect(fit.style.width).toBe(`${parseFloat(device.style.width) * 0.5}px`);
    expect(fit.style.height).toBe(`${parseFloat(device.style.height) * 0.5}px`);
    expect(device.style.transform).toBe('scale(0.5)');
    document.body.replaceChildren();
  });

  it('fits laptop and monitor smaller than plain with the same screen', () => {
    const scaleOf = (family: FrameFamily) => {
      const d = withFamily(family, { category: 'desktop', width: 1440, height: 900 });
      const v = Number(mount(d, { width: 2000, height: 800 }).el.querySelector<HTMLElement>('.device')!.dataset.scale);
      document.body.replaceChildren();
      return v;
    };
    expect(scaleOf('laptop')).toBeLessThan(scaleOf('plain'));
    expect(scaleOf('monitor')).toBeLessThan(scaleOf('plain'));
  });

  it('keeps the iframe at pageViewport for watch and laptop and hides the browser bar', () => {
    const stage = createStage(() => {}, () => {});
    document.body.append(stage.el);
    const watch = withFamily('apple-watch', { category: 'watch', platform: 'watchos', width: 184, height: 224 });
    const lap = withFamily('laptop', { category: 'desktop', width: 1280, height: 800 });
    for (const d of [watch, lap]) {
      stage.update(initialState(d, 'https://example.com', PREFS), { width: 2000, height: 800 });
      const vp = pageViewport(d, 'portrait');
      expect(stage.frame().style.width).toBe(`${vp.width}px`);
      expect(stage.frame().style.height).toBe(`${vp.height}px`);
      expect(stage.el.querySelector('.safari')).toBeNull();
    }
    document.body.replaceChildren();
  });
});
