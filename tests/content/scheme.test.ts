import { afterEach, describe, expect, it } from 'vitest';
import { installMediaOverride } from '../../src/content/media';
import { installSchemeSwap, needsSwap, swapScheme } from '../../src/content/scheme';

describe('swapScheme', () => {
  it('swaps dark and light in every prefers-color-scheme condition', () => {
    expect(swapScheme('(prefers-color-scheme: dark)')).toBe('(prefers-color-scheme: light)');
    expect(swapScheme('(prefers-color-scheme:light)')).toBe('(prefers-color-scheme:dark)');
    expect(swapScheme('screen and (PREFERS-COLOR-SCHEME: Dark), not (prefers-color-scheme: light)')).toBe(
      'screen and (PREFERS-COLOR-SCHEME: light), not (prefers-color-scheme: dark)',
    );
  });

  it('leaves other text alone', () => {
    expect(swapScheme('(min-width: 600px)')).toBe('(min-width: 600px)');
    expect(swapScheme('(prefers-color-scheme: darkish)')).toBe('(prefers-color-scheme: darkish)');
  });
});

describe('needsSwap', () => {
  it('swaps only when the chosen scheme is not the computer’s', () => {
    expect(needsSwap('light', true)).toBe(true);
    expect(needsSwap('dark', false)).toBe(true);
    expect(needsSwap('dark', true)).toBe(false);
    expect(needsSwap('light', false)).toBe(false);
  });
});

describe('installMediaOverride with swap', () => {
  it('asks the swapped query but reports the page’s own text', () => {
    const asked: string[] = [];
    const win = {
      matchMedia: (q: string) => {
        asked.push(q);
        return { matches: q.includes('light'), media: q } as MediaQueryList;
      },
    } as unknown as Window;
    installMediaOverride(win, false, true);
    const list = win.matchMedia('(prefers-color-scheme: dark)');
    expect(asked).toEqual(['(prefers-color-scheme: light)']);
    expect(list.matches).toBe(true);
    expect(list.media).toBe('(prefers-color-scheme: dark)');
  });

  it('passes other queries through untouched', () => {
    const plain = { matches: true, media: '(min-width: 1px)' } as MediaQueryList;
    const win = { matchMedia: () => plain } as unknown as Window;
    installMediaOverride(win, false, true);
    expect(win.matchMedia('(min-width: 1px)')).toBe(plain);
  });
});

describe('installSchemeSwap', () => {
  afterEach(() => {
    document.head.replaceChildren();
    document.body.replaceChildren();
  });

  const mediaTexts = (): string[] =>
    Array.from(document.styleSheets).flatMap((sh) =>
      Array.from(sh.cssRules)
        .map((r) => (r as CSSMediaRule).media?.mediaText)
        .filter((t): t is string => typeof t === 'string'),
    );

  it('swaps existing and later rules and media attributes, each once', async () => {
    const style = document.createElement('style');
    style.textContent = '@media (prefers-color-scheme: dark) { body { color: red } }';
    document.head.append(style);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.setAttribute('media', '(prefers-color-scheme: light)');
    document.head.append(link);

    installSchemeSwap(document);
    expect(mediaTexts()).toEqual(['(prefers-color-scheme: light)']);
    expect(link.getAttribute('media')).toBe('(prefers-color-scheme: dark)');

    const late = document.createElement('style');
    late.textContent = '@media (prefers-color-scheme: light) { p { color: blue } }';
    document.head.append(late);
    await new Promise((r) => setTimeout(r, 0));
    expect(mediaTexts()).toEqual(['(prefers-color-scheme: light)', '(prefers-color-scheme: dark)']);
    expect(link.getAttribute('media')).toBe('(prefers-color-scheme: dark)');
  });
});
