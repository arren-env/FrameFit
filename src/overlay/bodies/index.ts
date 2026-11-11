import { defaultColor } from '../../devices/families';
import type { Device } from '../../devices/types';
import { canRotate, screenSize, type Orientation } from '../../sim/geometry';
import { iphoneDuo, iphoneHome, iphoneIsland, iphoneNotched } from './apple';
import { drawAndroid, isAndroidFamily } from './android';
import { drawLaptop, drawMonitor, drawStudioDisplay } from './computers';
import { Ctx, el, rrect, type Layout, type ScreenRect } from './svg';
import { drawIpad } from './tablets';
import { drawWatch } from './watch';

export type { ScreenRect } from './svg';

// Pixels the drawing reaches beyond the screen rect on each side.
export interface Extent {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface BodyDrawing {
  svg: SVGSVGElement; // the body, laid out under the screen
  overlay: SVGSVGElement; // cut-outs and creases, laid out over the screen and its UI
  screen: ScreenRect; // where the screen sits inside the drawing
  extent: Extent;
  width: number;
  height: number;
}

type Size = { width: number; height: number };

// Custom devices: a plain dark body with an outline, no metal and no cut-out.
function drawPlain(c: Ctx, d: Device, s: Size): Layout {
  const b = d.frame.bezel;
  const w = s.width + 2 * b;
  const h = s.height + 2 * b;
  const r = d.frame.radius;
  el('path', { d: rrect(1, 1, w - 2, h - 2, r + b), fill: c.color, stroke: '#555555', 'stroke-width': 2, 'data-part': 'edge', 'data-r': r + b }, c.body);
  return { width: w, height: h, screen: { x: b, y: b, width: s.width, height: s.height, radius: r } };
}

function layout(c: Ctx, d: Device, s: Size): Layout {
  const f = d.frame.family;
  switch (f) {
    case 'iphone-pro':
      return iphoneIsland(c, d, s, true);
    case 'iphone':
      return iphoneIsland(c, d, s, false);
    case 'iphone-notch':
      return iphoneNotched(c, d, s);
    case 'iphone-home':
      return iphoneHome(c, d, s);
    case 'iphone-duo-folded':
    case 'iphone-duo-open':
      return iphoneDuo(c, d, s, f === 'iphone-duo-open');
    case 'ipad-pro':
    case 'ipad':
    case 'ipad-mini':
      return drawIpad(c, d, s);
    case 'macbook-notch':
    case 'macbook':
    case 'laptop':
      return drawLaptop(c, d, s);
    case 'monitor':
      return drawMonitor(c, d, s);
    case 'studio-display':
    case 'studio-display-xdr':
      return drawStudioDisplay(c, d, s, f === 'studio-display');
    case 'apple-watch':
      return drawWatch(c, d, s);
    default:
      return isAndroidFamily(f) ? drawAndroid(c, d, s) : drawPlain(c, d, s);
  }
}

function root(cls: string, w: number, h: number, defs: SVGDefsElement, g: SVGGElement, transform: string | null): SVGSVGElement {
  const svg = el('svg', { class: cls, width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(defs);
  const wrap = el('g', transform ? { transform } : {}, svg);
  wrap.append(g);
  return svg;
}

// Draws the device in portrait, then turns it a quarter anticlockwise for landscape so the top
// edge (and its cut-out) moves to the left, as when a phone is turned onto its side.
export function drawBody(device: Device, o: Orientation): BodyDrawing {
  const c = new Ctx(device.frame.color ?? defaultColor(device.frame.family));
  const p = layout(c, device, screenSize(device, 'portrait'));
  const turn = o === 'landscape' && canRotate(device);
  const ps = p.screen;
  const portraitExtent: Extent = {
    top: ps.y,
    left: ps.x,
    right: p.width - ps.x - ps.width,
    bottom: p.height - ps.y - ps.height,
  };
  const width = turn ? p.height : p.width;
  const height = turn ? p.width : p.height;
  const transform = turn ? `matrix(0 -1 1 0 0 ${p.width})` : null;
  const extent: Extent = turn
    ? { left: portraitExtent.top, right: portraitExtent.bottom, top: portraitExtent.right, bottom: portraitExtent.left }
    : portraitExtent;
  // Turned a quarter anticlockwise, each corner moves one place back: the portrait top-right
  // becomes the top-left, and so on.
  const screen: ScreenRect = turn
    ? {
      x: ps.y, y: p.width - ps.x - ps.width, width: ps.height, height: ps.width, radius: ps.radius,
      ...(ps.radii ? { radii: [ps.radii[1], ps.radii[2], ps.radii[3], ps.radii[0]] as ScreenRect['radii'] } : {}),
    }
    : ps;
  return {
    svg: root('body', width, height, c.bodyDefs, c.body, transform),
    overlay: root('cutouts', width, height, c.overDefs, c.over, transform),
    screen,
    extent,
    width,
    height,
  };
}
