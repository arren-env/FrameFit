import type { Device, FrameFamily } from '../../devices/types';
import { androidNotch, crease, drawPhone, hole, waterdrop, type Button, type Finish } from './phone';
import { Ctx, darken, el, lens, type Layout, type ScreenRect } from './svg';

// Pixel, Galaxy and other Android families. Cut-out positions follow docs/device-sources.md.

type Size = { width: number; height: number };

const PIXEL_BUTTONS: Button[] = [
  { side: 'R', at: 0.235, len: 0.07 },
  { side: 'R', at: 0.335, len: 0.13 },
];
const GALAXY_BUTTONS: Button[] = [
  { side: 'R', at: 0.235, len: 0.125 },
  { side: 'R', at: 0.395, len: 0.07 },
];
const OTHER_BUTTONS: Button[] = [
  { side: 'R', at: 0.215, len: 0.11 },
  { side: 'R', at: 0.36, len: 0.07 },
];

interface Spec {
  edge: number;
  finish: Finish;
  buttons: Button[];
  chin?: number; // extra glass below the screen, px
  cutout: (c: Ctx, s: ScreenRect) => void;
  antenna?: number[];
  fold?: 'h' | 'v';
  hinge?: 'L' | 'B'; // a folded device: the closed hinge along the left (Fold) or bottom (Flip) edge
  earpiece?: false;
  maxRadius?: number; // the family's corner shape wins over the device value
}

const centre = (r: number, top: number) => (c: Ctx, s: ScreenRect) => hole(c, s.x + s.width / 2, s.y + top, r);
const left = (r: number, top: number, inset: number) => (c: Ctx, s: ScreenRect) => hole(c, s.x + inset, s.y + top, r);

function flipCameras(c: Ctx, s: ScreenRect): void {
  const g = el('g', { 'data-cutout': 'cameras' }, c.over);
  const r = 15;
  const cy = s.y + s.height - 30;
  for (const cx of [s.x + 30, s.x + 72]) {
    el('circle', { cx, cy, r: r + 3.5, fill: '#0d0e10', stroke: '#2a2c31', 'stroke-width': 1, 'data-part': 'lens' }, g);
    lens(g, cx, cy, r);
  }
}

const SPECS: Partial<Record<FrameFamily, Spec>> = {
  pixel: { edge: 3.5, finish: 'satin', buttons: PIXEL_BUTTONS, cutout: centre(6.5, 19), antenna: [0.06, 0.94] },
  'pixel-hole-left': { edge: 3, finish: 'satin', buttons: PIXEL_BUTTONS, cutout: left(6, 17, 25) },
  'galaxy-ultra': { edge: 3.5, finish: 'satin', maxRadius: 16, buttons: GALAXY_BUTTONS, cutout: centre(5.5, 15), antenna: [0.05, 0.95] },
  'galaxy-s': { edge: 3, finish: 'satin', buttons: GALAXY_BUTTONS, cutout: centre(5.5, 15), antenna: [0.07, 0.93] },
  'galaxy-a': { edge: 3, finish: 'plastic', buttons: GALAXY_BUTTONS, chin: 6, cutout: centre(6.5, 18) },
  'galaxy-flip': {
    edge: 3.5, finish: 'satin', fold: 'h', cutout: centre(5.5, 16),
    buttons: [{ side: 'R', at: 0.26, len: 0.085 }, { side: 'R', at: 0.365, len: 0.055 }],
  },
  'galaxy-fold-open': {
    edge: 3.5, finish: 'satin', fold: 'v',
    cutout: (c, s) => hole(c, s.x + s.width * 0.75, s.y + 16, 6),
    buttons: [{ side: 'R', at: 0.1, len: 0.1 }, { side: 'R', at: 0.23, len: 0.06 }],
  },
  // Folded Galaxy Z Fold (cover screen): centred hole, the closed hinge along the left edge.
  'galaxy-fold-cover': { edge: 3.5, finish: 'satin', hinge: 'L', buttons: GALAXY_BUTTONS, cutout: centre(5, 14), antenna: [0.06, 0.94] },
  // Galaxy Z Flip cover screen: the screen runs round the two rear cameras in its lower-left
  // corner (as on the Flip 7; Samsung gives no positions), the hinge along the bottom edge.
  'galaxy-flip-cover': {
    edge: 3.5, finish: 'satin', hinge: 'B', earpiece: false, cutout: flipCameras,
    buttons: [{ side: 'R', at: 0.5, len: 0.2 }, { side: 'R', at: 0.74, len: 0.12 }],
  },
  'android-hole-left': { edge: 3, finish: 'satin', buttons: OTHER_BUTTONS, cutout: left(6, 17, 26), antenna: [0.06, 0.94] },
  'android-hole-centre': { edge: 3, finish: 'satin', buttons: OTHER_BUTTONS, cutout: centre(6, 17), antenna: [0.06, 0.94] },
  'android-waterdrop': { edge: 3, finish: 'plastic', buttons: OTHER_BUTTONS, chin: 10, cutout: waterdrop },
  'android-notch': { edge: 3, finish: 'satin', buttons: OTHER_BUTTONS, chin: 8, cutout: (c, s) => androidNotch(c, s, false) },
  'android-notch-wide': { edge: 3, finish: 'satin', buttons: OTHER_BUTTONS, cutout: (c, s) => androidNotch(c, s, true), antenna: [0.07, 0.93] },
  'android-no-cutout': { edge: 3, finish: 'plastic', buttons: OTHER_BUTTONS, chin: 6, cutout: () => {} },
};

export function isAndroidFamily(f: FrameFamily): boolean {
  return f in SPECS;
}

export function drawAndroid(c: Ctx, d: Device, s: Size): Layout {
  const spec = SPECS[d.frame.family]!;
  const radius = Math.min(d.frame.radius, spec.maxRadius ?? Infinity);
  return drawPhone(c, {
    screen: s,
    radius,
    bezel: d.frame.bezel,
    bezelBottom: d.frame.bezel + (spec.chin ?? 0),
    edge: spec.edge,
    finish: spec.finish,
    buttons: spec.buttons,
    antenna: spec.antenna,
    front(cc, b) {
      // A thin earpiece slit in the top edge of the glass.
      if (spec.earpiece !== false) {
        el('rect', { x: b.x + b.w / 2 - 22, y: b.y + spec.edge + 1, width: 44, height: 1.6, rx: 0.8, fill: '#1d1e22' }, cc.body);
      }
      if (spec.hinge) {
        // The closed hinge: a rounded spine just outside the frame.
        const inset = Math.min(b.w, b.h) * 0.12;
        const fill = cc.linear('hinge', [[0, darken(cc.color, 0.55)], [0.5, darken(cc.color, 0.25)], [1, darken(cc.color, 0.6)]], spec.hinge === 'L' ? [0, 0, 1, 0] : [0, 0, 0, 1]);
        el('rect', spec.hinge === 'L'
          ? { x: b.x - 3, y: b.y + inset, width: 5, height: b.h - 2 * inset, rx: 2.5, fill, 'data-part': 'hinge' }
          : { x: b.x + inset, y: b.y + b.h - 2, width: b.w - 2 * inset, height: 5, rx: 2.5, fill, 'data-part': 'hinge' }, cc.body);
      }
      if (spec.fold) {
        // Hinge gaps where the frame splits.
        const g = darken(cc.color, 0.6);
        if (spec.fold === 'h') {
          for (const x of [b.x, b.x + b.w - spec.edge]) el('rect', { x, y: b.y + b.h / 2 - 1.5, width: spec.edge, height: 3, fill: g }, cc.body);
        } else {
          for (const y of [b.y, b.y + b.h - spec.edge]) el('rect', { x: b.x + b.w / 2 - 1.5, y, width: 3, height: spec.edge, fill: g }, cc.body);
        }
      }
    },
    cutout(cc, sr) {
      spec.cutout(cc, sr);
      if (spec.fold) crease(cc, sr, spec.fold === 'v');
    },
  });
}
