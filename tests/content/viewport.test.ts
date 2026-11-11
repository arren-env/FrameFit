import { describe, expect, it } from 'vitest';
import { installViewportFallback } from '../../src/content/viewport';

describe('installViewportFallback', () => {
  it('inserts a 980px viewport when the page has none', () => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    installViewportFallback(document);
    const meta = document.querySelector('meta[data-framefit="viewport"]');
    expect(meta?.getAttribute('content')).toBe('width=980');
  });

  it('waits for the root element when the document has none yet', async () => {
    const doc = document.implementation.createHTMLDocument('');
    doc.documentElement.remove();
    expect(() => installViewportFallback(doc)).not.toThrow();
    doc.appendChild(doc.createElement('html')).appendChild(doc.createElement('head'));
    await Promise.resolve();
    expect(doc.querySelector('meta[data-framefit="viewport"]')?.getAttribute('content')).toBe('width=980');
  });

  it('does nothing when the page already has a viewport', () => {
    document.head.innerHTML = '<meta name="viewport" content="width=device-width">';
    installViewportFallback(document);
    expect(document.querySelector('[data-framefit="viewport"]')).toBeNull();
    expect(document.querySelectorAll('meta[name="viewport"]')).toHaveLength(1);
  });

  it('removes the fallback when the page adds its own tag', async () => {
    document.head.innerHTML = '';
    installViewportFallback(document);
    const page = document.createElement('meta');
    page.setAttribute('name', 'viewport');
    page.setAttribute('content', 'width=device-width');
    document.head.appendChild(page);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(document.querySelector('[data-framefit="viewport"]')).toBeNull();
    expect(document.querySelector('meta[name="viewport"]')?.getAttribute('content')).toBe('width=device-width');
  });
});
