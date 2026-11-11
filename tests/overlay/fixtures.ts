import type { Device } from '../../src/devices/types';
import type { Prefs } from '../../src/storage/settings';

export const PHONE: Device = {
  id: 'test-phone', name: 'Test Phone', brand: 'Acme', category: 'phone', platform: 'ios',
  width: 393, height: 852, pixelRatio: 3,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) TestUA',
  frame: { family: 'iphone-pro', style: 'island', radius: 56, bezel: 11, statusBar: 54 },
  year: 2023, source: 'https://example.com/spec',
};
export const DESKTOP: Device = {
  ...PHONE, id: 'test-desktop', name: 'Test Desktop', category: 'desktop', platform: 'windows',
  width: 1440, height: 900, userAgent: 'Mozilla/5.0 (Windows NT 10.0) DesktopUA',
  frame: { family: 'monitor', style: 'monitor', radius: 8, bezel: 14, statusBar: 0 },
};
export const PREFS: Prefs = { lastDeviceId: null, zoom: 'fit', orientation: 'portrait', scheme: null, frameless: false };
