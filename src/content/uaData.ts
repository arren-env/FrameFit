// Values for navigator.userAgentData and navigator.appVersion in a simulated frame.
// Pure: imported by the MAIN-world script, so it must not reference chrome.*.
import { hintProfile, type Brand } from '../devices/clientHints';
import type { DeviceCategory, Platform } from '../devices/types';

export interface UAData {
  readonly brands: readonly Brand[];
  readonly mobile: boolean;
  readonly platform: string;
  getHighEntropyValues(hints: string[]): Promise<{
    brands: readonly Brand[];
    fullVersionList: readonly Brand[];
    mobile: boolean;
    platform: string;
    platformVersion: string;
    model: string;
  }>;
}

// Safari does not expose userAgentData, so Apple platforms get undefined.
// category decides the mobile bit for Android; Wear OS is a phone-shaped Chrome.
export function uaDataFor(platform: Platform, category: DeviceCategory = 'phone'): UAData | undefined {
  const hint = hintProfile(platform, category);
  if (!hint) return undefined;
  const brands = hint.brands;
  const fullVersionList = hint.fullVersionList;
  const { mobile, platform: name, platformVersion, model } = hint;
  return Object.freeze({
    brands,
    mobile,
    platform: name,
    getHighEntropyValues(_hints: string[]) {
      return Promise.resolve({ brands, fullVersionList, mobile, platform: name, platformVersion, model });
    },
  });
}

export function appVersionFor(ua: string): string {
  return ua.replace(/^Mozilla\//, '');
}
