// Pure choice of the colour a phone browser would tint its status bar with. frame.ts supplies
// the DOM reads and a resolver that turns any CSS colour into sRGB.
import type { Rgba } from '../overlay/pageTheme';
import type { ThemeSource } from '../shared/messages';

export interface ThemeMeta {
  content: string;
  media: string;
}

export function rgbaCss(c: Rgba): string {
  const r = Math.round(c.r);
  const g = Math.round(c.g);
  const b = Math.round(c.b);
  if (c.a >= 1) return `rgb(${r}, ${g}, ${b})`;
  return `rgba(${r}, ${g}, ${b}, ${Math.round(c.a * 1000) / 1000})`;
}

// Android Chrome tints only from the meta; Safari also from the background, so the source is kept.
// The first theme-color meta whose media matches and whose value is a visible colour; else the
// first opaque-enough background (body, then html); else white.
export function pickThemeColor(
  metas: readonly ThemeMeta[],
  mediaMatches: (query: string) => boolean,
  backgrounds: readonly string[],
  toRgba: (css: string) => Rgba | null,
): { color: string; source: ThemeSource } {
  const visible = (css: string): string | null => {
    const c = toRgba(css);
    return c && c.a > 0 ? rgbaCss(c) : null;
  };
  for (const m of metas) {
    let ok: boolean;
    try {
      ok = m.media.trim() === '' || mediaMatches(m.media);
    } catch {
      ok = false;
    }
    if (!ok) continue;
    const c = visible(m.content);
    if (c) return { color: c, source: 'meta' };
  }
  for (const bg of backgrounds) {
    const c = visible(bg);
    if (c) return { color: c, source: 'background' };
  }
  return { color: 'rgb(255, 255, 255)', source: 'background' };
}
