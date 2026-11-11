import { COLOR_RE, FAMILIES, styleForFamily } from './families';
import type { Device, DeviceCategory, FrameFamily, FrameStyle, Platform, ValidationResult } from './types';

const CATEGORIES: readonly DeviceCategory[] = ['phone', 'tablet', 'desktop', 'watch'];
const PLATFORMS: readonly Platform[] = ['ios', 'ipados', 'android', 'macos', 'windows', 'wearos', 'watchos'];
const FRAME_STYLES: readonly FrameStyle[] = [
  'island', 'notch', 'punch-hole', 'home-button', 'tablet', 'laptop', 'monitor', 'watch', 'no-cutout', 'plain',
];
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const LEGACY_FAMILY: Record<string, FrameFamily> = {
  island: 'iphone', notch: 'iphone-notch', 'punch-hole': 'android-hole-centre', 'home-button': 'iphone-home',
  tablet: 'ipad', laptop: 'laptop', monitor: 'monitor', watch: 'apple-watch', plain: 'plain',
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function str(v: unknown, field: string, min: number, max: number, errors: string[], trim = false): string {
  if (typeof v !== 'string') {
    errors.push(`${field} must be a string`);
    return '';
  }
  const s = trim ? v.trim() : v;
  if (s.length < min || s.length > max) errors.push(`${field} must be ${min}-${max} characters`);
  return s;
}

function num(v: unknown, field: string, min: number, max: number, integer: boolean, errors: string[]): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    errors.push(`${field} must be a number`);
    return 0;
  }
  if (integer && !Number.isInteger(v)) errors.push(`${field} must be an integer`);
  if (v < min || v > max) errors.push(`${field} must be between ${min} and ${max}`);
  return v;
}

function oneOf<T extends string>(v: unknown, field: string, allowed: readonly T[], errors: string[]): T {
  if (typeof v !== 'string' || !(allowed as readonly string[]).includes(v)) {
    errors.push(`${field} must be one of: ${allowed.join(', ')}`);
    return allowed[0];
  }
  return v as T;
}

export function validateDevice(input: unknown): ValidationResult {
  if (!isRecord(input)) return { ok: false, errors: ['device must be an object'] };
  const errors: string[] = [];

  const id = str(input.id, 'id', 1, 200, errors);
  if (typeof input.id === 'string' && !ID_RE.test(input.id)) errors.push('id must be kebab-case (a-z, 0-9, hyphens)');
  const name = str(input.name, 'name', 1, 60, errors, true);
  const brand = str(input.brand, 'brand', 1, 40, errors, true);
  const category = oneOf(input.category, 'category', CATEGORIES, errors);
  const platform = oneOf(input.platform, 'platform', PLATFORMS, errors);
  const width = num(input.width, 'width', 100, 4096, true, errors);
  const height = num(input.height, 'height', 100, 4096, true, errors);
  const pixelRatio = num(input.pixelRatio, 'pixelRatio', 0.5, 5, false, errors);
  const userAgent = str(input.userAgent, 'userAgent', 1, 512, errors);
  const year = input.year === undefined ? undefined : num(input.year, 'year', 2000, 2100, true, errors);

  let frame: Device['frame'] = { family: 'plain', style: 'plain', radius: 0, bezel: 0, statusBar: 0 };
  if (!isRecord(input.frame)) {
    errors.push('frame must be an object');
  } else {
    const f = input.frame;
    // A custom device saved before families existed has none: take the closest family for
    // its old style (plain when it has neither).
    const legacy = f.family === undefined && input.custom === true;
    const family: FrameFamily = legacy
      ? (typeof f.style === 'string' ? LEGACY_FAMILY[f.style] : undefined) ?? 'plain'
      : oneOf(f.family, 'frame.family', FAMILIES, errors);
    const style = styleForFamily(family);
    if (f.style !== undefined) {
      const given = oneOf(f.style, 'frame.style', FRAME_STYLES, errors);
      if (given !== style && (FRAME_STYLES as readonly unknown[]).includes(f.style)) {
        errors.push(`frame.style must be "${style}" for family ${family}`);
      }
    }
    frame = {
      family,
      style,
      radius: num(f.radius, 'frame.radius', 0, 200, false, errors),
      bezel: num(f.bezel, 'frame.bezel', 0, 100, false, errors),
      statusBar: num(f.statusBar, 'frame.statusBar', 0, 120, false, errors),
    };
    if (f.color !== undefined) {
      if (typeof f.color === 'string' && COLOR_RE.test(f.color)) frame.color = f.color.toLowerCase();
      else errors.push('frame.color must be a #rrggbb colour');
    }
  }

  let source = '';
  if (typeof input.source !== 'string') {
    errors.push('source must be a string');
  } else if (input.source === 'custom' || input.source.startsWith('https://')) {
    source = input.source;
  } else {
    errors.push("source must be an https:// URL or 'custom'");
  }

  if (errors.length > 0) return { ok: false, errors };

  const device: Device = { id, name, brand, category, platform, width, height, pixelRatio, userAgent, frame, source };
  if (year !== undefined) device.year = year;
  if (input.custom === true) device.custom = true;
  return { ok: true, device };
}

export function validateCatalogue(input: unknown): { devices: Device[]; errors: string[] } {
  if (!Array.isArray(input)) return { devices: [], errors: ['catalogue must be an array'] };
  const devices: Device[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  input.forEach((item, i) => {
    const r = validateDevice(item);
    if (!r.ok) {
      errors.push(`device #${i}: ${r.errors.join('; ')}`);
      return;
    }
    if (seen.has(r.device.id)) {
      errors.push(`device #${i}: duplicate id "${r.device.id}"`);
      return;
    }
    seen.add(r.device.id);
    devices.push(r.device);
  });
  return { devices, errors };
}
