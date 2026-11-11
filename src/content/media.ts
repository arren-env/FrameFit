import { swapScheme } from './scheme';

// Exact media-query overrides for a simulated frame. Compound queries fall through
// so a mix such as "(hover: none) and (pointer: fine)" is not answered wrongly.
function norm(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, '');
}

export function mediaOverride(query: string, touch: boolean): boolean | undefined {
  let q = norm(query);
  let negate = false;
  if (q.startsWith('not')) {
    negate = true;
    q = q.slice(3);
  }
  const table: Record<string, boolean> = {};
  if (touch) {
    table['(hover:none)'] = true;
    table['(hover:hover)'] = false;
    table['(any-hover:none)'] = true;
    table['(any-hover:hover)'] = false;
    table['(pointer:coarse)'] = true;
    table['(pointer:fine)'] = false;
    table['(any-pointer:coarse)'] = true;
    table['(any-pointer:fine)'] = false;
  }
  if (!Object.prototype.hasOwnProperty.call(table, q)) return undefined;
  const matches = table[q];
  return negate ? !matches : matches;
}

// swap: the frame's chosen light or dark scheme differs from the computer's (see scheme.ts), so
// the query is asked with dark and light swapped. The list still reports the page's own text.
export function installMediaOverride(win: Window, touch: boolean, swap = false): void {
  const orig = win.matchMedia.bind(win);
  win.matchMedia = (query: string): MediaQueryList => {
    const forced = mediaOverride(query, touch);
    const asked = swap ? swapScheme(String(query)) : query;
    const list = orig(asked);
    const renamed = asked !== query;
    if ((forced === undefined || list.matches === forced) && !renamed) return list;
    return new Proxy(list, {
      get(target, prop) {
        if (prop === 'matches') return forced ?? target.matches;
        if (prop === 'media' && renamed) return String(query);
        const value: unknown = Reflect.get(target, prop, target);
        return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value;
      },
    });
  };
}
