const STORE_HOSTS = new Set(['chromewebstore.google.com', 'chrome.google.com']);

export function canSimulate(url: string | undefined): boolean {
  if (!url) return false;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
  if (STORE_HOSTS.has(u.hostname)) return false;
  return true;
}

// A bare local host, with an optional port and path: localhost, *.localhost, 127.x.x.x, [::1].
// Checked before the scheme test, which would read "localhost:3000" as a scheme.
const LOCAL = /^(localhost|[a-z0-9-]+\.localhost|127(\.\d{1,3}){3}|\[::1\])(:\d+)?([/?#]|$)/i;

// Turns what someone types in the device address bar into a page FrameFit can open. Local dev
// servers default to http, since they rarely serve https; everything else to https.
export function normalizeAddress(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  const withScheme = LOCAL.test(trimmed)
    ? `http://${trimmed}`
    : /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return canSimulate(withScheme) ? withScheme : null;
}
