import { describe, expect, it } from 'vitest';
import { outsideClick } from '../../src/overlay/outside';

// What a pointerdown closes, from the open panel or popover and where the press landed.
const panel = document.createElement('div');
const toolbar = document.createElement('div');
const popover = toolbar.appendChild(document.createElement('div'));
const devicesBtn = Object.assign(document.createElement('button'), {});
devicesBtn.setAttribute('aria-label', 'Devices');
const stage = document.createElement('div');
const parts = { panel, toolbar };
const path = (...els: EventTarget[]): EventTarget[] => els;

describe('outsideClick', () => {
  it('closes an open popover when the press lands outside the toolbar', () => {
    expect(outsideClick({ panelOpen: false, popover: 'zoom' }, path(stage), parts)).toEqual([
      { type: 'toggle-popover', popover: 'zoom' },
    ]);
  });

  it('keeps the popover when the press is inside it or on a toolbar button', () => {
    expect(outsideClick({ panelOpen: false, popover: 'shot' }, path(popover, toolbar), parts)).toEqual([]);
    expect(outsideClick({ panelOpen: false, popover: 'info' }, path(toolbar), parts)).toEqual([]);
  });

  it('closes the panel when the press is outside it and its button', () => {
    expect(outsideClick({ panelOpen: true, popover: 'none' }, path(stage), parts)).toEqual([{ type: 'close-panel' }]);
    expect(outsideClick({ panelOpen: true, popover: 'none' }, path(panel), parts)).toEqual([]);
    expect(outsideClick({ panelOpen: true, popover: 'none' }, path(devicesBtn, toolbar), parts)).toEqual([]);
  });

  it('closes both when both are open and the press is on the stage', () => {
    expect(outsideClick({ panelOpen: true, popover: 'zoom' }, path(stage), parts)).toEqual([
      { type: 'close-panel' },
      { type: 'toggle-popover', popover: 'zoom' },
    ]);
  });

  it('does nothing when nothing is open', () => {
    expect(outsideClick({ panelOpen: false, popover: 'none' }, path(stage), parts)).toEqual([]);
  });
});
