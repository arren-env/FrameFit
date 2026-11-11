// Single-page apps change the URL first and set the new route's <title> a moment later, so the
// title sent with the navigation is the old one. Watch <head> (where the title lives; it changes
// rarely) and report whenever document.title actually differs. Returns a function that stops it.
export function watchTitle(doc: Document, onChange: (title: string) => void): () => void {
  let last = doc.title;
  const Obs = doc.defaultView?.MutationObserver ?? globalThis.MutationObserver;
  const obs = new Obs(() => {
    if (doc.title === last) return;
    last = doc.title;
    onChange(last);
  });
  const start = (): void => {
    if (doc.head) obs.observe(doc.head, { childList: true, subtree: true, characterData: true });
  };
  if (doc.head) start();
  else doc.addEventListener('DOMContentLoaded', start, { once: true });
  return () => obs.disconnect();
}
