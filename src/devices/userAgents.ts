import type { Platform } from './types';

// Templates for the User-Agent header sent by a simulated device.
// Chrome templates use the reduced format (version is "<major>.0.0.0").
// The Chrome major version is a fixed value and will age; update it when refreshing the catalogue.
export const CHROME_FULL = '140.0.0.0';
const CHROME = CHROME_FULL;

const USER_AGENTS: Record<Platform, string> = {
  // iOS Safari. Format taken from Chrome DevTools' device list:
  // https://raw.githubusercontent.com/ChromeDevTools/devtools-frontend/main/front_end/models/emulation/EmulatedDevices.ts
  ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  // iPadOS Safari (iPad Mini entry), same source as above.
  ipados: 'Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  // Android Chrome, reduced UA ("Linux; Android 10; K"). Format: https://www.chromium.org/updates/ua-reduction/
  android: `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36`,
  // macOS Safari (the "iPad Pro 13" entry in DevTools reports this desktop-class string), same DevTools source as above.
  macos: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
  // Windows Chrome, reduced UA. Format: https://www.chromium.org/updates/ua-reduction/
  windows: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Safari/537.36`,
  // Wear OS: no real watch UA was found. Uses the reduced Android Chrome format, the same one Android WebView
  // moves to (https://android-developers.googleblog.com/2024/12/user-agent-reduction-on-android-webview.html).
  // Unverified against real hardware.
  wearos: `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROME} Mobile Safari/537.36`,
  // watchOS has no web browser. iOS Safari string as a stand-in (iOS source above). Unverified against real hardware.
  watchos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
};

export function userAgentFor(platform: Platform): string {
  return USER_AGENTS[platform];
}
