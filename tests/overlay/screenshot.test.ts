import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  captureRatio, composeFrame, composeScreen, cropRect, dataUrlToBlob, downloadBlob, hideForShot, maskSvg, scaleBox, shotFileName,
  shotScale, takeShot,
  type ShotDeps,
} from '../../src/overlay/screenshot';

describe('shotFileName', () => {
  const at = new Date(2026, 10, 11, 9, 5, 7);

  it('is framefit-<device-id>-<host>-<yyyymmdd-hhmmss>.png', () => {
    expect(shotFileName('iphone-16-pro', 'www.example.com', at)).toBe('framefit-iphone-16-pro-www.example.com-20261111-090507.png');
  });

  it('keeps only [a-z0-9.-] in the host', () => {
    expect(shotFileName('pixel-9', 'Ex_ample.COM:8080/..', at)).toBe('framefit-pixel-9-example.com8080..-20261111-090507.png');
    expect(shotFileName('pixel-9', 'xn--bcher-kva.example', at)).toContain('-xn--bcher-kva.example-');
  });

  it('falls back to "page" when nothing of the host is left', () => {
    expect(shotFileName('pixel-9', '', at)).toBe('framefit-pixel-9-page-20261111-090507.png');
    expect(shotFileName('pixel-9', '//', at)).toBe('framefit-pixel-9-page-20261111-090507.png');
  });

  it('cleans a custom device id the same way', () => {
    expect(shotFileName('My Phone/2', 'a.test', at)).toBe('framefit-myphone2-a.test-20261111-090507.png');
  });
});

describe('crop maths', () => {
  it('scales a CSS-px rect by the pixel ratio to whole capture pixels', () => {
    expect(cropRect({ x: 10, y: 20, width: 100, height: 50 }, 2, 2000, 2000)).toEqual({ x: 20, y: 40, width: 200, height: 100 });
  });

  it('rounds outwards on fractional ratios', () => {
    expect(cropRect({ x: 10.3, y: 0.5, width: 100.2, height: 10 }, 1.25, 2000, 2000)).toEqual({ x: 12, y: 0, width: 127, height: 14 });
  });

  it('clamps to the image bounds', () => {
    expect(cropRect({ x: -10, y: -5, width: 100, height: 100 }, 2, 150, 120)).toEqual({ x: 0, y: 0, width: 150, height: 120 });
    expect(cropRect({ x: 500, y: 500, width: 10, height: 10 }, 1, 100, 100)).toEqual({ x: 100, y: 100, width: 0, height: 0 });
  });

  it('scaleBox multiplies without rounding', () => {
    expect(scaleBox({ x: 1.5, y: 2, width: 3, height: 4 }, 2)).toEqual({ x: 3, y: 4, width: 6, height: 8 });
  });
});

describe('shotScale (high resolution)', () => {
  const body = { width: 400, height: 800 };
  it('uses 100% when the device fits the window at 100%', () => {
    expect(shotScale(0.6, body, { width: 1200, height: 1000 })).toBe(1);
  });
  it('otherwise uses the largest fitting scale', () => {
    expect(shotScale(0.6, body, { width: 1200, height: 600 })).toBe(0.75);
  });
  it('keeps a larger zoom that still fits', () => {
    expect(shotScale(1.5, body, { width: 1200, height: 1300 })).toBe(1.5);
  });
  it('shrinks a zoom that overflows the window', () => {
    expect(shotScale(1.5, body, { width: 1200, height: 1000 })).toBe(1);
  });
});

describe('maskSvg', () => {
  const NS = 'http://www.w3.org/2000/svg';
  const part = (cls: string, fill: string) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', cls);
    s.setAttribute('width', '100');
    s.setAttribute('height', '200');
    s.setAttribute('viewBox', '0 0 100 200');
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('fill', fill);
    s.append(r);
    return s;
  };

  it('serialises body and cut-outs into one sized, self-contained SVG without touching the originals', () => {
    const body = part('body', '#111111');
    const over = part('cutouts', '#222222');
    const text = maskSvg([body, over], { width: 100, height: 200 }, { width: 300, height: 600 });
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const root = doc.documentElement;
    expect(root.namespaceURI).toBe(NS);
    expect(root.getAttribute('width')).toBe('300');
    expect(root.getAttribute('height')).toBe('600');
    expect(root.getAttribute('viewBox')).toBe('0 0 100 200');
    expect(text).toContain('#111111');
    expect(text).toContain('#222222');
    expect(text).not.toContain('class=');
    expect(body.getAttribute('class')).toBe('body');
    expect(body.parentNode).toBeNull();
  });
});

describe('dataUrlToBlob', () => {
  it('decodes a base64 PNG data URL', async () => {
    const b = dataUrlToBlob('data:image/png;base64,iVBORw0K');
    expect(b.type).toBe('image/png');
    expect(b.size).toBe(6);
  });
  it('rejects anything else', () => {
    expect(() => dataUrlToBlob('https://example.com/a.png')).toThrow();
  });
});

function fakeCtx() {
  const calls: unknown[][] = [];
  const ctx = {
    globalCompositeOperation: 'source-over' as GlobalCompositeOperation,
    fillStyle: '' as string | CanvasGradient | CanvasPattern,
    drawImage: (...a: unknown[]) => calls.push(['drawImage', ctx.globalCompositeOperation, ...a.slice(1)]),
    beginPath: () => calls.push(['beginPath']),
    roundRect: (...a: unknown[]) => calls.push(['roundRect', ...a]),
    fill: () => calls.push(['fill', ctx.globalCompositeOperation]),
  };
  return { ctx, calls };
}

describe('canvas composition', () => {
  const shot = {} as CanvasImageSource;
  const mask = {} as CanvasImageSource;

  it('frame: draws the crop, then keeps only pixels inside the device mask', () => {
    const { ctx, calls } = fakeCtx();
    composeFrame(ctx, shot, { x: 20, y: 40, width: 200, height: 100 }, mask, { x: 20.5, y: 40, width: 199.5, height: 100 });
    expect(calls).toEqual([
      ['drawImage', 'source-over', 20, 40, 200, 100, 0, 0, 200, 100],
      ['drawImage', 'destination-in', 0.5, 0, 199.5, 100],
    ]);
    expect(ctx.globalCompositeOperation).toBe('source-over');
  });

  it('frame: a clamped crop keeps the mask aligned with the device', () => {
    const { ctx, calls } = fakeCtx();
    composeFrame(ctx, shot, { x: 0, y: 0, width: 150, height: 120 }, mask, { x: -20, y: -10, width: 200, height: 200 });
    expect(calls[1]).toEqual(['drawImage', 'destination-in', -20, -10, 200, 200]);
  });

  it('screen: draws the crop, then cuts it to a rounded rectangle', () => {
    const { ctx, calls } = fakeCtx();
    composeScreen(ctx, shot, { x: 10, y: 10, width: 100, height: 200 }, { x: 10, y: 10, width: 100, height: 200 }, 24);
    expect(calls).toEqual([
      ['drawImage', 'source-over', 10, 10, 100, 200, 0, 0, 100, 200],
      ['beginPath'],
      ['roundRect', 0, 0, 100, 200, 24],
      ['fill', 'destination-in'],
    ]);
    expect(ctx.globalCompositeOperation).toBe('source-over');
  });
});

describe('takeShot: hides the UI around the capture', () => {
  const measured = { box: { x: 0, y: 0, width: 1, height: 1 }, radius: 0, parts: [], view: { width: 1, height: 1 }, viewport: { width: 1, height: 1 }, dpr: 1 };
  const mk = (over: Partial<ShotDeps> = {}) => {
    const log: string[] = [];
    const deps: ShotDeps = {
      prepare: (kind) => {
        log.push(`hide:${kind}`);
        return () => log.push('restore');
      },
      frames: async () => void log.push('frames'),
      measure: () => {
        log.push('measure');
        return measured;
      },
      capture: async () => {
        log.push('capture');
        return 'data:image/png;base64,AA==';
      },
      render: async (kind, url) => {
        log.push(`render:${kind}:${url}`);
        return new Blob(['x']);
      },
      ...over,
    };
    return { deps, log };
  };

  it('hides, waits, measures, captures, restores, then renders', async () => {
    const { deps, log } = mk();
    await expect(takeShot('frame', deps)).resolves.toBeInstanceOf(Blob);
    expect(log).toEqual(['hide:frame', 'frames', 'measure', 'capture', 'restore', 'render:frame:data:image/png;base64,AA==']);
  });

  it('restores the UI when the capture fails, and passes the error on', async () => {
    const { deps, log } = mk({ capture: async () => Promise.reject(new Error('nope')) });
    await expect(takeShot('screen', deps)).rejects.toThrow('nope');
    expect(log).toEqual(['hide:screen', 'frames', 'measure', 'restore']);
  });

  it('restores the UI when measuring throws', async () => {
    const { deps, log } = mk({
      measure: () => {
        throw new Error('gone');
      },
    });
    await expect(takeShot('frame', deps)).rejects.toThrow('gone');
    expect(log).toContain('restore');
  });

  it('an error while preparing rejects without capturing', async () => {
    const { deps, log } = mk({
      prepare: () => {
        throw new Error('prep');
      },
    });
    await expect(takeShot('frame', deps)).rejects.toThrow('prep');
    expect(log).not.toContain('capture');
  });

  it('restores only once even when rendering fails', async () => {
    const { deps, log } = mk({ render: async () => Promise.reject(new Error('bad')) });
    await expect(takeShot('frame', deps)).rejects.toThrow('bad');
    expect(log.filter((l) => l === 'restore')).toHaveLength(1);
  });
});

describe('hideForShot', () => {
  it('hides the toolbar, panel and toast, marks the stage, and restores them', () => {
    const stage = document.createElement('div');
    const a = document.createElement('div');
    const b = document.createElement('div');
    b.style.visibility = 'visible';
    const restore = hideForShot(stage, [a, b], 'screen');
    expect(a.style.visibility).toBe('hidden');
    expect(b.style.visibility).toBe('hidden');
    expect(stage.classList.contains('shooting')).toBe(true);
    expect(stage.classList.contains('shot-screen')).toBe(true);
    restore();
    expect(a.style.visibility).toBe('');
    expect(b.style.visibility).toBe('visible');
    expect(stage.className).toBe('');
  });

  it('frame shots keep the cut-outs', () => {
    const stage = document.createElement('div');
    hideForShot(stage, [], 'frame');
    expect(stage.classList.contains('shot-screen')).toBe(false);
  });
});

describe('captureRatio', () => {
  it('is the captured width over the viewport width', () => {
    expect(captureRatio(2400, 1200, 1)).toBe(2);
    expect(captureRatio(1500, 1200, 2)).toBe(1.25);
  });
  it('falls back to the pixel ratio when the viewport width is unusable', () => {
    expect(captureRatio(2400, 0, 1.5)).toBe(1.5);
    expect(captureRatio(2400, Number.NaN, 2)).toBe(2);
  });
});

describe('downloadBlob', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('clicks an anchor inside the closed shadow root, never in the page DOM, and revokes the URL after 2s', () => {
    vi.useFakeTimers();
    const host = document.createElement('div');
    document.body.append(host);
    const root = host.attachShadow({ mode: 'closed' });
    const added: Node[] = [];
    const watch = new MutationObserver((records) => records.forEach((r) => added.push(...r.addedNodes)));
    watch.observe(document.body, { childList: true, subtree: true });
    let clicked: HTMLAnchorElement | null = null;
    let parentAtClick: Node | null = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked = this;
      parentAtClick = this.parentNode;
    });
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x');
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

    downloadBlob(new Blob(['x']), 'a.png', root);

    expect(create).toHaveBeenCalledTimes(1);
    expect(clicked!.download).toBe('a.png');
    expect(parentAtClick).toBe(root);
    expect(clicked!.isConnected).toBe(false);
    watch.takeRecords().forEach((r) => added.push(...r.addedNodes));
    watch.disconnect();
    expect(added).toEqual([]);
    expect(document.body.querySelector('a')).toBeNull();
    vi.advanceTimersByTime(1999);
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(revoke).toHaveBeenCalledWith('blob:x');
  });
});
