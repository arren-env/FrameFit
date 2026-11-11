// Original stroke icons on a 24x24 grid. Status-bar glyphs are filled; see statusGlyphs.ts.
export const ICON = {
  close: ['M6 6l12 12', 'M18 6L6 18'],
  devices: ['M3 5h13v10H3z', 'M1 18h12', 'M17 9h5v11h-5z'],
  info: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  rotate: ['M4 12a8 8 0 0 1 14-5l2 2', 'M20 4v5h-5', 'M20 12a8 8 0 0 1-14 5l-2-2', 'M4 20v-5h5'],
  zoom: ['M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z', 'M16 16l5 5', 'M8 11h6', 'M11 8v6'],
  camera: ['M3 8h4l2-3h6l2 3h4v11H3z', 'M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z'],
  back: ['M15 5l-7 7 7 7'],
  forward: ['M9 5l7 7-7 7'],
  home: ['M3 11l9-8 9 8', 'M5 10v10h14V10'],
  globe: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z', 'M3 12h18'],
  lines: ['M4 6h16', 'M4 12h16', 'M4 18h10'],
  moreV: ['M12 5h.01', 'M12 12h.01', 'M12 19h.01'],
  reload: ['M20 11a8 8 0 1 0-2.3 6.3', 'M20 4v7h-7'],
  more: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  sun: ['M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z', 'M12 2v2', 'M12 20v2', 'M2 12h2', 'M20 12h2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  moon: ['M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'],
} as const satisfies Record<string, string[]>;
