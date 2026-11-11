import type { Device } from '../../devices/types';
import { drawPhone } from './phone';
import { Ctx, lens, type Layout } from './svg';

// iPads: flat aluminium edge, even bezels, a front camera in the bezel. On iPad Pro (M4),
// iPad Air (M2) and iPad (A16) the camera sits on the long edge, so in portrait it is on the
// right; iPad mini keeps it at the top.

type Size = { width: number; height: number };

export function drawIpad(c: Ctx, d: Device, s: Size): Layout {
  const mini = d.frame.family === 'ipad-mini';
  return drawPhone(c, {
    screen: s,
    radius: d.frame.radius,
    bezel: d.frame.bezel,
    edge: 3.5,
    finish: 'satin',
    buttons: [
      { side: 'T', at: 0.8, len: 0.055 },
      { side: 'R', at: 0.075, len: 0.045 },
      { side: 'R', at: 0.13, len: 0.045 },
    ],
    front(cc, b) {
      if (mini) lens(cc.body, b.x + b.w / 2, b.y + 3.5 + d.frame.bezel / 2, 3.2);
      else lens(cc.body, b.x + b.w - 3.5 - d.frame.bezel / 2, b.y + b.h / 2, 3.2);
    },
  });
}
