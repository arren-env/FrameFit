import type { Device } from '../../devices/types';
import { crease, drawPhone, iphoneNotch, island, type Button } from './phone';
import { Ctx, darken, el, lens, lighten, mix, type Layout, type ScreenRect } from './svg';

// iPhone families. Button positions are typical of each generation, chosen by eye.

type Size = { width: number; height: number };

const year = (d: Device): number => d.year ?? 2025;

// Action button from iPhone 15 Pro and all of 16 onward; ring switch before that.
function leftButtons(d: Device, pro: boolean): Button[] {
  const action = year(d) >= 2024 || (pro && year(d) >= 2023);
  return [
    { side: 'L', at: 0.19, len: action ? 0.038 : 0.03, part: action ? 'action' : 'switch' },
    { side: 'L', at: 0.263, len: 0.066 },
    { side: 'L', at: 0.345, len: 0.066 },
  ];
}

function rightButtons(d: Device): Button[] {
  const out: Button[] = [{ side: 'R', at: 0.272, len: 0.105 }];
  if (year(d) >= 2024) out.push({ side: 'R', at: 0.6, len: 0.052, part: 'camera-control', depth: 2.5 });
  return out;
}

// iPhone 18 Pro (2026): Apple says the Dynamic Island is "smaller" and publishes no size. Launch
// reports put the reduction at about 25-35%; 88 of 126 is 30% narrower. An estimate.
const SMALL_ISLAND = 88;

export function iphoneIsland(c: Ctx, d: Device, s: Size, pro: boolean): Layout {
  const iw = pro && year(d) >= 2026 ? SMALL_ISLAND : 126;
  return drawPhone(c, {
    screen: s,
    radius: d.frame.radius,
    bezel: d.frame.bezel,
    edge: pro ? 5 : 4.5,
    finish: pro && year(d) <= 2022 ? 'polished' : 'satin',
    buttons: [...leftButtons(d, pro), ...rightButtons(d)],
    antenna: [0.085, 0.915],
    cutout: (cc, sr) => island(cc, sr, iw),
  });
}

export function iphoneNotched(c: Ctx, d: Device, s: Size): Layout {
  const polished = /Pro|^iPhone X$/.test(d.name);
  return drawPhone(c, {
    screen: s,
    radius: d.frame.radius,
    bezel: d.frame.bezel,
    edge: polished ? 5 : 4.5,
    finish: polished ? 'polished' : 'satin',
    buttons: [...leftButtons(d, false), { side: 'R', at: 0.272, len: 0.105 }],
    antenna: [0.085, 0.915],
    cutout: (cc, sr) => iphoneNotch(cc, sr, year(d) <= 2020),
  });
}

// iPhone 8 / SE: flat-cornered screen, a thick top band with speaker and camera, and a chin
// with the round home button.
export function iphoneHome(c: Ctx, d: Device, s: Size): Layout {
  const top = Math.round(s.width * 0.26);
  const chin = Math.round(s.width * 0.29);
  return drawPhone(c, {
    screen: s,
    radius: 0,
    bezel: d.frame.bezel,
    bezelTop: top,
    bezelBottom: chin,
    edge: 4,
    outerRadius: Math.round(s.width * 0.155),
    finish: 'satin',
    buttons: [
      { side: 'L', at: 0.12, len: 0.028, part: 'switch' },
      { side: 'L', at: 0.19, len: 0.055 },
      { side: 'L', at: 0.265, len: 0.055 },
      { side: 'R', at: 0.19, len: 0.07 },
    ],
    antenna: [0.07, 0.93],
    front(cc, b, sr) {
      const cx = b.x + b.w / 2;
      const sy = b.y + 4 + top / 2;
      el('rect', { x: cx - 31, y: sy - 3, width: 62, height: 6, rx: 3, fill: '#141518', stroke: '#2a2c30', 'stroke-width': 1, 'data-part': 'speaker' }, cc.body);
      lens(cc.body, cx - 50, sy, 4.5);
      el('circle', { cx, cy: sy - 13, r: 1.6, fill: '#15161a' }, cc.body);
      const hy = sr.y + sr.height + chin / 2;
      const hr = Math.round(chin * 0.31);
      const g = el('g', { 'data-part': 'home-button' }, cc.body);
      el('circle', { cx, cy: hy, r: hr + 1.5, fill: mix(cc.color, '#000000', 0.25) }, g);
      el('circle', {
        cx, cy: hy, r: hr,
        fill: cc.radial('home', [[0, '#1b1c1f'], [0.85, '#0b0b0d'], [1, '#050506']]),
        stroke: mix(cc.color, '#ffffff', 0.15), 'stroke-width': 1.2, 'stroke-opacity': 0.8,
      }, g);
    },
  });
}

// iPhone Duo (2026), Apple's book-style foldable, drawn from Apple's product photos and its
// "Designing for iPhone Duo" guidelines: a thin metal frame round an even black border.
// Folded (outer display, held upright): the front camera is a small round lens "in the corner",
// "vertically aligned with controls on the side" (the column runs down the right edge, per WebKit),
// and it grows into the Dynamic Island only for Live Activities. The spine is a thin edge on the
// left, as on a closed book. Unfolded: naturally wide like an open book, the fold running top to
// bottom down the middle, the camera hidden under the display. Touch ID is in the side button.
// Button positions are estimates: Apple's photos show them only partly.
function duoCamera(c: Ctx, s: ScreenRect): void {
  const g = el('g', { 'data-cutout': 'camera' }, c.over);
  // A punch-hole 34px across, 50px in from the screen's right edge and 50px down (measured from
  // the reference mockup at this screen size), inside the side column.
  const r = DUO_CAMERA_R;
  const cx = s.x + s.width - 50;
  const cy = s.y + 50;
  // A plain black hole with a faint rim, as in the reference: no lens glint.
  el('circle', { cx, cy, r, fill: '#050506', stroke: '#2a2b2e', 'stroke-width': 1 }, g);
}

// Folded, the screen's spine-side corners are nearly square and the outer ones round (Apple's
// renders). Estimates, like the radius itself.
export const DUO_SPINE_RADIUS = 2;
export const DUO_CAMERA_R = 17;
// The hinge on the spine side, outside the glass: Apple's folded size (84.1 x 117.8 mm) needs about
// 12px more width than the screen and even borders give.
const DUO_HINGE = 12;
const SPINE_OUT = 0; // the hinge is flush with the frame (reference mockup)

export function iphoneDuo(c: Ctx, d: Device, s: Size, open: boolean): Layout {
  return drawPhone(c, {
    screen: s,
    radius: d.frame.radius,
    spineRadius: open ? undefined : DUO_SPINE_RADIUS,
    spineWidth: open ? 0 : DUO_HINGE,
    bezel: d.frame.bezel,
    edge: open ? 4 : 3, // folded: a thin silver rim, as in the reference mockup
    finish: 'satin',
    buttons: open
      ? [{ side: 'T', at: 0.62, len: 0.07, part: 'touch-id' }, { side: 'T', at: 0.73, len: 0.045 }, { side: 'T', at: 0.79, len: 0.045 }]
      // Folded: the volume buttons sit on the top edge, the side button (Touch ID) alone on the right.
      : [{ side: 'T', at: 0.469, len: 0.115 }, { side: 'T', at: 0.622, len: 0.112 }, { side: 'R', at: 0.26, len: 0.19, part: 'touch-id' }],
    antenna: [0.12, 0.88],
    front(cc, b) {
      if (open) {
        // Where the two halves meet: a hairline seam in the frame, top and bottom.
        const seam = darken(cc.color, 0.45);
        for (const y of [b.y, b.y + b.h - 4]) el('rect', { x: b.x + b.w / 2 - 0.75, y, width: 1.5, height: 4, fill: seam }, cc.body);
      } else {
        // The closed spine: the hinge's rounded metal back, the full height of the left side and a
        // little proud of it, shaded as a cylinder, with the seam where the halves close.
        const width = SPINE_OUT + 3 + DUO_HINGE; // ends where the glass begins (edge = 3, then the hinge)
        const shade = cc.linear('spine', [
          [0, darken(cc.color, 0.35)], [0.3, lighten(cc.color, 0.55)], [0.55, lighten(cc.color, 0.2)], [1, darken(cc.color, 0.25)],
        ], [0, 0, 1, 0]);
        const g = el('g', { 'data-part': 'spine' }, cc.body);
        el('rect', {
          x: b.x - SPINE_OUT, y: b.y + 3, width, height: b.h - 6, rx: width / 2,
          fill: shade, stroke: '#000000', 'stroke-opacity': 0.4, 'stroke-width': 0.6, 'data-part': 'hinge',
        }, g);
        el('rect', { x: b.x - SPINE_OUT + width / 2 - 0.4, y: b.y + 10, width: 0.8, height: b.h - 20, fill: darken(cc.color, 0.5), 'fill-opacity': 0.6 }, g);
        // The seam where the hinge barrel meets the frame: a dark hairline down its inner edge.
        el('rect', { x: b.x - SPINE_OUT + width - 1.2, y: b.y + 2, width: 1.2, height: b.h - 4, fill: '#000000', 'fill-opacity': 0.55 }, g);
      }
    },
    cutout: open ? (cc, sr) => crease(cc, sr, true) : duoCamera,
  });
}
