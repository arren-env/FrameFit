// Original filled status-bar glyphs in currentColor, sized in em so they follow the bar's font.
// The shapes approximate each platform's look (iOS practice, news coverage of Android 16 and
// One UI 7); they are drawn from scratch, not traced from any artwork.

const NS = 'http://www.w3.org/2000/svg';

type Attrs = Record<string, string | number>;

function node<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, kids: Node[] = []): SVGElementTagNameMap[K] {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const kid of kids) el.appendChild(kid);
  return el;
}

const f = (n: number): string => String(Math.round(n * 100) / 100);

// w x h is the glyph's size in px at a bar font of `base` px.
function glyph(cls: string, w: number, h: number, base: number, kids: Node[]): SVGSVGElement {
  return node('svg', {
    class: `sg ${cls}`,
    viewBox: `0 0 ${w} ${h}`,
    width: `${f(w / base)}em`,
    height: `${f(h / base)}em`,
    fill: 'currentColor',
    'aria-hidden': 'true',
    focusable: 'false',
  }, kids);
}

type Pt = [number, number];

// A polygon with each corner rounded by up to r.
function roundPoly(pts: Pt[], r: number): string {
  const n = pts.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const toward = (q: Pt): Pt => {
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const len = Math.hypot(dx, dy);
      const k = Math.min(r, len / 2) / len;
      return [p[0] + dx * k, p[1] + dy * k];
    };
    const a = toward(pts[(i + n - 1) % n]);
    const b = toward(pts[(i + 1) % n]);
    d += `${i === 0 ? 'M' : 'L'}${f(a[0])} ${f(a[1])}Q${f(p[0])} ${f(p[1])} ${f(b[0])} ${f(b[1])}`;
  }
  return `${d}Z`;
}

// Point at radius r, angle t (radians from straight up) around (cx, cy).
const polar = (cx: number, cy: number, r: number, t: number): Pt => [cx + r * Math.sin(t), cy - r * Math.cos(t)];

// A ring segment between radii r0 and r1, spanning +-t; rounded ends when `round`.
function band(cx: number, cy: number, r0: number, r1: number, t: number, round: boolean): string {
  const oL = polar(cx, cy, r1, -t);
  const oR = polar(cx, cy, r1, t);
  const iR = polar(cx, cy, r0, t);
  const iL = polar(cx, cy, r0, -t);
  const c = (r1 - r0) / 2;
  const end = (p: Pt): string => (round ? `A${f(c)} ${f(c)} 0 0 1 ${f(p[0])} ${f(p[1])}` : `L${f(p[0])} ${f(p[1])}`);
  return `M${f(oL[0])} ${f(oL[1])}A${f(r1)} ${f(r1)} 0 0 1 ${f(oR[0])} ${f(oR[1])}${end(iR)}A${f(r0)} ${f(r0)} 0 0 0 ${f(iL[0])} ${f(iL[1])}${end(oL)}Z`;
}

// A pie slice of radius r spanning +-t, its corners softened by a round-joined edge of width k.
function wedge(cx: number, cy: number, r: number, t: number, k: number): SVGPathElement {
  const L = polar(cx, cy, r, -t);
  const R = polar(cx, cy, r, t);
  return node('path', {
    d: `M${f(cx)} ${f(cy)}L${f(L[0])} ${f(L[1])}A${f(r)} ${f(r)} 0 0 1 ${f(R[0])} ${f(R[1])}Z`,
    stroke: 'currentColor',
    'stroke-width': k,
    'stroke-linejoin': 'round',
  });
}

const path = (d: string, attrs: Attrs = {}): SVGPathElement => node('path', { d, ...attrs });
const rect = (x: number, y: number, w: number, h: number, rx: number, attrs: Attrs = {}): SVGRectElement =>
  node('rect', { x: f(x), y: f(y), width: f(w), height: f(h), rx: f(rx), ...attrs });

// Battery number drawn in the bar's background colour over the fill (see .knock in styles.ts).
function knockText(x: number, y: number, size: number, text: string): SVGTextElement {
  const t = node('text', {
    class: 'knock',
    x: f(x),
    y: f(y),
    'font-size': size,
    'font-weight': 700,
    'text-anchor': 'middle',
    'dominant-baseline': 'central',
  });
  t.textContent = text;
  return t;
}

// --- iOS and iPadOS -------------------------------------------------------------------------

export function iosSignal(base: number): SVGSVGElement {
  const heights = [4.2, 6.6, 9.2, 12];
  return glyph('sg-signal', 17, 12, base, heights.map((h, i) => rect(i * 4.67, 12 - h, 3, h, 1)));
}

export function iosWifi(base: number): SVGSVGElement {
  const cx = 8;
  const cy = 11.4;
  const t = (43 * Math.PI) / 180;
  return glyph('sg-wifi', 16, 12, base, [
    wedge(cx, cy, 3.1, t, 1.3),
    path(band(cx, cy, 5.2, 7.5, t, true)),
    path(band(cx, cy, 9.1, 11.4, t, true)),
  ]);
}

// level: 0..1. Outline and cap at 35%; the level is solid.
export function iosBattery(base: number, level: number): SVGSVGElement {
  const inner = 19 * Math.min(1, Math.max(0, level));
  return glyph('sg-battery', 25.5, 12, base, [
    rect(0.5, 0.5, 22, 11, 3.6, { fill: 'none', stroke: 'currentColor', 'stroke-opacity': 0.35 }),
    rect(2, 2, inner, 8, 2, { class: 'level' }),
    path('M23.8 4.1a2.1 2.1 0 0 1 0 3.8z', { 'fill-opacity': 0.4 }),
  ]);
}

// --- Android: Pixel (AOSP, Android 16 style) ------------------------------------------------

export function pixelWifi(base: number): SVGSVGElement {
  return glyph('sg-wifi', 16, 12, base, [wedge(8, 11, 9.6, (45 * Math.PI) / 180, 2)]);
}

export function pixelSignal(base: number): SVGSVGElement {
  return glyph('sg-signal', 12, 12, base, [path(roundPoly([[0.6, 11.4], [11.4, 11.4], [11.4, 0.6]], 1.3))]);
}

export function pixelBattery(base: number, level: number): SVGSVGElement {
  const w = 22;
  const fill = Math.max(11, w * Math.min(1, Math.max(0, level)));
  return glyph('sg-battery bat-pixel', 24, 12, base, [
    rect(0, 0.5, w, 11, 5.5, { 'fill-opacity': 0.35 }),
    rect(0, 0.5, fill, 11, 5.5, { class: 'level' }),
    rect(22.7, 4, 1.3, 4, 0.65, { 'fill-opacity': 0.35 }),
    knockText(10.2, 6.2, 8.4, String(Math.round(level * 100))),
  ]);
}

// --- Android: Samsung (One UI 7 style) ------------------------------------------------------

export function samsungWifi(base: number): SVGSVGElement {
  const cx = 7.5;
  const cy = 11.4;
  const t = (45 * Math.PI) / 180;
  return glyph('sg-wifi', 15, 12, base, [
    wedge(cx, cy, 3.2, t, 0.8),
    path(band(cx, cy, 4.7, 7.3, t, false)),
    path(band(cx, cy, 8.8, 11.2, t, false)),
  ]);
}

export function samsungSignal(base: number): SVGSVGElement {
  const heights = [3.4, 6.2, 9, 12];
  return glyph('sg-signal', 12.8, 12, base, heights.map((h, i) => rect(i * 3.6, 12 - h, 2, h, 0.6)));
}

export function samsungBattery(base: number, level: number): SVGSVGElement {
  const w = 20.6;
  const fill = Math.max(7, w * Math.min(1, Math.max(0, level)));
  return glyph('sg-battery bat-samsung', 22, 11, base, [
    rect(0, 0, w, 11, 3.6, { 'fill-opacity': 0.35 }),
    rect(0, 0, fill, 11, 3.6, { class: 'level' }),
    rect(21.1, 3.5, 0.9, 4, 0.45, { 'fill-opacity': 0.35 }),
    knockText(9.6, 5.7, 8, String(Math.round(level * 100))),
  ]);
}
