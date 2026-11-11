import type { CaptureReply } from '../shared/messages';
import type { Size } from '../sim/geometry';
import { hideForShot, scaleRadius, shotFileName, shotScale, takeShot, type Box, type Measured, type ShotKind } from './screenshot';
import type { StageHandle } from './stage';
import type { ShotChoice } from './toolbar';

// The Screenshot menu's actions: capture, then save or copy, with a toast either way. Everything
// that touches Chrome or the page is passed in, so the flow is testable.
export interface ShooterDeps {
  stage: Pick<StageHandle, 'el' | 'forceScale' | 'scale' | 'bodySize' | 'shotParts'>;
  hide: HTMLElement[]; // toolbar, panel, toast
  rerender(): void;
  current(): { deviceId: string; host: string };
  toast(text: string): void;
  capture(): Promise<CaptureReply | null>; // sim/capture
  viewport(): Size;
  frames(): Promise<void>;
  render(kind: ShotKind, dataUrl: string, m: Measured): Promise<Blob>;
  download(blob: Blob, name: string): void;
  clipboard(): ((png: Promise<Blob>) => Promise<void>) | null; // null when the page has no clipboard
  now?(): Date;
}

export const OFF_SCREEN = 'Part of the device was off screen; turn on High resolution.';

export function offScreen(b: Box, v: Size): boolean {
  const e = 0.5;
  return b.x < -e || b.y < -e || b.x + b.width > v.width + e || b.y + b.height > v.height + e;
}

const errorText = (e: unknown): string => (e instanceof Error && e.message ? e.message : 'Could not take the screenshot.');

export function createShooter(d: ShooterDeps): (choice: ShotChoice, hiRes: boolean) => Promise<void> {
  // One at a time: the capture API is rate-limited, and the UI is hidden meanwhile.
  let busy = false;

  return async (choice, hiRes) => {
    if (busy) return;
    const write = choice === 'copy' ? d.clipboard() : null;
    if (choice === 'copy' && !write) {
      d.toast('The clipboard is not available on this page.');
      return;
    }
    busy = true;
    const { deviceId, host } = d.current();
    const name = shotFileName(deviceId, host, d.now?.() ?? new Date());
    let clipped = false;

    const blob = takeShot(choice === 'screen' ? 'screen' : 'frame', {
      prepare: (k) => {
        const restoreUi = hideForShot(d.stage.el, d.hide, k);
        let scaled = false;
        const restore = (): void => {
          try {
            if (scaled) {
              d.stage.forceScale(null);
              d.rerender();
            }
          } finally {
            restoreUi();
          }
        };
        try {
          if (hiRes) {
            scaled = true;
            d.stage.forceScale(shotScale(d.stage.scale(), d.stage.bodySize(), d.viewport()));
            d.rerender();
          }
        } catch (e) {
          restore();
          throw e;
        }
        return restore;
      },
      frames: d.frames,
      measure: (k) => {
        const p = d.stage.shotParts();
        const r = (k === 'frame' ? p.device : p.screen).getBoundingClientRect();
        const box = { x: r.left, y: r.top, width: r.width, height: r.height };
        const viewport = d.viewport();
        clipped = offScreen(box, viewport);
        return { box, radius: scaleRadius(p.radius, d.stage.scale()), parts: p.svgs, view: p.view, viewport, dpr: window.devicePixelRatio || 1 };
      },
      capture: async () => {
        const r = await d.capture();
        if (!r?.ok) throw new Error(r?.error || 'Could not capture the tab.');
        return r.dataUrl;
      },
      render: d.render,
    });
    let failure: unknown = null;
    blob.catch((e: unknown) => (failure = e));

    try {
      // Copy hands the clipboard the pending image now, while the click still counts.
      const pending = write ? write(blob) : null;
      let done: string;
      if (pending) {
        await pending;
        done = 'Copied';
      } else {
        d.download(await blob, name);
        done = 'Screenshot saved';
      }
      d.toast(clipped ? `${done}. ${OFF_SCREEN}` : done);
    } catch (e) {
      d.toast(errorText(failure ?? e));
    } finally {
      busy = false;
    }
  };
}
