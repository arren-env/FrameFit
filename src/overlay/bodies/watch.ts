import type { Device } from '../../devices/types';
import { Ctx, darken, el, lighten, mix, rrect, type Layout, type ScreenRect } from './svg';

// Apple Watch: rounded case, thick black glass, Digital Crown and side button on the right,
// short band stubs above and below.

type Size = { width: number; height: number };

export function drawWatch(c: Ctx, d: Device, s: Size): Layout {
  const e = 6;
  const b = d.frame.bezel;
  const w = s.width + 2 * (b + e);
  const h = s.height + 2 * (b + e);
  const band = Math.round(h * 0.2);
  const crownW = 9;
  const x = 0;
  const y = band - 6;
  const R = d.frame.radius + b + e;
  const screen: ScreenRect = { x: x + e + b, y: y + e + b, width: s.width, height: s.height, radius: d.frame.radius };
  const color = c.color;

  // Bands, behind the case: soft rounded ends, shading across the width, a lug shadow.
  const strap = mix(color, '#1c1d21', 0.72);
  const bw = Math.round(w * 0.68);
  const bx = (w - bw) / 2;
  const fillV = c.linear('band', [[0, darken(strap, 0.35)], [0.18, lighten(strap, 0.1)], [0.5, lighten(strap, 0.04)], [0.82, lighten(strap, 0.1)], [1, darken(strap, 0.35)]], [0, 0, 1, 0]);
  const er = Math.round(bw * 0.22);
  el('path', { d: `M${bx} ${y + 12}V${er}Q${bx} 0 ${bx + er} 0H${bx + bw - er}Q${bx + bw} 0 ${bx + bw} ${er}V${y + 12}Z`, fill: fillV, 'data-part': 'band' }, c.body);
  const yb = y + h;
  const end = yb + band - 6;
  el('path', { d: `M${bx} ${yb - 12}V${end - er}Q${bx} ${end} ${bx + er} ${end}H${bx + bw - er}Q${bx + bw} ${end} ${bx + bw} ${end - er}V${yb - 12}Z`, fill: fillV, 'data-part': 'band' }, c.body);
  for (const ly of [y - 3, yb]) el('rect', { x: bx, y: ly, width: bw, height: 3, fill: '#000000', 'fill-opacity': 0.45 }, c.body);

  // Crown with ridges, and the flat side button.
  const crownY = y + h * 0.22;
  const crownH = h * 0.2;
  const crown = el('g', { 'data-part': 'crown' }, c.body);
  el('rect', { x: w - 4, y: crownY, width: crownW + 4, height: crownH, rx: 3, fill: c.linear('crown', [[0, darken(color, 0.3)], [0.5, lighten(color, 0.45)], [1, darken(color, 0.2)]], [0, 0, 0, 1]) }, crown);
  for (let i = 1; i < 8; i++) {
    el('rect', { x: w + 1, y: crownY + (crownH * i) / 8 - 0.4, width: crownW - 2, height: 0.8, fill: darken(color, 0.4), 'fill-opacity': 0.6 }, crown);
  }
  el('rect', {
    x: w - 3, y: y + h * 0.53, width: 6.5, height: h * 0.24, rx: 2.5,
    fill: c.linear('side', [[0, lighten(color, 0.3)], [1, darken(color, 0.3)]], [0, 0, 1, 0]),
    'data-part': 'side-button',
  }, c.body);

  // Case: polished edge in two tones, highlight, black glass, screen well.
  el('path', {
    d: rrect(x, y, w, h, R),
    fill: c.linear('edge', [[0, lighten(color, 0.55)], [0.3, darken(color, 0.2)], [0.6, lighten(color, 0.3)], [1, darken(color, 0.35)]]),
    'data-part': 'edge', 'data-r': R,
  }, c.body);
  el('path', { d: rrect(x + e * 0.5, y + e * 0.5, w - e, h - e, R - e * 0.5), fill: c.linear('ring', [[0, lighten(color, 0.4)], [1, darken(color, 0.3)]], [0, 0, 0, 1]) }, c.body);
  el('path', { d: rrect(x + 0.75, y + 0.75, w - 1.5, h - 1.5, R - 0.75), fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.35, 'stroke-width': 1.5 }, c.body);
  el('path', { d: rrect(x + e, y + e, w - 2 * e, h - 2 * e, R - e), fill: '#040405' }, c.body);
  el('path', { d: rrect(x + e, y + e, w - 2 * e, h - 2 * e, R - e), fill: c.linear('sheen', [[0, '#ffffff', 0.1], [0.5, '#ffffff', 0]]) }, c.body);
  el('path', { d: rrect(screen.x - 0.5, screen.y - 0.5, s.width + 1, s.height + 1, screen.radius + 0.5), fill: '#000000' }, c.body);

  return { width: w + crownW, height: yb + band - 6, screen };
}
