// Small SVG toolkit for the device bodies. Everything is built with createElementNS.

const NS = 'http://www.w3.org/2000/svg';

export type Attrs = Record<string, string | number>;

export function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (parent) parent.appendChild(e);
  return e;
}

const r2 = (n: number): number => Math.round(n * 100) / 100;

// Rounded-rect path. Radius is clamped so it never exceeds half a side.
export function rrect(x: number, y: number, w: number, h: number, r: number): string {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  if (k === 0) return `M${r2(x)} ${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z`;
  return (
    `M${r2(x + k)} ${r2(y)}H${r2(x + w - k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x + w)} ${r2(y + k)}` +
    `V${r2(y + h - k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x + w - k)} ${r2(y + h)}` +
    `H${r2(x + k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x)} ${r2(y + h - k)}` +
    `V${r2(y + k)}A${r2(k)} ${r2(k)} 0 0 1 ${r2(x + k)} ${r2(y)}Z`
  );
}

// Corner radii clockwise from top-left: [tl, tr, br, bl].
export type Radii = [number, number, number, number];

// A rounded rectangle whose corners differ (the folded iPhone Duo: tight on the spine side).
export function rrect4(x: number, y: number, w: number, h: number, r: Radii): string {
  const k = r.map((v) => Math.max(0, Math.min(v, w / 2, h / 2)));
  const [tl, tr, br, bl] = k;
  const arc = (v: number, ex: number, ey: number): string => (v ? `A${r2(v)} ${r2(v)} 0 0 1 ${r2(ex)} ${r2(ey)}` : '');
  return (
    `M${r2(x + tl)} ${r2(y)}H${r2(x + w - tr)}${arc(tr, x + w, y + tr)}` +
    `V${r2(y + h - br)}${arc(br, x + w - br, y + h)}` +
    `H${r2(x + bl)}${arc(bl, x, y + h - bl)}` +
    `V${r2(y + tl)}${arc(tl, x + tl, y)}Z`
  );
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
export const lighten = (c: string, t: number): string => mix(c, '#ffffff', t);
export const darken = (c: string, t: number): string => mix(c, '#000000', t);

export function luminance(c: string): number {
  const [r, g, b] = rgb(c);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

let counter = 0;

// One drawing: two groups (body under the screen, overlay above it) and their defs.
export class Ctx {
  readonly prefix = `ff${++counter}`;
  readonly bodyDefs = el('defs');
  readonly overDefs = el('defs');
  readonly body = el('g');
  readonly over = el('g');
  constructor(readonly color: string) {}

  id(name: string): string {
    return `${this.prefix}-${name}`;
  }

  // Linear gradient in the body (or overlay) defs; returns a url() fill.
  linear(name: string, stops: [number, string, number?][], dir: [number, number, number, number] = [0, 0, 1, 1], over = false): string {
    const g = el('linearGradient', { id: this.id(name), x1: dir[0], y1: dir[1], x2: dir[2], y2: dir[3] }, over ? this.overDefs : this.bodyDefs);
    for (const [offset, c, opacity] of stops) {
      el('stop', { offset, 'stop-color': c, ...(opacity === undefined ? {} : { 'stop-opacity': opacity }) }, g);
    }
    return `url(#${this.id(name)})`;
  }

  radial(name: string, stops: [number, string, number?][], over = false): string {
    const g = el('radialGradient', { id: this.id(name), cx: 0.42, cy: 0.38, r: 0.62 }, over ? this.overDefs : this.bodyDefs);
    for (const [offset, c, opacity] of stops) {
      el('stop', { offset, 'stop-color': c, ...(opacity === undefined ? {} : { 'stop-opacity': opacity }) }, g);
    }
    return `url(#${this.id(name)})`;
  }
}

export interface ScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  radii?: Radii; // set when the corners differ; radius is then the largest
}

// What a family drawer returns, in portrait (unrotated) coordinates.
export interface Layout {
  width: number;
  height: number;
  screen: ScreenRect;
}

// A camera lens: dark ring, blue-black glass and a small glint.
export function lens(parent: Element, cx: number, cy: number, r: number): void {
  el('circle', { cx, cy, r, fill: '#07080b' }, parent);
  el('circle', { cx, cy, r: r * 0.62, fill: '#101a2e' }, parent);
  el('circle', { cx: cx - r * 0.12, cy: cy - r * 0.12, r: r * 0.3, fill: '#1f3560' }, parent);
  el('circle', { cx: cx - r * 0.3, cy: cy - r * 0.32, r: Math.max(0.6, r * 0.14), fill: '#ffffff', 'fill-opacity': 0.35 }, parent);
}
