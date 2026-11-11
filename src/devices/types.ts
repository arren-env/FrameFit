export type DeviceCategory = 'phone' | 'tablet' | 'desktop' | 'watch';
export type Platform = 'ios' | 'ipados' | 'android' | 'macos' | 'windows' | 'wearos' | 'watchos';
export type FrameStyle =
  | 'island'
  | 'notch'
  | 'punch-hole'
  | 'home-button'
  | 'tablet'
  | 'laptop'
  | 'monitor'
  | 'watch'
  | 'no-cutout'
  | 'plain';

// The drawn body. Each family has its own shape, cut-out and buttons; `style` is derived from it
// (see families.ts) and is what the screen-UI code reads.
export type FrameFamily =
  | 'iphone-pro'
  | 'iphone'
  | 'iphone-notch'
  | 'iphone-home'
  | 'iphone-duo-folded'
  | 'iphone-duo-open'
  | 'pixel'
  | 'pixel-hole-left'
  | 'galaxy-ultra'
  | 'galaxy-s'
  | 'galaxy-a'
  | 'galaxy-flip'
  | 'galaxy-fold-open'
  | 'galaxy-fold-cover'
  | 'galaxy-flip-cover'
  | 'android-hole-left'
  | 'android-hole-centre'
  | 'android-waterdrop'
  | 'android-notch'
  | 'android-notch-wide'
  | 'android-no-cutout'
  | 'ipad-pro'
  | 'ipad'
  | 'ipad-mini'
  | 'macbook-notch'
  | 'macbook'
  | 'laptop'
  | 'monitor'
  | 'studio-display'
  | 'studio-display-xdr'
  | 'apple-watch'
  | 'plain';

// radius: screen corner radius. bezel: black glass between the screen and the body edge (the
// family may add a chin or top band). color: the metal or edge finish, #rrggbb.
export interface Frame {
  family: FrameFamily;
  style: FrameStyle;
  radius: number;
  bezel: number;
  statusBar: number;
  color?: string;
}

export interface Device {
  id: string; // kebab-case, unique
  name: string;
  brand: string;
  category: DeviceCategory;
  platform: Platform;
  width: number; // full screen CSS px, portrait (desktop: landscape as sold)
  height: number;
  pixelRatio: number; // display only
  userAgent: string;
  frame: Frame;
  year?: number; // release year; absent when the device has none (generic sizes)
  source: string; // https URL; 'custom' for user devices
  custom?: boolean;
}

export type ValidationResult = { ok: true; device: Device } | { ok: false; errors: string[] };

// Which platform chrome (status bar, browser bars, gesture bar) is drawn inside the screen.
export type ScreenUi = 'ios' | 'ios-home' | 'ios-legacy' | 'ios-duo' | 'ipados' | 'android' | 'none';
