// Client Hints that match the User-Agent templates in userAgents.ts.
// Safari does not send these headers, so Apple platforms strip them instead.
import type { DeviceCategory, Platform } from './types';
import { CHROME_FULL } from './userAgents';

export interface Brand { brand: string; version: string }

export interface HintProfile {
  mobile: boolean;
  platform: string;
  platformVersion: string;
  model: string;
  brands: readonly Brand[];
  fullVersionList: readonly Brand[];
}

const CHROME_MAJOR = CHROME_FULL.split('.')[0];
const GREASE: Brand = { brand: 'Not)A;Brand', version: '24' };

const APPLE: ReadonlySet<Platform> = new Set(['ios', 'ipados', 'macos', 'watchos']);

function freezeBrands(brands: Brand[]): readonly Brand[] {
  return Object.freeze(brands.map((b) => Object.freeze({ ...b })));
}

export function chromeBrands(): readonly Brand[] {
  return freezeBrands([
    { brand: 'Chromium', version: CHROME_MAJOR },
    { brand: 'Google Chrome', version: CHROME_MAJOR },
    GREASE,
  ]);
}

export function chromeFullVersionList(): readonly Brand[] {
  return freezeBrands([
    { brand: 'Chromium', version: CHROME_FULL },
    { brand: 'Google Chrome', version: CHROME_FULL },
    { brand: GREASE.brand, version: `${GREASE.version}.0.0.0` },
  ]);
}

export function formatBrandList(brands: readonly Brand[]): string {
  return brands.map((b) => `"${b.brand}";v="${b.version}"`).join(', ');
}

export function hintProfile(platform: Platform, category: DeviceCategory): HintProfile | null {
  if (APPLE.has(platform)) return null;
  const mobile = category !== 'desktop';
  if (platform === 'windows') {
    return {
      mobile: false,
      platform: 'Windows',
      platformVersion: '15.0.0',
      model: '',
      brands: chromeBrands(),
      fullVersionList: chromeFullVersionList(),
    };
  }
  return {
    mobile,
    platform: 'Android',
    platformVersion: '10.0.0',
    model: '',
    brands: chromeBrands(),
    fullVersionList: chromeFullVersionList(),
  };
}

export const CLIENT_HINT_HEADERS = [
  'sec-ch-ua',
  'sec-ch-ua-mobile',
  'sec-ch-ua-platform',
  'sec-ch-ua-full-version-list',
  'sec-ch-ua-platform-version',
  'sec-ch-ua-model',
] as const;
