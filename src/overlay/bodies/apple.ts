import type { Device } from '../../devices/types';
import { drawPhone, iphoneNotch, island, type Button } from './phone';
import { Ctx, el, lens, mix, type Layout } from './svg';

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

export function iphoneIsland(c: Ctx, d: Device, s: Size, pro: boolean): Layout {
  return drawPhone(c, {
    screen: s,
    radius: d.frame.radius,
    bezel: d.frame.bezel,
    edge: pro ? 5 : 4.5,
    finish: pro && year(d) <= 2022 ? 'polished' : 'satin',
    buttons: [...leftButtons(d, pro), ...rightButtons(d)],
    antenna: [0.085, 0.915],
    cutout: island,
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
