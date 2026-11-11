import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Device } from '../../src/devices/types';
import { defaultColor, styleForFamily } from '../../src/devices/families';
import { luminance } from '../../src/overlay/bodies/svg';
import { drawBody } from '../../src/overlay/bodies';
import { createStage } from '../../src/overlay/stage';
import { initialState, type Action } from '../../src/overlay/state';
import { DUO_RAIL, pageViewport, screenUiFor, uiInsets } from '../../src/sim/geometry';
import { PHONE, PREFS } from './fixtures';

// iPhone Duo. Page sizes are WebKit's published Safari 27.1 viewports (the large viewport, with
// Safari's bars collapsed): folded 382 x 618 portrait and 594 x 406 landscape; unfolded 951 x 620
// held open like a book (its natural, wide shape) and 669 x 902 turned upright.
const duo = (family: 'iphone-duo-folded' | 'iphone-duo-open', width: number, height: number): Device => ({
  ...PHONE, id: family, name: family, width, height, pixelRatio: 3, year: 2026,
  // Folded: the catalogue's radius and bezel (measured from the reference mockup); unfolded as before.
  frame: { family, style: styleForFamily(family), radius: family === 'iphone-duo-folded' ? 55 : 40, bezel: family === 'iphone-duo-folded' ? 9 : 6, statusBar: 49 },
});
const FOLDED = duo('iphone-duo-folded', 466, 678);
const OPEN = duo('iphone-duo-open', 951, 669);

afterEach(() => document.body.replaceChildren());

describe('iPhone Duo geometry', () => {
  it('uses its own screen UI', () => {
    expect(screenUiFor(FOLDED)).toBe('ios-duo');
    expect(screenUiFor(OPEN)).toBe('ios-duo');
  });

  it('matches WebKit’s Safari viewports folded and unfolded, in both orientations', () => {
    expect(pageViewport(FOLDED, 'portrait')).toEqual({ width: 382, height: 618 });
    expect(pageViewport(FOLDED, 'landscape')).toEqual({ width: 594, height: 406 });
    // FrameFit's first orientation is the device's natural one: the open Duo is wide, like a book.
    expect(pageViewport(OPEN, 'portrait')).toEqual({ width: 951, height: 620 });
    expect(pageViewport(OPEN, 'landscape')).toEqual({ width: 669, height: 902 });
  });

  it('keeps the folded side column on the camera side: right in portrait, left in landscape', () => {
    expect(uiInsets(FOLDED, 'portrait')).toMatchObject({ right: DUO_RAIL, left: 0 });
    expect(uiInsets(FOLDED, 'landscape')).toMatchObject({ left: DUO_RAIL, right: 0 });
  });
});

describe('iPhone Duo finish', () => {
  it('is light titanium, folded and unfolded, as in the reference frame', () => {
    for (const f of ['iphone-duo-folded', 'iphone-duo-open'] as const) expect(luminance(defaultColor(f)), f).toBeGreaterThan(0.45);
  });
});

describe('iPhone Duo body', () => {
  // Apple's published sizes: folded 84.1 x 117.8 mm, unfolded 164.6 x 117.8 mm. The body (the
  // drawing less its 6px margin for the buttons) keeps those proportions, and both share a scale.
  const bodyOf = (d: Device) => {
    const b = drawBody(d, 'portrait');
    return { w: b.width - 12, h: b.height - 12 };
  };

  it('matches Apple’s proportions folded and unfolded, at one scale', () => {
    const f = bodyOf(FOLDED);
    const o = bodyOf(OPEN);
    expect(f.h / f.w).toBeCloseTo(117.8 / 84.1, 2);
    expect(o.w / o.h).toBeCloseTo(164.6 / 117.8, 1);
    expect(f.h / 117.8).toBeCloseTo(o.h / 117.8, 0); // px per mm, folded vs unfolded
  });

  it('folded: a punch-hole camera in the top-right corner, centred on the side column (Apple: in the corner, aligned with the controls)', () => {
    const b = drawBody(FOLDED, 'portrait');
    const cam = b.overlay.querySelector('[data-cutout="camera"] circle')!;
    const cx = Number(cam.getAttribute('cx'));
    const cy = Number(cam.getAttribute('cy'));
    // About 7.7% of the screen's width across, as in the reference frame.
    const r = Number(cam.getAttribute('r'));
    expect(2 * r / FOLDED.width).toBeGreaterThan(0.07);
    expect(2 * r / FOLDED.width).toBeLessThan(0.085);
    // Measured from the reference: 50px in from the screen's right edge and 50px down.
    expect(b.screen.x + b.screen.width - cx).toBeCloseTo(50, 0);
    expect(cy - b.screen.y).toBeCloseTo(50, 0);
    expect(b.screen.x + b.screen.width - cx + r).toBeLessThan(DUO_RAIL); // inside the side column
    expect(b.overlay.querySelector('[data-cutout="island"]')).toBeNull();
  });

  it('folded: shaped like a closed book, a metal spine down the left and tight corners on that side', () => {
    const b = drawBody(FOLDED, 'portrait');
    const spine = b.svg.querySelector('[data-part="hinge"]')!;
    // The spine is the left edge itself: outside the glass, and wider than the other edges.
    expect(Number(spine.getAttribute('x')) + Number(spine.getAttribute('width'))).toBeLessThanOrEqual(b.screen.x - FOLDED.frame.bezel);
    expect(Number(spine.getAttribute('width'))).toBeGreaterThanOrEqual(15);
    // Flush with the body: the hinge does not stand out past the frame (PAD = 6).
    expect(Number(spine.getAttribute('x'))).toBeGreaterThanOrEqual(6);
    // Borders on the other three sides, measured from the reference: about 12px.
    expect(b.screen.y - 6).toBe(12);
    expect(b.width - 6 - (b.screen.x + b.screen.width)).toBe(12);
    // Screen corners, clockwise from top-left: tight on the spine side, round on the opening side.
    const [tl, tr, br, bl] = b.screen.radii!;
    expect(tl).toBe(bl);
    expect(tr).toBe(FOLDED.frame.radius);
    expect(br).toBe(FOLDED.frame.radius);
    expect(tl).toBeLessThanOrEqual(2); // square on the spine side, as in the reference
  });

  it('folded: volume buttons on the top edge, one long side button on the right, none on the spine', () => {
    const b = drawBody(FOLDED, 'portrait');
    const parts = [...b.svg.querySelectorAll('[data-part="button"] , [data-part="touch-id"], rect[data-part="button"], rect[data-part="touch-id"]')];
    const boxes = parts.map((p) => (p.tagName === 'g' ? p.querySelector('rect')! : p)).map((r) => ({
      x: Number(r.getAttribute('x')), y: Number(r.getAttribute('y')), w: Number(r.getAttribute('width')), h: Number(r.getAttribute('height')),
    }));
    const top = boxes.filter((r) => r.y < b.screen.y - FOLDED.frame.bezel && r.w > r.h);
    const right = boxes.filter((r) => r.x > b.screen.x + b.screen.width);
    const left = boxes.filter((r) => r.x + r.w < b.screen.x - FOLDED.frame.bezel - 8);
    expect(top).toHaveLength(2);
    expect(right).toHaveLength(1);
    expect(right[0].h / b.screen.height).toBeGreaterThan(0.12);
    expect(left).toHaveLength(0);
  });

  it('folded, turned: the tight corners turn with the spine to the bottom', () => {
    const [tl, tr, br, bl] = drawBody(FOLDED, 'landscape').screen.radii!;
    expect([tl, tr]).toEqual([FOLDED.frame.radius, FOLDED.frame.radius]);
    expect(br).toBeLessThanOrEqual(2);
    expect(bl).toBe(br);
  });

  it('folded: the screen element gets the four corners', () => {
    const stage = createStage(vi.fn<(a: Action) => void>(), vi.fn());
    document.body.append(stage.el);
    stage.update(initialState(FOLDED, 'https://example.com', PREFS), { width: 1200, height: 900 });
    const r = stage.el.querySelector<HTMLElement>('.screen')!.style.borderRadius.split(' ');
    expect(r).toHaveLength(4);
    expect(r[1]).toBe(`${FOLDED.frame.radius}px`);
    expect(r[0]).not.toBe(r[1]);
  });

  it('unfolded: wide like an open book, no visible camera, the fold running top to bottom down the middle', () => {
    const b = drawBody(OPEN, 'portrait');
    expect(b.width).toBeGreaterThan(b.height);
    expect(b.overlay.querySelector('[data-cutout]')).toBeNull();
    const crease = b.overlay.querySelector('[data-part="crease"]')!;
    expect(Number(crease.getAttribute('height'))).toBe(b.screen.height);
    expect(Number(crease.getAttribute('x')) + Number(crease.getAttribute('width')) / 2).toBeCloseTo(b.screen.x + b.screen.width / 2);
  });
});

describe('iPhone Duo screen UI', () => {
  const mk = () => {
    const stage = createStage(vi.fn<(a: Action) => void>(), vi.fn());
    document.body.append(stage.el);
    return stage;
  };

  it('folded: the side column as Safari draws it: time and one status ring, Back and Bookmarks, New Tab and Tabs at the foot', () => {
    const stage = mk();
    stage.update(initialState(FOLDED, 'https://example.com', PREFS), { width: 1200, height: 900 });
    const rail = stage.el.querySelector<HTMLElement>('.duo-rail')!;
    expect(rail.querySelector('.clock')).not.toBeNull();
    expect(rail.querySelector('.duo-ring')).not.toBeNull(); // Wi-Fi inside a battery ring
    const labels = [...rail.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'));
    expect(labels).toEqual(['Back', 'Bookmarks', 'New tab', 'Tabs']);
    const foot = rail.querySelector('.duo-foot')!;
    expect([...foot.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'))).toEqual(['New tab', 'Tabs']);
    const spacer = rail.querySelector('.grow')!;
    expect(spacer.compareDocumentPosition(foot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('folded: a side column with the clock, status icons, Back and More; the address bar below the page', () => {
    const stage = mk();
    stage.update(initialState(FOLDED, 'https://example.com', PREFS), { width: 1200, height: 900 });
    const rail = stage.el.querySelector<HTMLElement>('.screen > .duo-rail')!;
    expect(rail).not.toBeNull();
    expect(rail.classList.contains('left')).toBe(false);
    expect(rail.querySelector('.clock')!.textContent).toMatch(/\d:\d\d/);
    expect(rail.querySelector('[aria-label="Back"]')).not.toBeNull();
    const safari = stage.el.querySelector<HTMLElement>('.safari')!;
    expect(safari.classList.contains('duo')).toBe(true);
    expect(safari.querySelector('.host')!.textContent).toBe('example.com');
    expect(stage.el.querySelector('.duo-base')).not.toBeNull();
    expect(stage.frame().style.width).toBe('382px');
    expect(stage.frame().style.height).toBe('618px');
  });

  it('folded landscape: the column moves to the left', () => {
    const stage = mk();
    stage.update({ ...initialState(FOLDED, 'https://example.com', PREFS), orientation: 'landscape' }, { width: 1200, height: 900 });
    expect(stage.el.querySelector('.duo-rail')!.classList.contains('left')).toBe(true);
    expect(stage.frame().style.width).toBe('594px');
  });

  it('unfolded: a status bar on top, Safari’s bar floating at the bottom, no side column', () => {
    const stage = mk();
    stage.update(initialState(OPEN, 'https://example.com', PREFS), { width: 1200, height: 900 });
    expect(stage.el.querySelector('.duo-rail')).toBeNull();
    expect(stage.el.querySelector<HTMLElement>('.status.ios')!.style.height).toBe('49px');
    const safari = stage.el.querySelector('.safari')!;
    expect(safari.classList.contains('duo-open')).toBe(true);
    expect(safari.classList.contains('compact')).toBe(true);
    expect(stage.frame().style.width).toBe('951px');
    expect(stage.frame().style.height).toBe('620px');
  });

  it('switching back to an ordinary iPhone restores Safari’s floating bottom bar', () => {
    const stage = mk();
    stage.update(initialState(FOLDED, 'https://example.com', PREFS), { width: 1200, height: 900 });
    stage.update(initialState(PHONE, 'https://example.com', PREFS), { width: 1200, height: 900 });
    const safari = stage.el.querySelector<HTMLElement>('.safari')!;
    expect(safari.classList.contains('duo')).toBe(false);
    expect(safari.style.left).toBe('');
    expect(stage.el.querySelector('.duo-rail')).toBeNull();
  });
});
