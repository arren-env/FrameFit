// The simulated page runs in a sandboxed frame without allow-top-navigation, so a link or form
// aimed at _top or _parent would be blocked and do nothing. Point it at the frame instead, as the
// page fills the whole screen on the device.
// _blank would open an ordinary desktop tab outside the device. A phone shows the new page on the
// same screen, so a plain click stays in the frame too. A modified click (Ctrl/Cmd/Shift) is a
// deliberate request for a real tab and is left alone, as are named targets and window.open,
// which sign-in popups rely on. Downloads and PDFs also keep their tab: Chrome's PDF viewer does
// not open inside the sandboxed frame.
// Known limit: a page that names its own window (window.name = 'main') and then targets that name
// opens a new tab, since the frame's real name carries the device config (name.ts).
const ESCAPES = new Set(['_top', '_parent']);
const NEW_TAB = '_blank';

const modified = (e: MouseEvent): boolean => e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0;

const opensFile = (link: Element): boolean => {
  if (link.hasAttribute('download')) return true;
  try {
    return /\.pdf$/i.test(new URL(link.getAttribute('href') ?? '', link.ownerDocument.baseURI).pathname);
  } catch {
    return false;
  }
};

export function keepLinksInFrame(doc: Document): void {
  const targetOf = (target: string | null): string =>
    (target || doc.querySelector('base[target]')?.getAttribute('target') || '').trim().toLowerCase();
  doc.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest?.('a[href], area[href]');
    if (!link) return;
    const t = targetOf(link.getAttribute('target'));
    if (ESCAPES.has(t) || (t === NEW_TAB && !modified(e) && !opensFile(link))) link.setAttribute('target', '_self');
  }, true);
  doc.addEventListener('submit', (e) => {
    const form = e.target as HTMLFormElement | null;
    if (!form?.getAttribute) return;
    // A submit button's formtarget wins over the form's own target.
    const submitter = (e as SubmitEvent).submitter;
    const own = submitter?.getAttribute('formtarget');
    const t = targetOf(own ?? form.getAttribute('target'));
    if (!ESCAPES.has(t) && t !== NEW_TAB) return;
    if (own !== null && own !== undefined) submitter!.setAttribute('formtarget', '_self');
    else form.setAttribute('target', '_self');
  }, true);
}
