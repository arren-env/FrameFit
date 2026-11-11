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

// Turns what someone types in the device address bar into a page FrameFit can open.
export function normalizeAddress(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return canSimulate(withScheme) ? withScheme : null;
}
