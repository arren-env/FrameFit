// Original stroke icons on a 24x24 grid, for the browser bars drawn inside the screen (the side
// toolbar's icons are Gravity UI's, in gravityIcons.ts). Status-bar glyphs are filled; see statusGlyphs.ts.
export const ICON = {
  back: ['M15 5l-7 7 7 7'],
  forward: ['M9 5l7 7-7 7'],
  home: ['M3 11l9-8 9 8', 'M5 10v10h14V10'],
  globe: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z', 'M3 12h18'],
  lines: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  moreV: ['M12 5h.01', 'M12 12h.01', 'M12 19h.01'],
  reload: ['M20 11a8 8 0 1 0-2.3 6.3', 'M20 4v7h-7'],
  more: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  share: ['M12 3v12', 'M8 7l4-4 4 4', 'M8 10H5v11h14V10h-3'],
  book: ['M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z', 'M12 6.5v14'],
  tabs: ['M8 8h12v12H8z', 'M4 16V4h12'],
  plus: ['M12 5v14', 'M5 12h14'],
} as const satisfies Record<string, string[]>;
