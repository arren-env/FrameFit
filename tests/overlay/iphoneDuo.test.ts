import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Device } from '../../src/devices/types';
import { styleForFamily } from '../../src/devices/families';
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
  frame: { family, style: styleForFamily(family), radius: 40, bezel: 6, statusBar: 49 },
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

describe('iPhone Duo body', () => {
  it('folded: a small round camera in the top-right corner, centred on the side column (Apple: in the corner, aligned with the controls)', () => {
    const b = drawBody(FOLDED, 'portrait');
    const cam = b.overlay.querySelector('[data-cutout="camera"] circle')!;
    const cx = Number(cam.getAttribute('cx'));
    const cy = Number(cam.getAttribute('cy'));
    expect(Number(cam.getAttribute('r'))).toBeLessThan(10);
    expect(cx).toBeCloseTo(b.screen.x + b.screen.width - DUO_RAIL / 2);
    expect(cy - b.screen.y).toBeLessThan(DUO_RAIL / 2); // in the corner, so it stays inside the column when turned
    expect(b.overlay.querySelector('[data-cutout="island"]')).toBeNull();
  });

  it('folded: the spine is a thin edge on the left, not a bar across the front', () => {
    const b = drawBody(FOLDED, 'portrait');
    const spine = b.svg.querySelector('[data-part="hinge"]')!;
    expect(Number(spine.getAttribute('x')) + Number(spine.getAttribute('width'))).toBeLessThanOrEqual(b.screen.x - FOLDED.frame.bezel);
    expect(Number(spine.getAttribute('width'))).toBeLessThanOrEqual(3);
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

  it('folded: the side column follows Apple’s order: status, then Back and Forward, then More at the foot', () => {
    const stage = mk();
    stage.update(initialState(FOLDED, 'https://example.com', PREFS), { width: 1200, height: 900 });
    const rail = stage.el.querySelector<HTMLElement>('.duo-rail')!;
    const order = [...rail.querySelectorAll('.clock, .sg-battery, [aria-label="Back"], [aria-label="Forward"], [aria-label="More"]')]
      .map((e) => e.getAttribute('aria-label') ?? (e.classList.contains('clock') ? 'clock' : 'battery'));
    expect(order).toEqual(['clock', 'battery', 'Back', 'Forward', 'More']);
    const spacer = rail.querySelector('.grow')!;
    expect(spacer.compareDocumentPosition(rail.querySelector('[aria-label="Forward"]')!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
    expect(spacer.compareDocumentPosition(rail.querySelector('[aria-label="More"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('folded: a side column with the clock, status icons, Back and More; the address bar below the page', () => {
    const stage = mk();
    stage.update(initialState(FOLDED, 'https://example.com', PREFS), { width: 1200, height: 900 });
    const rail = stage.el.querySelector<HTMLElement>('.screen > .duo-rail')!;
    expect(rail).not.toBeNull();
    expect(rail.classList.contains('left')).toBe(false);
    expect(rail.querySelector('.clock')!.textContent).toMatch(/\d:\d\d/);
    expect(rail.querySelector('.sg-battery')).not.toBeNull();
    expect(rail.querySelector('[aria-label="Back"]')).not.toBeNull();
    expect(rail.querySelector('[aria-label="More"]')).not.toBeNull();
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

  it('unfolded: a status bar and Safari’s bar at the top, no side column', () => {
    const stage = mk();
    stage.update(initialState(OPEN, 'https://example.com', PREFS), { width: 1200, height: 900 });
    expect(stage.el.querySelector('.duo-rail')).toBeNull();
    expect(stage.el.querySelector<HTMLElement>('.status.ios')!.style.height).toBe('49px');
    expect(stage.el.querySelector('.safari')!.classList.contains('duo-top')).toBe(true);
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
