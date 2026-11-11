export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> = {},
  kids: (Node | null | undefined)[] = [],
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = String(v);
    else if (k === 'text') el.textContent = String(v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of kids) if (kid) el.appendChild(kid);
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function svgIcon(paths: string[], size = 26): SVGSVGElement {
  const s = document.createElementNS(SVG_NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '2');
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    s.appendChild(p);
  }
  return s;
}

// A filled icon on a 16x16 grid (the Gravity UI toolbar icons, gravityIcons.ts).
export function fillIcon(d: string, size = 22): SVGSVGElement {
  const s = document.createElementNS(SVG_NS, 'svg');
  s.setAttribute('viewBox', '0 0 16 16');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('fill', 'none');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(SVG_NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'currentColor');
  p.setAttribute('fill-rule', 'evenodd');
  p.setAttribute('clip-rule', 'evenodd');
  s.appendChild(p);
  return s;
}

// The appearance (light / dark) toggle: a ring, its left half open and its right half hatched.
// FrameFit's own drawing on Gravity UI's 16x16 grid and ring weight, so it sits with them.
const THEME_RING = 'M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1m0 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11';
const THEME_HATCH = 'M8 2.5V13.5M8 4.1L9.41 2.69M8 6.2L10.88 3.32M8 8.3L12.04 4.26M8 10.4L12.9 5.5M8 12.5L13.42 7.08M9.24 13.36L13.36 9.24';
export function themeIcon(size = 22): SVGSVGElement {
  const s = fillIcon(THEME_RING, size);
  const hatch = document.createElementNS(SVG_NS, 'path');
  hatch.setAttribute('d', THEME_HATCH);
  hatch.setAttribute('fill', 'none');
  hatch.setAttribute('stroke', 'currentColor');
  hatch.setAttribute('stroke-width', '1.1');
  s.appendChild(hatch);
  return s;
}

// Constructed stylesheet in real browsers; an inert stub where the API is missing (jsdom).
export function sheet(css: string): CSSStyleSheet {
  if (typeof CSSStyleSheet !== 'undefined' && typeof CSSStyleSheet.prototype.replaceSync === 'function') {
    try {
      const s = new CSSStyleSheet();
      s.replaceSync(css);
      return s;
    } catch {
      /* fall through to the stub */
    }
  }
  return { cssRules: [], replaceSync() {} } as unknown as CSSStyleSheet;
}
