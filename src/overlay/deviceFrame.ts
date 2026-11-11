import type { Device } from '../devices/types';
import type { Orientation } from '../sim/geometry';
import { drawBody, type BodyDrawing } from './bodies';

// Mounts the drawn device body around the screen element: the body SVG goes under the screen,
// the cut-out SVG over it (above the status bar and browser bars). The device element is sized
// to the drawing, so the stage can fit the real drawn bounds. A drawing is rebuilt only when
// something that shapes it changes.

const mounted = new WeakMap<HTMLElement, { key: string; body: BodyDrawing }>();

function keyOf(d: Device, o: Orientation): string {
  return JSON.stringify([d.frame, d.width, d.height, d.category, d.platform, d.name, d.year ?? null, o]);
}

export function applyBody(deviceEl: HTMLElement, screenEl: HTMLElement, device: Device, o: Orientation): BodyDrawing {
  const key = keyOf(device, o);
  let entry = mounted.get(deviceEl);
  if (!entry || entry.key !== key || entry.body.svg.parentNode !== deviceEl) {
    for (const old of [...deviceEl.querySelectorAll(':scope > svg.body, :scope > svg.cutouts')]) old.remove();
    const body = drawBody(device, o);
    screenEl.before(body.svg);
    screenEl.after(body.overlay);
    entry = { key, body };
    mounted.set(deviceEl, entry);
  }
  const { body } = entry;
  deviceEl.dataset.family = device.frame.family;
  deviceEl.dataset.frame = device.frame.style;
  deviceEl.dataset.orientation = o;
  deviceEl.style.width = `${body.width}px`;
  deviceEl.style.height = `${body.height}px`;
  const s = body.screen;
  screenEl.style.left = `${s.x}px`;
  screenEl.style.top = `${s.y}px`;
  screenEl.style.width = `${s.width}px`;
  screenEl.style.height = `${s.height}px`;
  screenEl.style.borderRadius = s.radii ? s.radii.map((r) => `${r}px`).join(' ') : `${s.radius}px`;
  return body;
}
