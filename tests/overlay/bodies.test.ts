import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import devicesJson from '../../src/devices/devices.json';
import { FAMILIES, styleForFamily } from '../../src/devices/families';
import type { Device, DeviceCategory, FrameFamily, Platform } from '../../src/devices/types';
import { validateCatalogue } from '../../src/devices/validate';
import { drawBody } from '../../src/overlay/bodies';
import { screenSize, type Orientation } from '../../src/sim/geometry';

const catalogue = validateCatalogue(devicesJson).devices;

const KIND: Record<string, [DeviceCategory, Platform, number, number]> = {
  phone: ['phone', 'android', 412, 915],
  tablet: ['tablet', 'ipados', 820, 1180],
  desktop: ['desktop', 'macos', 1440, 900],
  watch: ['watch', 'watchos', 184, 224],
};
function kindOf(f: FrameFamily): keyof typeof KIND {
  if (f.startsWith('ipad') || f === 'galaxy-fold-open') return 'tablet';
  if (f.startsWith('macbook') || f === 'laptop' || f === 'monitor' || f.startsWith('studio-display')) return 'desktop';
  if (f === 'apple-watch') return 'watch';
  return 'phone';
}
function sample(family: FrameFamily): Device {
  const [category, platform, width, height] = KIND[kindOf(family)];
  return {
    id: `t-${family}`, name: family, brand: 'T', category, platform, width, height, pixelRatio: 2,
    userAgent: 'ua', source: 'https://example.com', year: 2025,
    frame: { family, style: styleForFamily(family), radius: 30, bezel: 10, statusBar: 36, color: '#8899aa' },
  };
}
const ORIENTS: Orientation[] = ['portrait', 'landscape'];
const cutouts = (svg: Element) => svg.querySelectorAll('[data-cutout]');

describe('drawBody', () => {
  for (const family of FAMILIES) {
    for (const o of ORIENTS) {
      it(`${family} ${o}: svg, screen rect equal to screenSize, extent consistent`, () => {
        const d = sample(family);
        const b = drawBody(d, o);
        expect(b.svg).toBeInstanceOf(SVGSVGElement);
        expect(b.overlay).toBeInstanceOf(SVGSVGElement);
        const s = screenSize(d, o);
        expect(b.screen.width).toBe(s.width);
        expect(b.screen.height).toBe(s.height);
        for (const v of Object.values(b.extent)) expect(v).toBeGreaterThanOrEqual(0);
        expect(b.screen.x).toBeCloseTo(b.extent.left);
        expect(b.screen.y).toBeCloseTo(b.extent.top);
        expect(b.width).toBeCloseTo(b.extent.left + s.width + b.extent.right);
        expect(b.height).toBeCloseTo(b.extent.top + s.height + b.extent.bottom);
        expect(b.svg.getAttribute('width')).toBe(String(b.width));
        expect(b.overlay.getAttribute('height')).toBe(String(b.height));
        expect(b.screen.radius).toBeGreaterThanOrEqual(0);
      });
    }
  }

  it('draws a cut-out for families that have one and none for the rest', () => {
    const none = new Set<FrameFamily>(['android-no-cutout', 'iphone-home', 'iphone-duo-open', 'ipad-pro', 'ipad', 'ipad-mini', 'macbook', 'laptop', 'monitor', 'studio-display', 'studio-display-xdr', 'apple-watch', 'plain']);
    for (const family of FAMILIES) {
      const n = cutouts(drawBody(sample(family), 'portrait').overlay).length;
      if (none.has(family)) expect(n, family).toBe(0);
      else expect(n, family).toBeGreaterThan(0);
    }
  });

  it.each<[FrameFamily, string]>([
    ['iphone-pro', 'island'],
    ['iphone', 'island'],
    ['iphone-notch', 'notch'],
    ['pixel', 'hole'],
    ['pixel-hole-left', 'hole'],
    ['android-waterdrop', 'waterdrop'],
    ['android-notch-wide', 'notch-wide'],
    ['macbook-notch', 'notch'],
  ])('%s draws a %s cut-out', (family, kind) => {
    expect(drawBody(sample(family), 'portrait').overlay.querySelector(`[data-cutout="${kind}"]`)).not.toBeNull();
  });

  it('draws the Dynamic Island 126 x 37 with a lens', () => {
    const island = drawBody(sample('iphone-pro'), 'portrait').overlay.querySelector('[data-cutout="island"]')!;
    const pill = island.querySelector('rect')!;
    expect(pill.getAttribute('width')).toBe('126');
    expect(pill.getAttribute('height')).toBe('37');
    expect(island.querySelector('circle')).not.toBeNull();
  });

  it('draws a folded Galaxy Fold with its hinge on the left edge and a centred camera hole', () => {
    const b = drawBody(sample('galaxy-fold-cover'), 'portrait');
    const hinge = b.svg.querySelector('[data-part="hinge"]')!;
    expect(hinge).not.toBeNull();
    expect(Number(hinge.getAttribute('x'))).toBeLessThan(b.screen.x);
    const hole = b.overlay.querySelector('[data-cutout="hole"] circle')!;
    expect(Number(hole.getAttribute('cx'))).toBeCloseTo(b.screen.x + b.screen.width / 2);
  });

  it('draws the Flip cover screen with two camera lenses in the lower-left corner and the hinge below', () => {
    const b = drawBody(sample('galaxy-flip-cover'), 'portrait');
    const lenses = [...b.overlay.querySelectorAll('[data-cutout="cameras"] [data-part="lens"]')];
    expect(lenses).toHaveLength(2);
    for (const l of lenses) {
      expect(Number(l.getAttribute('cx'))).toBeLessThan(b.screen.x + b.screen.width / 2);
      expect(Number(l.getAttribute('cy'))).toBeGreaterThan(b.screen.y + b.screen.height / 2);
    }
    const hinge = b.svg.querySelector('[data-part="hinge"]')!;
    expect(Number(hinge.getAttribute('y'))).toBeGreaterThan(b.screen.y + b.screen.height);
  });

  it('draws the smaller iPhone 18 Pro island (2026 Pro models), still centred', () => {
    const d = { ...sample('iphone-pro'), year: 2026 };
    const b = drawBody(d, 'portrait');
    const pill = b.overlay.querySelector('[data-cutout="island"] rect')!;
    const w = Number(pill.getAttribute('width'));
    expect(w).toBeLessThan(126 * 0.8);
    expect(w).toBeGreaterThan(126 * 0.6);
    expect(Number(pill.getAttribute('x')) + w / 2).toBeCloseTo(b.screen.x + b.screen.width / 2);
    const plain = drawBody({ ...sample('iphone'), year: 2026 }, 'portrait');
    expect(plain.overlay.querySelector('[data-cutout="island"] rect')!.getAttribute('width')).toBe('126');
  });

  it('puts the top-left hole left of centre and the centre hole on the centre line', () => {
    const cx = (f: FrameFamily) => {
      const b = drawBody(sample(f), 'portrait');
      const c = b.overlay.querySelector('[data-cutout="hole"] circle')!;
      return Number(c.getAttribute('cx')) - b.screen.x;
    };
    expect(cx('android-hole-centre')).toBeCloseTo(412 / 2);
    expect(cx('android-hole-left')).toBeLessThan(412 / 4);
  });

  it('gives iphone-home a thick top band and a deeper chin with a round home button', () => {
    const b = drawBody(sample('iphone-home'), 'portrait');
    expect(b.extent.top).toBeGreaterThan(60);
    expect(b.extent.bottom).toBeGreaterThan(b.extent.top);
    expect(b.extent.left).toBeLessThan(40);
    expect(b.screen.radius).toBe(0);
    expect(b.svg.querySelector('[data-part="home-button"]')).not.toBeNull();
    expect(b.svg.querySelector('[data-part="speaker"]')).not.toBeNull();
  });

  it('draws side buttons for phones', () => {
    for (const f of ['iphone-pro', 'pixel', 'galaxy-s', 'android-hole-centre'] as const) {
      expect(drawBody(sample(f), 'portrait').svg.querySelectorAll('[data-part="button"]').length, f).toBeGreaterThan(1);
    }
  });

  it('adds the camera-control button only on iPhone 16 and later island models', () => {
    const cc = (f: FrameFamily, year: number) =>
      drawBody({ ...sample(f), year }, 'portrait').svg.querySelector('[data-part="camera-control"]');
    expect(cc('iphone-pro', 2024)).not.toBeNull();
    expect(cc('iphone', 2025)).not.toBeNull();
    expect(cc('iphone-pro', 2023)).toBeNull();
    expect(cc('iphone-notch', 2025)).toBeNull();
  });

  it('gives galaxy-ultra squarer corners than galaxy-s', () => {
    const r = (f: FrameFamily) => Number(drawBody(sample(f), 'portrait').svg.querySelector('[data-part="edge"]')!.getAttribute('data-r'));
    expect(r('galaxy-ultra')).toBeLessThan(r('galaxy-s'));
  });

  it('reaches further for laptop and monitor than for phones', () => {
    const ext = (f: FrameFamily) => drawBody(sample(f), 'portrait').extent;
    const phones = (['iphone-pro', 'iphone-home', 'pixel', 'galaxy-ultra', 'android-waterdrop'] as const).map(ext);
    const phoneSide = Math.max(...phones.map((e) => Math.max(e.left, e.right)));
    for (const f of ['laptop', 'macbook', 'macbook-notch'] as const) {
      const e = ext(f);
      expect(Math.min(e.left, e.right), f).toBeGreaterThan(phoneSide); // the base is wider than the lid
      expect(e.bottom, f).toBeGreaterThan(e.top + 20); // hinge and base hang below
    }
    const m = ext('monitor');
    expect(m.bottom).toBeGreaterThan(Math.max(...phones.map((e) => e.bottom))); // the stand
    expect(m.bottom).toBeGreaterThan(5 * m.top);
  });

  it('draws laptop base, monitor stand and watch crown and side button', () => {
    expect(drawBody(sample('laptop'), 'portrait').svg.querySelector('[data-part="base"]')).not.toBeNull();
    expect(drawBody(sample('macbook-notch'), 'portrait').svg.querySelector('[data-part="webcam"]')).toBeNull();
    expect(drawBody(sample('macbook'), 'portrait').svg.querySelector('[data-part="webcam"]')).not.toBeNull();
    expect(drawBody(sample('monitor'), 'portrait').svg.querySelector('[data-part="stand"]')).not.toBeNull();
    const w = drawBody(sample('apple-watch'), 'portrait').svg;
    expect(w.querySelector('[data-part="crown"]')).not.toBeNull();
    expect(w.querySelector('[data-part="side-button"]')).not.toBeNull();
  });

  it('draws the Studio Displays with a camera and a stand; only the tilt stand shows its hinge hole', () => {
    for (const f of ['studio-display', 'studio-display-xdr'] as const) {
      const b = drawBody(sample(f), 'portrait');
      expect(b.svg.querySelector('[data-part="stand"]'), f).not.toBeNull();
      expect(b.svg.querySelector('[data-part="camera"]'), f).not.toBeNull();
      // An even border on every side of the screen, and the stand hanging below.
      expect(b.extent.left, f).toBeCloseTo(b.extent.right);
      expect(b.extent.top, f).toBeCloseTo(b.extent.left);
      expect(b.extent.bottom, f).toBeGreaterThan(5 * b.extent.top);
      expect(drawBody(sample(f), 'landscape').extent, f).toEqual(b.extent);
    }
    expect(drawBody(sample('studio-display'), 'portrait').svg.querySelector('[data-part="stand-hole"]')).not.toBeNull();
    expect(drawBody(sample('studio-display-xdr'), 'portrait').svg.querySelector('[data-part="stand-hole"]')).toBeNull();
  });

  it('rotates phones in landscape: the cut-out moves to the left edge', () => {
    const d = sample('iphone-pro');
    const p = drawBody(d, 'portrait');
    const l = drawBody(d, 'landscape');
    expect(l.width).toBeCloseTo(p.height);
    expect(l.height).toBeCloseTo(p.width);
    expect(l.extent.left).toBeCloseTo(p.extent.top);
    expect(l.extent.top).toBeCloseTo(p.extent.right);
    expect(l.overlay.querySelector('g')!.getAttribute('transform')).toMatch(/matrix\(0 -1 1 0 0 /);
  });

  it('does not rotate desktops', () => {
    const d = sample('monitor');
    expect(drawBody(d, 'landscape').extent).toEqual(drawBody(d, 'portrait').extent);
  });

  it('uses unique gradient ids per drawing', () => {
    const ids = (b: ReturnType<typeof drawBody>) => [...b.svg.querySelectorAll('[id]')].map((e) => e.id);
    const a = ids(drawBody(sample('iphone-pro'), 'portrait'));
    const b = ids(drawBody(sample('iphone-pro'), 'portrait'));
    expect(a.length).toBeGreaterThan(0);
    for (const id of a) expect(b).not.toContain(id);
  });

  it('draws every catalogue device', () => {
    for (const d of catalogue) for (const o of ORIENTS) expect(() => drawBody(d, o), d.id).not.toThrow();
  });
});

describe('source rules', () => {
  it('never uses innerHTML, outerHTML or insertAdjacentHTML in src', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const n of readdirSync(dir)) {
        const p = join(dir, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (p.endsWith('.ts')) files.push(p);
      }
    };
    walk(resolve(__dirname, '../../src'));
    expect(files.length).toBeGreaterThan(10);
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML/);
  });
});
