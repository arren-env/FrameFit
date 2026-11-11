import type { Device, ValidationResult } from '../devices/types';
import { validateDevice } from '../devices/validate';
import { clampZoom, type Orientation } from '../sim/geometry';
import type { Scheme } from '../content/scheme';

export interface Prefs {
  lastDeviceId: string | null;
  zoom: number | 'fit';
  orientation: Orientation;
  scheme: Scheme | null; // the device's light or dark appearance; null follows the computer
  frameless: boolean; // show only the page's viewport, without the drawn device
}

export interface Store {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
}

// Touches the chrome global only inside methods, so importing this module is safe in tests.
export const chromeLocalStore: Store = {
  async get(key) {
    const result = await chrome.storage.local.get(key);
    return result[key];
  },
  async set(key, value) {
    await chrome.storage.local.set({ [key]: value });
  },
};

const KEY_DEVICES = 'customDevices';
const KEY_FAVOURITES = 'favourites';
const KEY_RECENTS = 'recents';
const KEY_PREFS = 'prefs';
const MAX_CUSTOM = 50;
const MAX_RECENTS = 8;

const DEFAULT_PREFS: Prefs = { lastDeviceId: null, zoom: 'fit', orientation: 'portrait', scheme: null, frameless: false };

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function stringList(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

// Unknown fields, such as the theme older versions stored, are dropped.
function normalisePrefs(raw: unknown): Prefs {
  const p = isRecord(raw) ? raw : {};
  return {
    lastDeviceId: typeof p.lastDeviceId === 'string' ? p.lastDeviceId : DEFAULT_PREFS.lastDeviceId,
    zoom: p.zoom === 'fit' ? 'fit' : typeof p.zoom === 'number' ? clampZoom(p.zoom) : DEFAULT_PREFS.zoom,
    orientation: p.orientation === 'portrait' || p.orientation === 'landscape' ? p.orientation : DEFAULT_PREFS.orientation,
    scheme: p.scheme === 'light' || p.scheme === 'dark' ? p.scheme : DEFAULT_PREFS.scheme,
    frameless: p.frameless === true,
  };
}

function randomId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `custom-${s}`;
}

export function createSettings(store: Store) {
  async function readDevices(): Promise<Device[]> {
    const raw = await store.get(KEY_DEVICES);
    if (!Array.isArray(raw)) return [];
    const out: Device[] = [];
    for (const item of raw) {
      const r = validateDevice(item);
      if (r.ok) out.push(r.device);
    }
    return out;
  }

  async function readFavourites(): Promise<string[]> {
    return stringList(await store.get(KEY_FAVOURITES));
  }

  async function readRecents(): Promise<string[]> {
    return stringList(await store.get(KEY_RECENTS));
  }

  return {
    getCustomDevices: readDevices,

    async saveCustomDevice(input: unknown): Promise<ValidationResult> {
      let candidate: unknown = input;
      if (isRecord(input)) {
        const copy: Record<string, unknown> = { ...input };
        if (copy.id === undefined) copy.id = randomId();
        if (copy.frame === undefined) copy.frame = { family: 'plain', radius: 24, bezel: 12, statusBar: 0 };
        if (copy.brand === undefined) copy.brand = 'Custom';
        if (copy.year === undefined) copy.year = new Date().getFullYear();
        copy.custom = true;
        copy.source = 'custom';
        candidate = copy;
      }
      const result = validateDevice(candidate);
      if (!result.ok) return result;

      const devices = await readDevices();
      const index = devices.findIndex((d) => d.id === result.device.id);
      if (index === -1 && devices.length >= MAX_CUSTOM) {
        return { ok: false, errors: [`You can save at most ${MAX_CUSTOM} custom devices`] };
      }
      if (index === -1) devices.push(result.device);
      else devices[index] = result.device;
      await store.set(KEY_DEVICES, devices);
      return result;
    },

    async deleteCustomDevice(id: string): Promise<void> {
      const devices = await readDevices();
      await store.set(KEY_DEVICES, devices.filter((d) => d.id !== id));
      await store.set(KEY_FAVOURITES, (await readFavourites()).filter((x) => x !== id));
      await store.set(KEY_RECENTS, (await readRecents()).filter((x) => x !== id));
    },

    getFavourites: readFavourites,

    async toggleFavourite(id: string): Promise<string[]> {
      const favs = await readFavourites();
      const next = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
      await store.set(KEY_FAVOURITES, next);
      return next;
    },

    getRecents: readRecents,

    async pushRecent(id: string): Promise<string[]> {
      const next = [id, ...(await readRecents()).filter((x) => x !== id)].slice(0, MAX_RECENTS);
      await store.set(KEY_RECENTS, next);
      return next;
    },

    async getPrefs(): Promise<Prefs> {
      return normalisePrefs(await store.get(KEY_PREFS));
    },

    async setPrefs(patch: Partial<Prefs>): Promise<Prefs> {
      const current = normalisePrefs(await store.get(KEY_PREFS));
      const next = normalisePrefs({ ...current, ...patch });
      await store.set(KEY_PREFS, next);
      return next;
    },
  };
}

export type Settings = ReturnType<typeof createSettings>;
