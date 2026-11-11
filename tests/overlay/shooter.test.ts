import { describe, expect, it, vi } from 'vitest';
import { createShooter, OFF_SCREEN, offScreen, type ShooterDeps } from '../../src/overlay/shooter';
import type { CaptureReply } from '../../src/shared/messages';

const rect = (x: number, y: number, width: number, height: number) => () =>
  ({ x, y, left: x, top: y, width, height, right: x + width, bottom: y + height, toJSON: () => ({}) }) as DOMRect;

function setup(over: Partial<ShooterDeps> = {}, box = rect(100, 50, 400, 800)) {
  const device = document.createElement('div');
  device.getBoundingClientRect = box;
  const screen = document.createElement('div');
  screen.getBoundingClientRect = rect(120, 70, 360, 760);
  const toolbar = document.createElement('div');
  const toast = vi.fn<(t: string) => void>();
  const download = vi.fn<(b: Blob, n: string) => void>();
  const capture = vi.fn<() => Promise<CaptureReply | null>>(async () => ({ ok: true, dataUrl: 'data:image/png;base64,AA==' }));
  const render = vi.fn(async () => new Blob(['png']));
  const stage = {
    el: document.createElement('div'),
    forceScale: vi.fn<(s: number | null) => void>(),
    scale: () => 0.5,
    bodySize: () => ({ width: 400, height: 800 }),
    shotParts: () => ({ device, screen, svgs: [], view: { width: 400, height: 800 }, radius: 40 }),
  };
  const deps: ShooterDeps = {
    stage,
    hide: [toolbar],
    rerender: vi.fn(),
    current: () => ({ deviceId: 'pixel-9', host: 'example.com' }),
    toast,
    capture,
    viewport: () => ({ width: 1200, height: 1000 }),
    frames: async () => undefined,
    render,
    download,
    clipboard: () => null,
    now: () => new Date(2026, 10, 11, 9, 5, 7),
    ...over,
  };
  return { shoot: createShooter(deps), deps, toast, download, capture, render, stage, toolbar };
}

describe('offScreen', () => {
  it('is true when any edge leaves the viewport (half a pixel of slack)', () => {
    const v = { width: 1200, height: 1000 };
    expect(offScreen({ x: 0, y: 0, width: 1200, height: 1000 }, v)).toBe(false);
    expect(offScreen({ x: -0.3, y: 0, width: 1200.4, height: 1000 }, v)).toBe(false);
    expect(offScreen({ x: -10, y: 0, width: 100, height: 100 }, v)).toBe(true);
    expect(offScreen({ x: 0, y: 900, width: 100, height: 200 }, v)).toBe(true);
  });
});

describe('createShooter', () => {
  it('saves a frame shot with the built file name and says so', async () => {
    const { shoot, download, toast, render, toolbar } = setup();
    await shoot('frame', false);
    expect(render).toHaveBeenCalledWith('frame', 'data:image/png;base64,AA==', expect.objectContaining({ viewport: { width: 1200, height: 1000 } }));
    expect(download).toHaveBeenCalledWith(expect.any(Blob), 'framefit-pixel-9-example.com-20261111-090507.png');
    expect(toast).toHaveBeenLastCalledWith('Screenshot saved');
    expect(toolbar.style.visibility).toBe('');
  });

  it('screen shots measure the screen element', async () => {
    const { shoot, render } = setup();
    await shoot('screen', false);
    expect(render).toHaveBeenCalledWith('screen', expect.any(String), expect.objectContaining({ box: { x: 120, y: 70, width: 360, height: 760 }, radius: 20 }));
  });

  it('runs one shot at a time', async () => {
    const { shoot, capture } = setup();
    const first = shoot('frame', false);
    await shoot('frame', false);
    await first;
    expect(capture).toHaveBeenCalledTimes(1);
    await shoot('frame', false);
    expect(capture).toHaveBeenCalledTimes(2);
  });

  it('copy without a clipboard says so and captures nothing', async () => {
    const { shoot, capture, toast } = setup();
    await shoot('copy', true);
    expect(capture).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledWith('The clipboard is not available on this page.');
  });

  it('copy hands the clipboard the pending image during the call, then says Copied', async () => {
    const write = vi.fn(async (png: Promise<Blob>) => void (await png));
    const { shoot, toast, download, capture } = setup({ clipboard: () => write });
    const done = shoot('copy', false);
    expect(write).toHaveBeenCalledTimes(1);
    expect(capture).not.toHaveBeenCalled(); // the clipboard got its promise before any await
    await done;
    expect(download).not.toHaveBeenCalled();
    expect(toast).toHaveBeenLastCalledWith('Copied');
  });

  it('a failed capture shows its error and restores the UI', async () => {
    const { shoot, toast, toolbar, stage, download } = setup({ capture: async () => ({ ok: false, error: 'Show this tab to take a screenshot.' }) });
    await shoot('frame', true);
    expect(toast).toHaveBeenLastCalledWith('Show this tab to take a screenshot.');
    expect(download).not.toHaveBeenCalled();
    expect(toolbar.style.visibility).toBe('');
    expect(stage.el.className).toBe('');
    expect(stage.forceScale).toHaveBeenLastCalledWith(null);
  });

  it('no reply at all gives a plain error', async () => {
    const { shoot, toast } = setup({ capture: async () => null });
    await shoot('frame', false);
    expect(toast).toHaveBeenLastCalledWith('Could not capture the tab.');
  });

  it('a failed copy reports the capture error, not a generic clipboard one', async () => {
    const write = vi.fn(async (png: Promise<Blob>) => {
      await png.catch(() => undefined);
      throw new DOMException('generic');
    });
    const { shoot, toast } = setup({ clipboard: () => write, capture: async () => ({ ok: false, error: 'nope' }) });
    await shoot('copy', false);
    expect(toast).toHaveBeenLastCalledWith('nope');
  });

  it('an error while setting the scale still restores the UI and reports it', async () => {
    const { shoot, toast, toolbar, stage, capture } = setup();
    stage.forceScale.mockImplementationOnce(() => {
      throw new Error('scale broke');
    });
    await shoot('frame', true);
    expect(capture).not.toHaveBeenCalled();
    expect(toolbar.style.visibility).toBe('');
    expect(stage.el.className).toBe('');
    expect(toast).toHaveBeenLastCalledWith('scale broke');
  });

  it('High resolution forces a fitting scale for the capture and clears it after', async () => {
    const { shoot, stage } = setup();
    await shoot('frame', true);
    expect(stage.forceScale.mock.calls).toEqual([[1], [null]]);
  });

  it('warns when part of the device was off screen', async () => {
    const { shoot, toast } = setup({}, rect(-50, 0, 400, 800));
    await shoot('frame', false);
    expect(toast).toHaveBeenLastCalledWith(`Screenshot saved. ${OFF_SCREEN}`);
  });
});
