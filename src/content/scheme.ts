// Light or dark appearance for a simulated frame. Chrome answers prefers-color-scheme from the
// computer's setting, and a frame's color-scheme does not change that. So when the chosen scheme
// differs from the computer's, the page's own media conditions are rewritten with dark and light
// swapped: a "dark" condition then asks about light, which the computer does not prefer, and the
// reverse. Compound and negated conditions keep their meaning.
// Must not reference chrome.*: the MAIN-world script uses it.
export type Scheme = 'light' | 'dark';

const FEATURE = /(prefers-color-scheme\s*:\s*)(dark|light)\b/gi;
const HAS_FEATURE = /prefers-color-scheme\s*:\s*(dark|light)\b/i;

export function swapScheme(text: string): string {
  return text.replace(FEATURE, (_m, head: string, value: string) => head + (value.toLowerCase() === 'dark' ? 'light' : 'dark'));
}

// True when the frame must swap: the chosen scheme is not the one the computer prefers.
export function needsSwap(want: Scheme, computerDark: boolean): boolean {
  return want !== (computerDark ? 'dark' : 'light');
}

interface MediaHolder {
  media?: MediaList | null;
  cssRules?: CSSRuleList;
  styleSheet?: CSSStyleSheet | null;
}

// Rewrites every scheme condition in the document, now and as styles arrive. Call it only when
// needsSwap is true; each sheet and element is swapped exactly once.
export function installSchemeSwap(doc: Document): void {
  const doneSheets = new WeakSet<CSSStyleSheet>();
  const doneElements = new WeakSet<Element>();

  const swapMedia = (m: MediaList | null | undefined): void => {
    if (m && HAS_FEATURE.test(m.mediaText)) m.mediaText = swapScheme(m.mediaText);
  };

  const swapRules = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      const r = rule as unknown as MediaHolder;
      if (r.styleSheet) {
        // @import: its condition belongs to this sheet, its rules to the imported one.
        swapMedia(r.media);
        swapSheet(r.styleSheet);
        continue;
      }
      swapMedia(r.media);
      if (r.cssRules) swapRules(r.cssRules);
    }
  };

  // A sheet's own media comes from its element's attribute, which swapElement handles.
  function swapSheet(sheet: CSSStyleSheet): void {
    if (doneSheets.has(sheet)) return;
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      return; // another origin's stylesheet: unreadable, so it keeps the computer's scheme
    }
    doneSheets.add(sheet);
    swapRules(rules);
  }

  const swapElement = (el: Element): void => {
    if (doneElements.has(el)) return;
    doneElements.add(el);
    const media = el.getAttribute('media');
    if (media && HAS_FEATURE.test(media)) el.setAttribute('media', swapScheme(media));
  };

  const MEDIA_ELEMENTS = 'link[media],style[media],source[media]';
  const swapElementsIn = (root: Element): void => {
    if (root.matches(MEDIA_ELEMENTS)) swapElement(root);
    for (const el of Array.from(root.querySelectorAll(MEDIA_ELEMENTS))) swapElement(el);
  };

  const swapSheets = (): void => {
    for (const s of Array.from(doc.styleSheets)) swapSheet(s);
    for (const s of doc.adoptedStyleSheets ?? []) swapSheet(s);
  };

  // Rules added later through the CSSOM: swap the text when its sheet was already swapped (a sheet
  // not yet swapped gets the rule as written and is swapped whole later).
  const sheetOf = (target: unknown): CSSStyleSheet | null =>
    target instanceof CSSStyleSheet ? target : ((target as CSSRule | null)?.parentStyleSheet ?? null);
  const patchInsert = (proto: { insertRule(rule: string, index?: number): number } | undefined): void => {
    if (!proto || typeof proto.insertRule !== 'function') return;
    const orig = proto.insertRule;
    proto.insertRule = function (this: unknown, rule: string, ...rest: [number?]) {
      const sheet = sheetOf(this);
      const text = sheet && doneSheets.has(sheet) && typeof rule === 'string' ? swapScheme(rule) : rule;
      return orig.call(this, text, ...rest);
    };
  };
  const win = doc.defaultView;
  try {
    patchInsert(win?.CSSStyleSheet?.prototype);
    patchInsert(win?.CSSGroupingRule?.prototype);
  } catch {
    /* leave the CSSOM alone */
  }

  // replace() and replaceSync() give a constructed sheet fresh rules: swap them again.
  try {
    const proto = win?.CSSStyleSheet?.prototype;
    if (proto && typeof proto.replaceSync === 'function') {
      const origSync = proto.replaceSync;
      proto.replaceSync = function (this: CSSStyleSheet, text: string) {
        origSync.call(this, text);
        doneSheets.delete(this);
        swapSheet(this);
      };
    }
    if (proto && typeof proto.replace === 'function') {
      const origReplace = proto.replace;
      proto.replace = function (this: CSSStyleSheet, text: string) {
        return origReplace.call(this, text).then((sheet) => {
          doneSheets.delete(this);
          swapSheet(this);
          return sheet;
        });
      };
    }
  } catch {
    /* leave the CSSOM alone */
  }

  const observer = new MutationObserver((records) => {
    for (const rec of records) {
      for (const n of Array.from(rec.addedNodes)) if (n.nodeType === 1) swapElementsIn(n as Element);
    }
    swapSheets();
  });
  observer.observe(doc, { childList: true, subtree: true, characterData: true });
  // A linked stylesheet's rules are readable only once it has loaded.
  doc.addEventListener('load', swapSheets, true);
  doc.addEventListener('DOMContentLoaded', swapSheets);

  if (doc.documentElement) swapElementsIn(doc.documentElement);
  swapSheets();
}
