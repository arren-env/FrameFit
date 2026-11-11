import type { Platform } from './types';

// Templates for the User-Agent header sent by a simulated device.
// Chrome templates use the reduced format (version is "<major>.0.0.0").
// The Chrome major version is a fixed value and will age; update it when refreshing the catalogue.
export const CHROME_FULL = '140.0.0.0';
const CHROME = CHROME_FULL;

// iPhone Safari by iOS version. Format from Chrome DevTools' device list:
// https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts
// Since iOS 26, Safari freezes the OS token (18_7 on iOS 27) and reports the real release only in
// the Version token. iOS 27.2 (27.2.1, Nov 2026) is current; refresh this when Apple ships 28.
const iphoneUa = (os: string, version: string): string =>
  `Mozilla/5.0 (iPhone; CPU iPhone OS ${os} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Mobile/15E148 Safari/604.1`;
const IOS_27 = iphoneUa('18_7', '27.2');
const IOS_18 = iphoneUa('18_7', '18.7');
const IOS_16 = iphoneUa('16_7', '16.7');

// iOS 27 runs on iPhone 11 and later and iPhone SE (2nd gen and later), Duo included
// (https://support.apple.com/guide/iphone/iphone-models-compatible-with-ios-27-iphe3fa5df43/ios).
// Catalogue iPhones it left behind keep the last iOS Apple ships them: iOS 18.7 for the XR,
// iOS 16.7 for the X and 8 (https://support.apple.com/en-us/100100).
const LAST_IOS: Readonly<Record<string, string>> = {
  'iphone-xr': IOS_18,
  'iphone-x': IOS_16,
  'iphone-8-plus': IOS_16,
  'iphone-8': IOS_16,
};

const USER_AGENTS: Record<Platform, string> = {
  // iOS Safari on the current iOS (see IOS_27 below).
  ios: IOS_27,
  // iPadOS 27 Safari (DevTools' iPad Mini format), the OS token frozen as on iPhone. Every iPad in
  // the catalogue runs iPadOS 27 (iPad mini 5, iPad 8 and earlier were left behind).
  ipados: 'Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1',
  // Android Chrome, reduced UA ("Linux; Android 10; K"). Format: https://www.chromium.org/updates/ua-reduction/
  android: `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36`,
  // macOS Safari 27 (DevTools' desktop-class format). Safari always reports "Intel Mac OS X 10_15_7",
  // even on Apple silicon; Safari 27 also ships for macOS 26, so Intel Macs left there report it too.
  macos: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15',
  // Windows Chrome, reduced UA. Format: https://www.chromium.org/updates/ua-reduction/
  windows: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Safari/537.36`,
  // Wear OS: no real watch UA was found. Uses the reduced Android Chrome format, the same one Android WebView
  // moves to (https://android-developers.googleblog.com/2024/12/user-agent-reduction-on-android-webview.html).
  // Unverified against real hardware.
  wearos: `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36`,
  // watchOS has no web browser. iOS Safari string as a stand-in (iOS source above). Unverified against real hardware.
  watchos: IOS_27,
};

export function userAgentFor(platform: Platform): string {
  return USER_AGENTS[platform];
}

// The User-Agent a catalogue device ships with: its platform's, unless it is an iPhone stuck on an older iOS.
export function catalogueUserAgent(device: { id: string; platform: Platform }): string {
  return LAST_IOS[device.id] ?? userAgentFor(device.platform);
}
