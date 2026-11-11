// Phones lay out a page with no viewport meta at about 980px and scale it down.
// Insert that fallback immediately, and drop it if the page brings its own tag.
export function installViewportFallback(doc: Document): void {
  const named = 'meta[name="viewport" i]';
  if (doc.querySelector(named)) return;
  const meta = doc.createElement('meta');
  meta.setAttribute('name', 'viewport');
  meta.setAttribute('content', 'width=980');
  meta.setAttribute('data-framefit', 'viewport');
  const parent = doc.head || doc.documentElement;
  parent.insertBefore(meta, parent.firstChild);
  const drop = (): void => {
    if ([...doc.querySelectorAll(named)].some((m) => m !== meta)) meta.remove();
  };
  const Obs = doc.defaultView?.MutationObserver;
  const obs = Obs ? new Obs(drop) : null;
  if (obs && doc.documentElement) obs.observe(doc.documentElement, { childList: true, subtree: true });
  doc.addEventListener('DOMContentLoaded', () => {
    drop();
    obs?.disconnect();
  }, { once: true });
}
