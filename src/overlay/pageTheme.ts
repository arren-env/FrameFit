// Page-tinted bars: a real phone paints its status bar in the page's theme-color (or top
// background) and picks white or black content for contrast. Pure helpers; stage.ts applies them.

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number; // 0..1
}

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

const NUM = '[+-]?(?:\\d+\\.?\\d*|\\.\\d+)';
const RGB_FN = new RegExp(
  `^rgba?\\(\\s*(${NUM})\\s*(?:,\\s*|\\s+)(${NUM})\\s*(?:,\\s*|\\s+)(${NUM})\\s*(?:(?:,|\\/)\\s*(${NUM})(%?)\\s*)?\\)$`,
  'i',
);

// Hex (#rgb, #rgba, #rrggbb, #rrggbbaa), rgb()/rgba() with numbers, and `transparent`.
// Other named colours and colour functions return null: the frame resolves those to rgb first.
export function parseColor(css: string): Rgba | null {
  if (typeof css !== 'string') return null;
  const s = css.trim();
  if (/^transparent$/i.test(s)) return { r: 0, g: 0, b: 0, a: 0 };
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s);
  if (hex) {
    let x = hex[1];
    if (x.length <= 4) x = [...x].map((c) => c + c).join('');
    const n = (i: number): number => parseInt(x.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: x.length === 8 ? n(6) / 255 : 1 };
  }
  const fn = RGB_FN.exec(s);
  if (!fn) return null;
  const ch = (v: string): number => Math.round(clamp(Number(v), 0, 255));
  let a = 1;
  if (fn[4] !== undefined) a = clamp(Number(fn[4]) / (fn[5] ? 100 : 1), 0, 1);
  return { r: ch(fn[1]), g: ch(fn[2]), b: ch(fn[3]), a };
}

function luminance({ r, g, b }: Rgba): number {
  const lin = (c: number): number => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

// Dark when white content has more WCAG contrast against the colour than black does.
export function isDark(color: Rgba): boolean {
  const l = luminance(color);
  return (1.05 / (l + 0.05)) > ((l + 0.05) / 0.05);
}

export interface PageTheme {
  bg: string; // normalised rgb(), safe to write into a custom property
  fg: 'light' | 'dark'; // light: white content; dark: black content
}

const WHITE: PageTheme = { bg: 'rgb(255, 255, 255)', fg: 'dark' };

export function themeFor(color: string | null): PageTheme {
  const c = color === null ? null : parseColor(color);
  if (!c || c.a === 0) return WHITE;
  // A translucent colour shows over the white canvas behind it.
  const over = (v: number): number => Math.round(v * c.a + 255 * (1 - c.a));
  const solid: Rgba = { r: over(c.r), g: over(c.g), b: over(c.b), a: 1 };
  return { bg: `rgb(${solid.r}, ${solid.g}, ${solid.b})`, fg: isDark(solid) ? 'light' : 'dark' };
}

// Chrome's omnibox pill on a toolbar of this colour: the stock grey on the default white bar,
// otherwise the bar colour nudged darker (light bars) or lighter (dark bars) so it stays visible.
export function omniTint(bar: PageTheme): string {
  if (bar.bg === WHITE.bg) return '#eef1f6';
  const c = parseColor(bar.bg);
  if (!c) return '#eef1f6';
  const toward = bar.fg === 'dark' ? 0 : 255;
  const k = bar.fg === 'dark' ? 0.08 : 0.14;
  const mix = (v: number): number => Math.round(v + (toward - v) * k);
  return `rgb(${mix(c.r)}, ${mix(c.g)}, ${mix(c.b)})`;
}
