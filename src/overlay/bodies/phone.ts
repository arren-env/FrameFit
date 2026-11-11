import { Ctx, darken, el, lens, lighten, luminance, mix, rrect, rrect4, type Layout, type ScreenRect } from './svg';

// Shared body for every phone-shaped family (and the unfolded Fold): a metal edge with two
// tones and a highlight, black glass, the screen well, side buttons and a cut-out layer.

export type Finish = 'polished' | 'satin' | 'plastic';

export interface Button {
  side: 'L' | 'R' | 'T';
  at: number; // start, as a fraction of the body height (or width for 'T')
  len: number; // length, same unit
  part?: string; // data-part, default "button"
  depth?: number;
}

export interface PhoneOptions {
  screen: { width: number; height: number };
  radius: number; // screen corner radius
  bezel: number; // glass between screen and edge
  bezelTop?: number;
  bezelBottom?: number;
  edge: number; // metal band thickness
  outerRadius?: number;
  finish: Finish;
  buttons: Button[];
  antenna?: number[]; // fractions of the height where the side bands are cut
  // A book-style fold seen closed: the left corners are tight (screen radius spineRadius) and the
  // left edge is a thicker metal spine. Every other corner keeps `radius`.
  spineRadius?: number;
  spineWidth?: number; // extra metal on the spine side: the hinge's width, outside the glass
  cutout?: (c: Ctx, s: ScreenRect) => void;
  front?: (c: Ctx, body: { x: number; y: number; w: number; h: number }, s: ScreenRect) => void;
}

const PAD = 6; // room for the side buttons

// Light finishes need deeper shadows to read as metal; dark ones need brighter highlights.
function edgeStops(c: string, f: Finish): [number, string][] {
  const l = luminance(c);
  const dk = 0.16 + 0.3 * l;
  const lt = 0.5 - 0.25 * l;
  if (f === 'polished') {
    return [[0, lighten(c, lt + 0.2)], [0.2, darken(c, dk + 0.15)], [0.48, lighten(c, lt + 0.05)], [0.74, darken(c, dk + 0.2)], [1, lighten(c, lt * 0.6)]];
  }
  if (f === 'plastic') return [[0, lighten(c, lt * 0.45)], [0.5, c], [1, darken(c, dk * 0.8)]];
  return [[0, lighten(c, lt)], [0.28, darken(c, dk * 0.7)], [0.55, lighten(c, lt * 0.55)], [0.8, darken(c, dk)], [1, lighten(c, lt * 0.25)]];
}

export function drawButtons(c: Ctx, buttons: Button[], x: number, y: number, w: number, h: number): void {
  const l = luminance(c.color);
  const side = c.linear('btn', [[0, darken(c.color, 0.25 + 0.3 * l)], [0.5, lighten(c.color, 0.45 - 0.2 * l)], [1, darken(c.color, 0.2 + 0.25 * l)]], [0, 0, 1, 0]);
  const top = c.linear('btnv', [[0, lighten(c.color, 0.45 - 0.2 * l)], [1, darken(c.color, 0.25 + 0.3 * l)]], [0, 0, 0, 1]);
  const outline = { stroke: '#000000', 'stroke-opacity': 0.45, 'stroke-width': 0.6 };
  for (const b of buttons) {
    const d = b.depth ?? 3.5;
    const part = b.part ?? 'button';
    if (b.side === 'T') {
      el('rect', { x: x + b.at * w, y: y - d, width: b.len * w, height: d + 3, rx: 1.5, fill: top, ...outline, 'data-part': part }, c.body);
    } else {
      const bx = b.side === 'L' ? x - d : x + w - 3;
      const by = y + b.at * h;
      const g = el('g', { 'data-part': part }, c.body);
      el('rect', { x: bx, y: by, width: d + 3, height: b.len * h, rx: 1.6, fill: side, ...outline }, g);
      if (part === 'camera-control') {
        // Flush sapphire face with a darker inset.
        el('rect', { x: b.side === 'L' ? bx + 0.6 : bx + 3.4, y: by + 2, width: d - 1, height: b.len * h - 4, rx: 1, fill: darken(c.color, 0.45) }, g);
      }
    }
  }
}

export function drawPhone(c: Ctx, o: PhoneOptions): Layout {
  const bt = o.bezelTop ?? o.bezel;
  const bb = o.bezelBottom ?? o.bezel;
  const e = o.edge;
  const sw = o.spineWidth ?? 0;
  const w = o.screen.width + 2 * (o.bezel + e) + sw;
  const h = o.screen.height + bt + bb + 2 * e;
  const x = PAD;
  const y = PAD;
  const R = o.outerRadius ?? o.radius + o.bezel + e;
  const sr = o.spineRadius;
  const RL = sr === undefined ? R : sr + o.bezel + e;
  // A rounded rectangle inset by `i` from the body outline: every layer below keeps the shape.
  const shape = (sx: number, sy: number, sw: number, sh: number, i: number): string =>
    sr === undefined ? rrect(sx, sy, sw, sh, R - i) : rrect4(sx, sy, sw, sh, [RL - i, R - i, R - i, RL - i]);
  const screen: ScreenRect = { x: x + e + sw + o.bezel, y: y + e + bt, width: o.screen.width, height: o.screen.height, radius: o.radius };
  if (sr !== undefined) screen.radii = [sr, o.radius, o.radius, sr];

  drawButtons(c, o.buttons, x, y, w, h);

  // Metal edge: diagonal gradient, then an inner band in a second tone (the chamfer).
  el('path', { d: shape(x, y, w, h, 0), fill: c.linear('edge', edgeStops(c.color, o.finish)), 'data-part': 'edge', 'data-r': R }, c.body);
  const band = o.finish === 'plastic' ? 0.18 : o.finish === 'polished' ? 0.5 : 0.32;
  el('path', {
    d: shape(x + e * 0.5, y + e * 0.5, w - e, h - e, e * 0.5),
    fill: c.linear('band', [[0, lighten(c.color, band)], [0.45, mix(c.color, '#000000', 0.05)], [1, darken(c.color, band * 0.9)]], [0, 0, 0, 1]),
  }, c.body);
  // Highlight just inside the rim, and a dark hairline at the very edge for definition.
  el('path', { d: shape(x + 1.25, y + 1.25, w - 2.5, h - 2.5, 1.25), fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.3, 'stroke-width': 1 }, c.body);
  el('path', { d: shape(x + 0.4, y + 0.4, w - 0.8, h - 0.8, 0.4), fill: 'none', stroke: '#000000', 'stroke-opacity': 0.55, 'stroke-width': 0.8 }, c.body);
  for (const a of o.antenna ?? []) {
    for (const ax of [x, x + w - e]) el('rect', { x: ax, y: y + a * h, width: e, height: 2.5, fill: darken(c.color, 0.45), 'fill-opacity': 0.75 }, c.body);
  }

  // Black glass with a faint sheen, then the screen well.
  el('path', { d: shape(x + e + sw, y + e, w - 2 * e - sw, h - 2 * e, e), fill: '#050506', stroke: '#000000', 'stroke-width': 1 }, c.body);
  el('path', {
    d: shape(x + e + sw, y + e, w - 2 * e - sw, h - 2 * e, e),
    fill: c.linear('sheen', [[0, '#ffffff', 0.09], [0.45, '#ffffff', 0]], [0, 0, 1, 1]),
  }, c.body);
  const well = screen.radii
    ? rrect4(screen.x - 0.5, screen.y - 0.5, screen.width + 1, screen.height + 1, screen.radii.map((v) => v + 0.5) as [number, number, number, number])
    : rrect(screen.x - 0.5, screen.y - 0.5, screen.width + 1, screen.height + 1, screen.radius + 0.5);
  el('path', { d: well, fill: '#000000' }, c.body);

  o.front?.(c, { x, y, w, h }, screen);
  o.cutout?.(c, screen);
  return { width: w + 2 * PAD, height: h + 2 * PAD, screen };
}

// ---- Cut-outs, drawn over the screen. Each group carries data-cutout. ----

// iw: the island's width. 126 until the iPhone 18 Pro, whose island Apple calls "smaller"
// without giving a size; see SMALL_ISLAND in apple.ts.
export function island(c: Ctx, s: ScreenRect, iw = 126): void {
  const ih = 37;
  const x = s.x + (s.width - iw) / 2;
  const y = s.y + 11;
  const g = el('g', { 'data-cutout': 'island' }, c.over);
  el('rect', { x, y, width: iw, height: ih, rx: ih / 2, fill: '#000000' }, g);
  lens(g, x + iw - 20, y + ih / 2, 6.5);
}

// Concave shoulders where the cut-out meets the top edge, rounded bottom corners.
function notchPath(cx: number, top: number, nw: number, nh: number, s: number, r: number): string {
  const l = cx - nw / 2;
  const rr = cx + nw / 2;
  const b = top + nh;
  return (
    `M${l - s} ${top}A${s} ${s} 0 0 1 ${l} ${top + s}V${b - r}A${r} ${r} 0 0 0 ${l + r} ${b}` +
    `H${rr - r}A${r} ${r} 0 0 0 ${rr} ${b - r}V${top + s}A${s} ${s} 0 0 1 ${rr + s} ${top}Z`
  );
}

function speaker(g: Element, cx: number, cy: number, w: number, h: number): void {
  el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: '#141518', stroke: '#26282c', 'stroke-width': 0.8 }, g);
}

export function iphoneNotch(c: Ctx, s: ScreenRect, wide: boolean): void {
  const nw = wide ? 209 : 162;
  const nh = wide ? 30 : 32;
  const cx = s.x + s.width / 2;
  const g = el('g', { 'data-cutout': 'notch' }, c.over);
  el('path', { d: notchPath(cx, s.y, nw, nh, 6, 20), fill: '#000000' }, g);
  speaker(g, cx, s.y + 8, 50, 5);
  lens(g, cx + (wide ? 44 : 38), s.y + 15, 5);
}

export function hole(c: Ctx, cx: number, cy: number, r: number): void {
  const g = el('g', { 'data-cutout': 'hole' }, c.over);
  el('circle', { cx, cy, r: r + 0.6, fill: '#1a1b1e' }, g);
  lens(g, cx, cy, r);
}

export function waterdrop(c: Ctx, s: ScreenRect): void {
  const cx = s.x + s.width / 2;
  const t = s.y;
  const g = el('g', { 'data-cutout': 'waterdrop' }, c.over);
  el('path', {
    d: `M${cx - 26} ${t}C${cx - 15} ${t} ${cx - 15.5} ${t + 25} ${cx} ${t + 25}C${cx + 15.5} ${t + 25} ${cx + 15} ${t} ${cx + 26} ${t}Z`,
    fill: '#000000',
  }, g);
  lens(g, cx, t + 13, 5);
}

export function androidNotch(c: Ctx, s: ScreenRect, wide: boolean): void {
  const cx = s.x + s.width / 2;
  const nw = wide ? s.width * 0.4 : s.width * 0.22;
  const nh = wide ? 30 : 25;
  const g = el('g', { 'data-cutout': wide ? 'notch-wide' : 'notch' }, c.over);
  el('path', { d: notchPath(cx, s.y, nw, nh, 6, wide ? 15 : 11), fill: '#000000' }, g);
  if (wide) {
    speaker(g, cx, s.y + 6, 46, 3);
    lens(g, cx + nw * 0.3, s.y + 15, 5);
    lens(g, cx + nw * 0.16, s.y + 15, 3);
    el('circle', { cx: cx - nw * 0.24, cy: s.y + 15, r: 3.2, fill: '#0c0d10' }, g);
    el('circle', { cx: cx - nw * 0.33, cy: s.y + 15, r: 2.2, fill: '#1b0d10' }, g);
  } else {
    speaker(g, cx + 10, s.y + 7, 26, 3);
    lens(g, cx - 14, s.y + 13, 4.5);
  }
}

// A soft fold line across the screen: barely there, like a crease under light.
export function crease(c: Ctx, s: ScreenRect, vertical: boolean): void {
  const fill = c.linear(
    'crease',
    [[0, '#000000', 0], [0.42, '#000000', 0.05], [0.55, '#ffffff', 0.07], [1, '#ffffff', 0]],
    vertical ? [0, 0, 1, 0] : [0, 0, 0, 1],
    true,
  );
  const t = 16;
  el('rect', vertical
    ? { x: s.x + s.width / 2 - t / 2, y: s.y, width: t, height: s.height, fill, 'data-part': 'crease' }
    : { x: s.x, y: s.y + s.height / 2 - t / 2, width: s.width, height: t, fill, 'data-part': 'crease' }, c.over);
}
