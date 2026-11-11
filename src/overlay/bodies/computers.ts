import type { Device } from '../../devices/types';
import { Ctx, darken, el, lens, lighten, mix, rrect, type Layout, type ScreenRect } from './svg';

// Laptops (lid with screen, webcam or notch, hinge, base) and the desktop monitor (shell, chin,
// stand). Desktops never rotate.

type Size = { width: number; height: number };

// Rounded top corners, tighter bottom corners.
function lidPath(x: number, y: number, w: number, h: number, rt: number, rb: number): string {
  return (
    `M${x + rt} ${y}H${x + w - rt}A${rt} ${rt} 0 0 1 ${x + w} ${y + rt}V${y + h - rb}A${rb} ${rb} 0 0 1 ${x + w - rb} ${y + h}` +
    `H${x + rb}A${rb} ${rb} 0 0 1 ${x} ${y + h - rb}V${y + rt}A${rt} ${rt} 0 0 1 ${x + rt} ${y}Z`
  );
}

function macNotch(c: Ctx, s: ScreenRect): void {
  const nw = Math.round(s.width * 0.122);
  const nh = 32;
  const cx = s.x + s.width / 2;
  const l = cx - nw / 2;
  const r = cx + nw / 2;
  const t = s.y;
  const g = el('g', { 'data-cutout': 'notch' }, c.over);
  el('path', {
    d: `M${l - 4} ${t}A4 4 0 0 1 ${l} ${t + 4}V${t + nh - 8}A8 8 0 0 0 ${l + 8} ${t + nh}H${r - 8}A8 8 0 0 0 ${r} ${t + nh - 8}V${t + 4}A4 4 0 0 1 ${r + 4} ${t}Z`,
    fill: '#000000',
  }, g);
  lens(g, cx, t + 15, 4);
}

export function drawLaptop(c: Ctx, d: Device, s: Size): Layout {
  const mac = d.frame.family !== 'laptop';
  const notch = d.frame.family === 'macbook-notch';
  const rim = 2.5;
  const b = d.frame.bezel;
  const bTop = notch ? b : Math.round(b * 1.25);
  const lidW = s.width + 2 * (b + rim);
  const lidH = s.height + bTop + b + 2 * rim;
  const baseW = Math.round(lidW * (mac ? 1.1 : 1.08));
  const baseH = Math.max(12, Math.round(lidH * 0.034));
  const hingeH = Math.max(4, Math.round(lidH * 0.007));
  const x = (baseW - lidW) / 2;
  const y = 0;
  const screen: ScreenRect = { x: x + rim + b, y: y + rim + bTop, width: s.width, height: s.height, radius: d.frame.radius };
  const color = c.color;

  // Lid: coloured rim, black glass, screen well.
  el('path', {
    d: lidPath(x, y, lidW, lidH, 16, 6),
    fill: c.linear('rim', [[0, lighten(color, 0.3)], [0.5, color], [1, darken(color, 0.25)]], [0, 0, 1, 1]),
    'data-part': 'lid',
  }, c.body);
  el('path', { d: lidPath(x + rim, y + rim, lidW - 2 * rim, lidH - 2 * rim, 14, 4), fill: '#060607' }, c.body);
  el('path', {
    d: lidPath(x + rim, y + rim, lidW - 2 * rim, lidH - 2 * rim, 14, 4),
    fill: c.linear('sheen', [[0, '#ffffff', 0.07], [0.4, '#ffffff', 0]], [0, 0, 1, 1]),
  }, c.body);
  el('path', { d: rrect(screen.x - 0.5, screen.y - 0.5, s.width + 1, s.height + 1, screen.radius + 0.5), fill: '#000000' }, c.body);
  if (!notch) {
    const g = el('g', { 'data-part': 'webcam' }, c.body);
    lens(g, x + lidW / 2, y + rim + bTop / 2, 3);
  }

  // Hinge, then the base slab with its thumb lip.
  const hy = y + lidH;
  el('rect', {
    x: x + lidW * 0.02, y: hy, width: lidW * 0.96, height: hingeH,
    fill: c.linear('hinge', [[0, '#111214'], [0.5, mix(color, '#000000', 0.6)], [1, '#1b1c1f']], [0, 0, 0, 1]),
  }, c.body);
  const by = hy + hingeH;
  const base = el('g', { 'data-part': 'base' }, c.body);
  const br = Math.round(baseH * 0.9);
  el('path', {
    d: `M0 ${by}H${baseW}V${by + baseH - br}A${br} ${br} 0 0 1 ${baseW - br * 1.6} ${by + baseH}H${br * 1.6}A${br} ${br} 0 0 1 0 ${by + baseH - br}Z`,
    fill: c.linear('base', [[0, lighten(color, mac ? 0.5 : 0.25)], [0.18, lighten(color, 0.12)], [0.7, color], [1, darken(color, 0.4)]], [0, 0, 0, 1]),
  }, base);
  el('rect', { x: 0, y: by, width: baseW, height: 1.2, fill: '#ffffff', 'fill-opacity': 0.45 }, base);
  const lipW = Math.round(lidW * 0.15);
  const lipH = Math.round(baseH * 0.42);
  el('path', {
    d: `M${baseW / 2 - lipW / 2} ${by}H${baseW / 2 + lipW / 2}V${by + lipH - 4}A4 4 0 0 1 ${baseW / 2 + lipW / 2 - 4} ${by + lipH}H${baseW / 2 - lipW / 2 + 4}A4 4 0 0 1 ${baseW / 2 - lipW / 2} ${by + lipH - 4}Z`,
    fill: darken(color, 0.22),
  }, base);

  if (notch) macNotch(c, screen);
  return { width: baseW, height: by + baseH, screen };
}

export function drawMonitor(c: Ctx, d: Device, s: Size): Layout {
  const shell = 4;
  const b = d.frame.bezel;
  const chin = Math.round(b * 2.4);
  const w = s.width + 2 * (b + shell);
  const h = s.height + b + chin + 2 * shell;
  const neckW = Math.round(w * 0.09);
  const neckH = Math.round(h * 0.1);
  const footW = Math.round(w * 0.3);
  const footH = Math.max(10, Math.round(h * 0.028));
  const screen: ScreenRect = { x: shell + b, y: shell + b, width: s.width, height: s.height, radius: d.frame.radius };
  const alu = mix(c.color, '#a3a5a9', 0.75);

  const stand = el('g', { 'data-part': 'stand' }, c.body);
  const nx = (w - neckW) / 2;
  el('path', {
    d: `M${nx} ${h - 8}H${nx + neckW}L${nx + neckW * 0.92} ${h + neckH}H${nx + neckW * 0.08}Z`,
    fill: c.linear('neck', [[0, darken(alu, 0.3)], [0.5, lighten(alu, 0.25)], [1, darken(alu, 0.35)]], [0, 0, 1, 0]),
  }, stand);
  el('path', {
    d: rrect((w - footW) / 2, h + neckH - 1, footW, footH, footH * 0.45),
    fill: c.linear('foot', [[0, lighten(alu, 0.4)], [0.35, alu], [1, darken(alu, 0.35)]], [0, 0, 0, 1]),
  }, stand);

  el('path', {
    d: rrect(0, 0, w, h, 8),
    fill: c.linear('shell', [[0, lighten(c.color, 0.25)], [0.5, c.color], [1, darken(c.color, 0.3)]], [0, 0, 1, 1]),
    'data-part': 'shell',
  }, c.body);
  el('path', { d: rrect(shell, shell, w - 2 * shell, h - 2 * shell, 5), fill: '#060607' }, c.body);
  el('path', {
    d: rrect(shell, shell, w - 2 * shell, h - 2 * shell, 5),
    fill: c.linear('sheen', [[0, '#ffffff', 0.06], [0.4, '#ffffff', 0]], [0, 0, 1, 1]),
  }, c.body);
  el('path', { d: rrect(screen.x - 0.5, screen.y - 0.5, s.width + 1, s.height + 1, screen.radius + 0.5), fill: '#000000' }, c.body);
  el('circle', { cx: w - shell - b - 10, cy: h - shell - chin / 2, r: 1.8, fill: '#3b3d42' }, c.body);
  return { width: w, height: h + neckH + footH - 1, screen };
}

// Apple Studio Display and Studio Display XDR: an even black glass border inside a thin aluminium
// edge, the camera at top centre, and an aluminium arm down to a flat foot. Proportions follow
// Apple's specs (62.3 cm wide, 47.8 cm tall on the stand, 27-inch 16:9 panel). The tilt stand
// shows its round hinge opening just below the display; the height-adjustable stand (XDR) does not.
export function drawStudioDisplay(c: Ctx, d: Device, s: Size, tiltStand: boolean): Layout {
  const rim = 3;
  const b = d.frame.bezel;
  const w = s.width + 2 * (b + rim);
  const h = s.height + 2 * (b + rim);
  const standH = Math.round(h * 0.32);
  const neckW = Math.round(w * 0.245);
  const footW = Math.round(neckW * 1.06);
  const footH = Math.max(8, Math.round(h * 0.012));
  const screen: ScreenRect = { x: rim + b, y: rim + b, width: s.width, height: s.height, radius: d.frame.radius };
  const alu = c.color;

  const stand = el('g', { 'data-part': 'stand' }, c.body);
  const nx = (w - neckW) / 2;
  const neckTop = h - Math.round(h * 0.05);
  const neckBottom = h + standH - footH;
  el('rect', {
    x: nx, y: neckTop, width: neckW, height: neckBottom - neckTop,
    // A flat aluminium slab, not a round post: an even face with narrow chamfers at its edges.
    fill: c.linear('neck', [[0, darken(alu, 0.3)], [0.015, lighten(alu, 0.35)], [0.04, lighten(alu, 0.12)], [0.96, lighten(alu, 0.06)], [0.985, darken(alu, 0.12)], [1, darken(alu, 0.35)]], [0, 0, 1, 0]),
  }, stand);
  // The arm's lower bend catches the light above the foot.
  el('rect', { x: nx, y: neckBottom - Math.round(footH * 1.4), width: neckW, height: Math.round(footH * 1.4),
    fill: c.linear('bend', [[0, '#ffffff', 0], [1, darken(alu, 0.25), 0.55]], [0, 0, 0, 1]) }, stand);
  el('path', {
    d: rrect((w - footW) / 2, neckBottom, footW, footH, Math.min(4, footH / 2)),
    fill: c.linear('foot', [[0, lighten(alu, 0.35)], [0.5, alu], [1, darken(alu, 0.4)]], [0, 0, 0, 1]),
  }, stand);
  for (const fx of [(w - footW) / 2 + footW * 0.04, (w + footW) / 2 - footW * 0.04 - footW * 0.07]) {
    el('rect', { x: fx, y: neckBottom + footH - 1, width: footW * 0.07, height: 3, rx: 1.5, fill: '#2a2b2e' }, stand);
  }
  if (tiltStand) {
    const r = Math.round(neckW * 0.12);
    el('circle', {
      cx: w / 2, cy: h + Math.round(r * 0.15), r,
      fill: lighten(alu, 0.55), stroke: darken(alu, 0.2), 'stroke-width': 3, 'data-part': 'stand-hole',
    }, stand);
  }

  // Display: aluminium edge, black glass, the screen well, the camera.
  el('path', {
    d: rrect(0, 0, w, h, 12),
    fill: c.linear('edge', [[0, lighten(alu, 0.3)], [0.5, alu], [1, darken(alu, 0.3)]], [0, 0, 1, 1]),
    'data-part': 'shell',
  }, c.body);
  el('path', { d: rrect(rim, rim, w - 2 * rim, h - 2 * rim, 10), fill: '#050506' }, c.body);
  el('path', {
    d: rrect(rim, rim, w - 2 * rim, h - 2 * rim, 10),
    fill: c.linear('sheen', [[0, '#ffffff', 0.06], [0.4, '#ffffff', 0]], [0, 0, 1, 1]),
  }, c.body);
  el('path', { d: rrect(screen.x - 0.5, screen.y - 0.5, s.width + 1, s.height + 1, screen.radius + 0.5), fill: '#000000' }, c.body);
  const cam = el('g', { 'data-part': 'camera' }, c.body);
  lens(cam, w / 2, rim + b / 2, 4);
  return { width: w, height: neckBottom + footH + 2, screen };
}
