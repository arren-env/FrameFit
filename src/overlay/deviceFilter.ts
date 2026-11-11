import type { Device } from '../devices/types';

export interface Group {
  key: string;
  label: string;
  devices: Device[];
}

const ORDER: { key: string; label: string }[] = [
  { key: 'favourites', label: 'Favourites' },
  { key: 'recent', label: 'Recent' },
  { key: 'custom', label: 'Custom' },
  { key: 'android', label: 'Android Phones' },
  { key: 'ios', label: 'iPhones' },
  { key: 'tablet', label: 'Tablets' },
  { key: 'desktop', label: 'Desktops' },
  { key: 'watch', label: 'Watches' },
];

function categoryKey(d: Device): string {
  if (d.category === 'phone') return d.platform === 'ios' ? 'ios' : 'android';
  if (d.category === 'tablet') return 'tablet';
  if (d.category === 'desktop') return 'desktop';
  return 'watch';
}

function byYearThenName(a: Device, b: Device): number {
  // Newest first; devices without a year come after dated ones.
  const ay = a.year ?? -Infinity;
  const by = b.year ?? -Infinity;
  if (ay !== by) return by > ay ? 1 : -1;
  return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
}

// Name, brand, kind (phone, tablet, desktop, watch) or platform (ios, android, ...); a bare
// number matches either side of the screen.
function matches(d: Device, q: string): boolean {
  if ([d.name, d.brand, d.category, d.platform].some((s) => s.toLowerCase().includes(q))) return true;
  return /^\d+$/.test(q) && (d.width === Number(q) || d.height === Number(q));
}

export function groupDevices(all: Device[], opts: { query: string; favourites: string[]; recents: string[] }): Group[] {
  const q = opts.query.trim().toLowerCase();
  const pool = q ? all.filter((d) => matches(d, q)) : all;
  const buckets = new Map<string, Device[]>(ORDER.map((g) => [g.key, []]));

  if (!q) {
    const favs = new Set(opts.favourites);
    const recents = new Set(opts.recents);
    for (const d of pool) {
      if (favs.has(d.id)) buckets.get('favourites')!.push(d);
      if (recents.has(d.id)) buckets.get('recent')!.push(d);
    }
  }
  for (const d of pool) buckets.get(d.custom ? 'custom' : categoryKey(d))!.push(d);

  // Recent follows the recents list, newest first; every other group is by year, then name.
  const recentRank = new Map<string, number>();
  opts.recents.forEach((id, i) => {
    if (!recentRank.has(id)) recentRank.set(id, i);
  });
  const byRecency = (a: Device, b: Device): number => recentRank.get(a.id)! - recentRank.get(b.id)!;
  return ORDER.map((g) => ({ ...g, devices: buckets.get(g.key)!.sort(g.key === 'recent' ? byRecency : byYearThenName) })).filter(
    (g) => g.devices.length > 0,
  );
}
