// A readable iframe location means the load was same-origin with the overlay, or an error page.
// A thrown read means a cross-origin document, which is a successful load.
export function frameLooksFailed(href: string): boolean {
  return href.startsWith('chrome-error:') || href.startsWith('chromewebdata:');
}
