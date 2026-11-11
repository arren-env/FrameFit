import { describe, it, expect } from 'vitest';
import { createSettings, type Store } from '../../src/storage/settings';

function memStore(initial: Record<string, unknown> = {}): Store & { data: Record<string, unknown> } {
  const data: Record<string, unknown> = { ...initial };
  return {
    data,
    async get(key) {
      return data[key];
    },
    async set(key, value) {
      data[key] = value;
    },
  };
}

const validInput = () => ({
  name: 'My Phone',
  category: 'phone',
  platform: 'android',
  width: 400,
  height: 800,
  pixelRatio: 2,
  userAgent: 'UA/1.0',
});

const validDevice = () => ({
  id: 'stored-one',
  name: 'Stored',
  brand: 'Custom',
  category: 'phone',
  platform: 'android',
  width: 400,
  height: 800,
  pixelRatio: 2,
  userAgent: 'UA/1.0',
  frame: { style: 'plain', radius: 24, bezel: 12, statusBar: 0 },
  year: 2024,
  source: 'custom',
  custom: true,
});

describe('custom devices', () => {
  it('saves a valid device with defaults', async () => {
    const s = createSettings(memStore());
    const r = await s.saveCustomDevice(validInput());
    expect(r.ok).toBe(true);
    const list = await s.getCustomDevices();
    expect(list).toHaveLength(1);
    expect(list[0].custom).toBe(true);
    expect(list[0].source).toBe('custom');
    expect(list[0].id).toMatch(/^custom-[a-z0-9]{8}$/);
    expect(list[0].brand).toBe('Custom');
    expect(list[0].year).toBe(new Date().getFullYear());
    expect(list[0].frame).toEqual({ family: 'plain', style: 'plain', radius: 24, bezel: 12, statusBar: 0 });
  });

  it('forces custom and source even if input says otherwise', async () => {
    const s = createSettings(memStore());
    await s.saveCustomDevice({ ...validInput(), custom: false, source: 'https://example.com' });
    const [d] = await s.getCustomDevices();
    expect(d.custom).toBe(true);
    expect(d.source).toBe('custom');
  });

  it('rejects an invalid device and stores nothing', async () => {
    const store = memStore();
    const s = createSettings(store);
    const r = await s.saveCustomDevice({ ...validInput(), width: 0 });
    expect(r.ok).toBe(false);
    expect(await s.getCustomDevices()).toEqual([]);
    expect(store.data.customDevices).toBeUndefined();
  });

  it('rejects non-object input', async () => {
    const s = createSettings(memStore());
    expect((await s.saveCustomDevice(null)).ok).toBe(false);
  });

  it('replaces by id without changing the count', async () => {
    const s = createSettings(memStore());
    await s.saveCustomDevice({ ...validInput(), id: 'same' });
    await s.saveCustomDevice({ ...validInput(), id: 'same', name: 'Renamed' });
    const list = await s.getCustomDevices();
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe('Renamed');
  });

  it('caps at 50 devices', async () => {
    const s = createSettings(memStore());
    for (let i = 0; i < 50; i++) {
      expect((await s.saveCustomDevice({ ...validInput(), id: `d-${i}` })).ok).toBe(true);
    }
    const r = await s.saveCustomDevice({ ...validInput(), id: 'one-more' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.join(' ')).toContain('50');
    expect(await s.getCustomDevices()).toHaveLength(50);
    // replacing at the cap is still allowed
    expect((await s.saveCustomDevice({ ...validInput(), id: 'd-3', name: 'X' })).ok).toBe(true);
  });

  it('delete removes the device from favourites and recents', async () => {
    const s = createSettings(memStore());
    await s.saveCustomDevice({ ...validInput(), id: 'gone' });
    await s.toggleFavourite('gone');
    await s.toggleFavourite('keep');
    await s.pushRecent('gone');
    await s.pushRecent('keep');
    await s.deleteCustomDevice('gone');
    expect(await s.getCustomDevices()).toEqual([]);
    expect(await s.getFavourites()).toEqual(['keep']);
    expect(await s.getRecents()).toEqual(['keep']);
  });
});

describe('favourites and recents', () => {
  it('toggleFavourite twice returns to empty', async () => {
    const s = createSettings(memStore());
    expect(await s.toggleFavourite('a')).toEqual(['a']);
    expect(await s.toggleFavourite('a')).toEqual([]);
    expect(await s.getFavourites()).toEqual([]);
  });

  it('pushRecent keeps 8, newest first', async () => {
    const s = createSettings(memStore());
    for (let i = 0; i < 10; i++) await s.pushRecent(`d${i}`);
    const r = await s.getRecents();
    expect(r).toHaveLength(8);
    expect(r[0]).toBe('d9');
    expect(r[7]).toBe('d2');
  });

  it('pushing an existing id moves it to the front without duplicating', async () => {
    const s = createSettings(memStore());
    await s.pushRecent('a');
    await s.pushRecent('b');
    await s.pushRecent('c');
    expect(await s.pushRecent('a')).toEqual(['a', 'c', 'b']);
  });
});

describe('prefs', () => {
  it('returns defaults', async () => {
    const s = createSettings(memStore());
    expect(await s.getPrefs()).toEqual({ lastDeviceId: null, zoom: 'fit', orientation: 'portrait', scheme: null, frameless: false });
  });

  it('setPrefs merges and persists', async () => {
    const s = createSettings(memStore());
    const p = await s.setPrefs({ zoom: 0.5, lastDeviceId: 'x' });
    expect(p).toEqual({ lastDeviceId: 'x', zoom: 0.5, orientation: 'portrait', scheme: null, frameless: false });
    expect(await s.getPrefs()).toEqual(p);
  });
});

describe('corrupted data', () => {
  it('customDevices as a string gives []', async () => {
    const s = createSettings(memStore({ customDevices: 'garbage' }));
    expect(await s.getCustomDevices()).toEqual([]);
  });

  it('skips invalid records without throwing', async () => {
    const s = createSettings(memStore({ customDevices: [validDevice(), { width: 'x' }, null] }));
    const list = await s.getCustomDevices();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe('stored-one');
  });

  it('bad prefs fields fall back to defaults', async () => {
    const s = createSettings(memStore({ prefs: { zoom: 'banana', theme: 7, orientation: 'sideways' } }));
    expect(await s.getPrefs()).toEqual({ lastDeviceId: null, zoom: 'fit', orientation: 'portrait', scheme: null, frameless: false });
  });

  it('tolerates and drops a stored theme from older versions', async () => {
    const s = createSettings(memStore({ prefs: { theme: 'light', zoom: 0.75, orientation: 'landscape', scheme: null } }));
    expect(await s.getPrefs()).toEqual({ lastDeviceId: null, zoom: 0.75, orientation: 'landscape', scheme: null, frameless: false });
    expect(await s.setPrefs({ zoom: 1 })).toEqual({ lastDeviceId: null, zoom: 1, orientation: 'landscape', scheme: null, frameless: false });
  });

  it('clamps numeric zoom', async () => {
    const s = createSettings(memStore({ prefs: { zoom: 5 } }));
    expect((await s.getPrefs()).zoom).toBe(2);
  });

  it('prefs as a non-object gives defaults', async () => {
    const s = createSettings(memStore({ prefs: 'x' }));
    expect(await s.getPrefs()).toEqual({ lastDeviceId: null, zoom: 'fit', orientation: 'portrait', scheme: null, frameless: false });
  });

  it('favourites as an object gives []', async () => {
    const s = createSettings(memStore({ favourites: {} }));
    expect(await s.getFavourites()).toEqual([]);
  });

  it('recents keeps only strings', async () => {
    const s = createSettings(memStore({ recents: [1, 'a', null] }));
    expect(await s.getRecents()).toEqual(['a']);
  });
});
