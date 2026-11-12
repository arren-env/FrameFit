// Phone browsers lay a page out at the width its viewport meta asks for, and at 980px when it
// has none, then scale it to the screen. Chrome ignores viewport metas inside an iframe, so the
// simulated frame reports this width and the overlay lays the frame out at it (stage.ts).
// null: the page asks for the device's own width.

export const DEFAULT_LAYOUT_WIDTH = 980;
const MIN_WIDTH = 200;
const MAX_WIDTH = 5000;

export function clampLayoutWidth(n: unknown): number | null {
  if (typeof n !== 'number' || !Number.isFinite(n)) return null;
  return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(n)));
}

// content: the content attribute of the page's last viewport meta, or null when it has none.
export function layoutWidthFor(content: string | null): number | null {
  if (content === null) return DEFAULT_LAYOUT_WIDTH;
  const props = new Map<string, string>();
  for (const part of content.split(/[,;]/)) {
    const [k, v] = part.split('=');
    if (k && v !== undefined) props.set(k.trim().toLowerCase(), v.trim().toLowerCase());
  }
  const width = props.get('width');
  if (width === 'device-width') return null;
  if (width !== undefined && /^\d+(\.\d+)?$/.test(width)) return clampLayoutWidth(Number(width));
  // No usable width: an initial-scale means the device's width, as both Safari and Chrome do.
  if (props.has('initial-scale')) return null;
  return DEFAULT_LAYOUT_WIDTH;
}

export function viewportContent(doc: Document): string | null {
  const metas = doc.querySelectorAll<HTMLMetaElement>('meta[name="viewport" i]');
  const last = metas[metas.length - 1];
  return last ? last.getAttribute('content') ?? '' : null;
}
