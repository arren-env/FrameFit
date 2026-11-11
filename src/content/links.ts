// The simulated page runs in a sandboxed frame without allow-top-navigation, so a link or form
// aimed at _top or _parent would be blocked and do nothing. Point it at the frame instead, as the
// page fills the whole screen on the device. Other targets (_blank, named windows) are left alone.
const ESCAPES = new Set(['_top', '_parent']);

export function keepLinksInFrame(doc: Document): void {
  const escapes = (target: string | null): boolean => {
    const t = target || doc.querySelector('base[target]')?.getAttribute('target') || '';
    return ESCAPES.has(t.trim().toLowerCase());
  };
  doc.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest?.('a[href], area[href]');
    if (link && escapes(link.getAttribute('target'))) link.setAttribute('target', '_self');
  }, true);
  doc.addEventListener('submit', (e) => {
    const form = e.target as HTMLFormElement | null;
    if (form?.getAttribute && escapes(form.getAttribute('target'))) form.setAttribute('target', '_self');
  }, true);
}
