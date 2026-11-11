// Values in the catalogue that no maker or browser vendor publishes, by device id. The device
// details popover shows the note, so a reader knows what to check on real hardware.
const SAMSUNG_2026 =
  'Estimated: page size is Samsung’s screen resolution divided by 2.625, as no measured value is published. Camera hole positions are estimates.';
const IPHONE_DUO =
  'Page size is from WebKit’s Safari 27.1 table; the side column and corner camera follow WebKit and Apple’s iPhone Duo guidelines. Estimated: the column’s exact contents, button positions and corner shape.';

export const ESTIMATES: Readonly<Record<string, string>> = {
  'iphone-18-pro': 'Estimated: the Dynamic Island size. Apple says only that it is smaller.',
  'iphone-18-pro-max': 'Estimated: the Dynamic Island size. Apple says only that it is smaller.',
  'iphone-duo-folded': IPHONE_DUO,
  'iphone-duo-unfolded': 'Page size is from WebKit’s Safari 27.1 table. Estimated: button positions and corner shape.',
  'galaxy-z-fold-8-folded': SAMSUNG_2026,
  'galaxy-z-fold-8-unfolded': SAMSUNG_2026,
  'galaxy-z-fold-8-ultra-folded': SAMSUNG_2026,
  'galaxy-z-fold-8-ultra-unfolded': SAMSUNG_2026,
  'galaxy-z-flip-8': SAMSUNG_2026,
  'galaxy-z-flip-8-cover': SAMSUNG_2026,
  'galaxy-z-fold-7-unfolded': 'This entry uses 2× scaling from yesviz.com; the Fold8 entries use 2.625×. Neither is measured.',
};
