import type { Size } from '../sim/geometry';

// Screenshots of the drawn device. The worker captures the visible tab (sim/capture); this module
// hides the overlay's own controls around that capture, crops the result to the device or its
// screen and cuts away everything outside the device outline. Pure parts are exported for tests.

export type ShotKind = 'frame' | 'screen';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

// What a capture needs from the stage, read after the UI is hidden and the scale applied.
export interface Measured {
  box: Box; // device (frame) or screen (screen) rect, CSS px
  radius: number | number[]; // screen corner radius (or four, clockwise from top-left), CSS px at the current scale
  parts: SVGSVGElement[]; // the body and cut-out SVGs, for the frame mask
  view: Size; // the drawing's own size (the SVGs' viewBox)
  viewport: Size; // the window in CSS px; the capture covers exactly this
  dpr: number; // fallback ratio if the viewport size is unusable
}

// Capture pixels per CSS px, read off the image itself: it covers the whole viewport.
export function captureRatio(imageWidth: number, viewportWidth: number, dpr: number): number {
  return Number.isFinite(viewportWidth) && viewportWidth > 0 ? imageWidth / viewportWidth : dpr;
}

const SAFE = /[^a-z0-9.-]/g;
const pad = (n: number): string => String(n).padStart(2, '0');

// framefit-<device-id>-<host>-<yyyymmdd-hhmmss>.png, local time.
export function shotFileName(deviceId: string, host: string, at: Date): string {
  const id = deviceId.toLowerCase().replace(SAFE, '') || 'device';
  const h = host.toLowerCase().replace(SAFE, '') || 'page';
  const date = `${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(at.getDate())}`;
  const time = `${pad(at.getHours())}${pad(at.getMinutes())}${pad(at.getSeconds())}`;
  return `framefit-${id}-${h}-${date}-${time}.png`;
}

export function scaleBox(b: Box, k: number): Box {
  return { x: b.x * k, y: b.y * k, width: b.width * k, height: b.height * k };
}

const EPS = 1e-6;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

// The CSS-px rect in whole capture pixels, rounded outwards and clamped to the image.
export function cropRect(r: Box, dpr: number, imgW: number, imgH: number): Box {
  const x0 = clamp(Math.floor(r.x * dpr + EPS), 0, imgW);
  const y0 = clamp(Math.floor(r.y * dpr + EPS), 0, imgH);
  const x1 = clamp(Math.ceil((r.x + r.width) * dpr - EPS), 0, imgW);
  const y1 = clamp(Math.ceil((r.y + r.height) * dpr - EPS), 0, imgH);
  return { x: x0, y: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0) };
}

// High resolution: 100% if the device fits the window there, else the largest scale that fits.
// A larger zoom the user chose is kept while it still fits.
export function shotScale(current: number, body: Size, win: Size): number {
  const best = Math.min(win.width / body.width, win.height / body.height);
  if (!Number.isFinite(best) || best <= 0) return current;
  const target = Math.min(1, best);
  return current > target && current <= best ? current : target;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

// One self-contained SVG of the drawn device (body plus cut-outs) at `out` pixels, for the alpha
// mask. Built from clones with createElementNS and serialised with XMLSerializer.
export function maskSvg(parts: SVGSVGElement[], view: Size, out: Size): string {
  const root = document.createElementNS(SVG_NS, 'svg');
  root.setAttribute('width', String(out.width));
  root.setAttribute('height', String(out.height));
  root.setAttribute('viewBox', `0 0 ${view.width} ${view.height}`);
  for (const p of parts) {
    const c = p.cloneNode(true) as SVGSVGElement;
    c.removeAttribute('class'); // no page stylesheet applies to an image, and no shadow is wanted
    c.setAttribute('x', '0');
    c.setAttribute('y', '0');
    root.appendChild(c);
  }
  return new XMLSerializer().serializeToString(root);
}

export function dataUrlToBlob(url: string): Blob {
  const m = /^data:([a-z0-9.+/-]+);base64,([a-z0-9+/=]*)$/i.exec(url);
  if (!m) throw new Error('The capture was not an image.');
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: m[1] });
}

type Draw = Pick<CanvasRenderingContext2D, 'drawImage' | 'globalCompositeOperation'>;
type DrawPath = Draw & Pick<CanvasRenderingContext2D, 'beginPath' | 'roundRect' | 'fill' | 'fillStyle'>;

// Device with frame: the crop, then only the pixels the device drawing covers. `maskBox` is the
// device in capture pixels before clamping, so the mask stays aligned when the crop is clamped.
export function composeFrame(ctx: Draw, shot: CanvasImageSource, crop: Box, mask: CanvasImageSource, maskBox: Box): void {
  ctx.drawImage(shot, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(mask, maskBox.x - crop.x, maskBox.y - crop.y, maskBox.width, maskBox.height);
  ctx.globalCompositeOperation = 'source-over';
}

export const scaleRadius = (r: number | number[], k: number): number | number[] =>
  Array.isArray(r) ? r.map((v) => v * k) : r * k;

// Screen only: the crop, cut to the screen's rounded rectangle.
export function composeScreen(ctx: DrawPath, shot: CanvasImageSource, crop: Box, screen: Box, radius: number | number[]): void {
  ctx.drawImage(shot, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.roundRect(screen.x - crop.x, screen.y - crop.y, screen.width, screen.height, radius);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

export interface ShotDeps {
  prepare(kind: ShotKind): () => void; // hides the UI (and sets the scale); returns the restore
  frames(): Promise<void>; // lets the hidden state paint
  measure(kind: ShotKind): Measured;
  capture(): Promise<string>; // PNG data URL of the visible tab
  render(kind: ShotKind, dataUrl: string, m: Measured): Promise<Blob>;
}

// The UI is hidden only for the capture itself and is restored whatever happens.
export async function takeShot(kind: ShotKind, deps: ShotDeps): Promise<Blob> {
  let restore: (() => void) | null = null;
  let dataUrl: string;
  let m: Measured;
  try {
    restore = deps.prepare(kind);
    await deps.frames();
    m = deps.measure(kind);
    dataUrl = await deps.capture();
  } finally {
    restore?.();
  }
  return deps.render(kind, dataUrl, m);
}

// Hides the given elements (toolbar, panel, toast) and marks the stage: no transitions and no body
// shadow while shooting; a screen-only shot also hides the cut-outs drawn over the screen.
export function hideForShot(stage: HTMLElement, hide: HTMLElement[], kind: ShotKind): () => void {
  const before = hide.map((el) => el.style.visibility);
  for (const el of hide) el.style.visibility = 'hidden';
  stage.classList.add('shooting');
  if (kind === 'screen') stage.classList.add('shot-screen');
  return () => {
    hide.forEach((el, i) => (el.style.visibility = before[i]));
    stage.classList.remove('shooting', 'shot-screen');
  };
}

export function nextFrames(n = 2): Promise<void> {
  return new Promise((resolve) => {
    const step = (left: number): void => {
      if (left === 0) resolve();
      else requestAnimationFrame(() => step(left - 1));
    };
    step(n);
  });
}

async function svgImage(svg: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  return img;
}

function toPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode the image.'))), 'image/png'),
  );
}

// Browser only: decodes the capture, crops and masks it on a canvas, and encodes a PNG.
export async function renderShot(kind: ShotKind, dataUrl: string, m: Measured): Promise<Blob> {
  const shot = await createImageBitmap(dataUrlToBlob(dataUrl));
  try {
    const k = captureRatio(shot.width, m.viewport.width, m.dpr);
    const crop = cropRect(m.box, k, shot.width, shot.height);
    if (crop.width < 1 || crop.height < 1) throw new Error('The device is not on screen.');
    const canvas = document.createElement('canvas');
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not draw the image.');
    const px = scaleBox(m.box, k);
    if (kind === 'frame') {
      const out = { width: Math.ceil(px.width), height: Math.ceil(px.height) };
      const mask = await svgImage(maskSvg(m.parts, m.view, out));
      composeFrame(ctx, shot, crop, mask, px);
    } else {
      composeScreen(ctx, shot, crop, px, scaleRadius(m.radius, k));
    }
    return await toPng(canvas);
  } finally {
    shot.close();
  }
}

// Saves through a temporary <a download> clicked inside the overlay's closed shadow root, so page
// scripts never see the blob URL in their DOM. No downloads permission needed. The URL is revoked
// shortly after: at once can cancel the download before it starts.
export function downloadBlob(blob: Blob, name: string, container: ParentNode & Node): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.hidden = true;
  container.appendChild(a);
  try {
    a.click();
  } finally {
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
}
