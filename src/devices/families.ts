import type { FrameFamily, FrameStyle } from './types';

// Every family, the coarse style the screen-UI code reads, and a fallback finish colour.
const TABLE: Record<FrameFamily, { style: FrameStyle; color: string }> = {
  'iphone-pro': { style: 'island', color: '#a7a29a' },
  iphone: { style: 'island', color: '#2f3135' },
  'iphone-notch': { style: 'notch', color: '#2f3337' },
  // Light titanium, as in the reference frame.
  'iphone-duo-folded': { style: 'island', color: '#c9c6c0' },
  'iphone-duo-open': { style: 'no-cutout', color: '#c9c6c0' },
  'iphone-home': { style: 'home-button', color: '#34373c' },
  pixel: { style: 'punch-hole', color: '#3a3b3d' },
  'pixel-hole-left': { style: 'punch-hole', color: '#2c2c2c' },
  'galaxy-ultra': { style: 'punch-hole', color: '#8e9aa8' },
  'galaxy-s': { style: 'punch-hole', color: '#2d2e30' },
  'galaxy-a': { style: 'punch-hole', color: '#3a3b3f' },
  'galaxy-flip': { style: 'punch-hole', color: '#2d3d5c' },
  'galaxy-fold-open': { style: 'tablet', color: '#a7acb2' },
  'android-hole-left': { style: 'punch-hole', color: '#2b2b2d' },
  'android-hole-centre': { style: 'punch-hole', color: '#2b2c30' },
  'android-waterdrop': { style: 'notch', color: '#2c2c30' },
  'android-notch': { style: 'notch', color: '#2d3442' },
  'android-notch-wide': { style: 'notch', color: '#c7c9cc' },
  'galaxy-fold-cover': { style: 'punch-hole', color: '#3b3d42' },
  'galaxy-flip-cover': { style: 'punch-hole', color: '#2d3d5c' },
  'android-no-cutout': { style: 'no-cutout', color: '#2b2c2f' },
  'ipad-pro': { style: 'tablet', color: '#2e2e30' },
  ipad: { style: 'tablet', color: '#d9dadc' },
  'ipad-mini': { style: 'tablet', color: '#ded6c8' },
  'macbook-notch': { style: 'laptop', color: '#2f2f31' },
  macbook: { style: 'laptop', color: '#8e8f92' },
  laptop: { style: 'laptop', color: '#3a3b3e' },
  monitor: { style: 'monitor', color: '#2a2a2c' },
  'studio-display': { style: 'monitor', color: '#c9cacd' },
  'studio-display-xdr': { style: 'monitor', color: '#c9cacd' },
  'apple-watch': { style: 'watch', color: '#6b6c6e' },
  plain: { style: 'plain', color: '#1b1b1b' },
};

export const FAMILIES = Object.keys(TABLE) as readonly FrameFamily[];

export function styleForFamily(f: FrameFamily): FrameStyle {
  return TABLE[f].style;
}

export function defaultColor(f: FrameFamily): string {
  return TABLE[f].color;
}

export const COLOR_RE = /^#[0-9a-f]{6}$/i;
