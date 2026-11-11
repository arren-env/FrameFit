import { ESTIMATES } from '../devices/estimates';
import { canRotate, pageViewport } from '../sim/geometry';
import { fillIcon, h, themeIcon } from './dom';
import { TOOL_ICON as ICON } from './gravityIcons';
import type { Action, SimState } from './state';

// 'copy' writes the same image as 'frame' to the clipboard.
export type ShotChoice = 'frame' | 'screen' | 'copy';

const SHOTS: { label: string; choice: ShotChoice }[] = [
  { label: 'Device with frame (PNG)', choice: 'frame' },
  { label: 'Screen only (PNG)', choice: 'screen' },
  { label: 'Copy to clipboard', choice: 'copy' },
];

const ZOOMS: { label: string; zoom: number | 'fit' }[] = [
  { label: 'Fit', zoom: 'fit' },
  { label: '50%', zoom: 0.5 },
  { label: '75%', zoom: 0.75 },
  { label: '100%', zoom: 1 },
  { label: '125%', zoom: 1.25 },
  { label: '150%', zoom: 1.5 },
];

const LIMITS = [
  'This monitor’s pixel ratio is used; only the viewport size follows the device.',
  'Pages render in Chrome, not in Safari or the device’s own browser, whatever the User-Agent says.',
  'A page with no viewport tag is laid out at 980px and scaled, as on a phone. The framed page runs without its Content-Security-Policy.',
  'Dark and Light rewrite the page’s own prefers-color-scheme rules. A stylesheet from another site that cannot be read keeps the computer’s setting.',
];

function btn(label: string, icon: string, onclick: () => void): HTMLButtonElement {
  return h('button', { type: 'button', title: label, 'aria-label': label, onclick }, [fillIcon(icon)]);
}

function row(dl: HTMLElement, term: string, value: string): void {
  dl.append(h('dt', { text: term }), h('dd', { text: value }));
}

function infoPopover(s: SimState): HTMLElement {
  const d = s.device;
  const vp = pageViewport(d, s.orientation);
  const dl = h('dl');
  row(dl, 'Name', d.name);
  row(dl, 'Brand', d.brand);
  row(dl, 'Screen', `${d.width} × ${d.height}`);
  row(dl, 'Page viewport', `${vp.width} × ${vp.height}`);
  row(dl, 'Pixel ratio', String(d.pixelRatio));
  return h('div', { class: 'popover info', role: 'dialog', 'aria-label': 'Device details' }, [
    h('h2', { text: d.name }),
    dl,
    h('p', { text: 'Shown for reference. Not emulated.' }),
    ESTIMATES[d.id] ? h('p', { class: 'estimate', text: ESTIMATES[d.id] }) : null,
    h('h2', { class: 'gap', text: 'User-Agent' }),
    h('div', { text: d.userAgent }),
    h('h2', { class: 'gap', text: 'Known limits' }),
    h('ul', {}, LIMITS.map((t) => h('li', { text: t }))),
    d.platform === 'wearos' || d.platform === 'watchos'
      ? h('p', { text: 'This device has no documented browser. The User-Agent is a stand-in.' })
      : null,
  ]);
}

export function createToolbar(
  dispatch: (a: Action) => void,
  onClose: () => void,
  onShot: (choice: ShotChoice, hiRes: boolean) => void = () => undefined,
  onOpenTab: () => void = () => undefined,
): { el: HTMLElement; update(s: SimState): void } {
  const devices = btn('Devices', ICON.devices, () => dispatch({ type: 'toggle-panel' }));
  const info = btn('Device details', ICON.info, () => dispatch({ type: 'toggle-popover', popover: 'info' }));
  const rotate = btn('Rotate', ICON.rotate, () => dispatch({ type: 'rotate' }));
  // A toggle: pressed means dark. The icon shows the scheme the page is in now.
  // One icon for both appearances; aria-pressed and the title say which is on.
  const scheme = h('button', { type: 'button', title: 'Dark appearance', 'aria-label': 'Dark appearance', onclick: () => dispatch({ type: 'toggle-scheme' }) }, [themeIcon()]);
  // Pressed: only the page's viewport is shown, so it fits at 100% more often.
  const frame = btn('Hide device frame', ICON.frame, () => dispatch({ type: 'toggle-frame' }));
  const zoom = btn('Zoom', ICON.zoom, () => dispatch({ type: 'toggle-popover', popover: 'zoom' }));
  const shot = btn('Screenshot', ICON.camera, () => dispatch({ type: 'toggle-popover', popover: 'shot' }));
  // The current page in a normal tab, to inspect it with DevTools without the simulation.
  const openTab = btn('Open in new tab', ICON.openTab, onOpenTab);
  shot.setAttribute('aria-haspopup', 'menu');
  const tools = h('div', { class: 'tools' }, [btn('Close device view', ICON.close, onClose), h('hr'), devices, info, rotate, scheme, frame, zoom, shot, openTab]);
  const el = h('div', { class: 'toolbar' }, [tools]);
  let popEl: HTMLElement | null = null;
  let hiRes = true;

  function shotMenu(): HTMLElement {
    const check = h('button', {
      type: 'button',
      role: 'menuitemcheckbox',
      class: 'opt check',
      'aria-checked': String(hiRes),
      text: 'High resolution',
      onclick: () => {
        hiRes = !hiRes;
        check.setAttribute('aria-checked', String(hiRes));
      },
    });
    return h('div', { class: 'popover shot', role: 'menu', 'aria-label': 'Screenshot' }, [
      ...SHOTS.map((o) =>
        h('button', { type: 'button', role: 'menuitem', class: 'opt', text: o.label, onclick: () => onShot(o.choice, hiRes) }),
      ),
      h('hr'),
      check,
    ]);
  }

  return {
    el,
    update(s) {
      devices.classList.toggle('on', s.panelOpen);
      devices.setAttribute('aria-pressed', String(s.panelOpen));
      info.classList.toggle('on', s.popover === 'info');
      info.setAttribute('aria-expanded', String(s.popover === 'info'));
      zoom.classList.toggle('on', s.popover === 'zoom');
      zoom.setAttribute('aria-expanded', String(s.popover === 'zoom'));
      rotate.disabled = !canRotate(s.device);
      scheme.setAttribute('aria-pressed', String(s.scheme === 'dark'));
      scheme.title = s.scheme === 'dark' ? 'Appearance: Dark. Click for Light.' : 'Appearance: Light. Click for Dark.';
      frame.setAttribute('aria-pressed', String(s.frameless));
      frame.classList.toggle('on', s.frameless);
      frame.title = s.frameless ? 'Show device frame' : 'Hide device frame';
      shot.classList.toggle('on', s.popover === 'shot');
      shot.setAttribute('aria-expanded', String(s.popover === 'shot'));

      popEl?.remove();
      popEl = null;
      if (s.popover === 'info') popEl = infoPopover(s);
      else if (s.popover === 'zoom') {
        popEl = h(
          'div',
          { class: 'popover zoom', role: 'menu', 'aria-label': 'Zoom' },
          ZOOMS.map((z) =>
            h('button', {
              type: 'button',
              role: 'menuitemradio',
              class: z.zoom === s.zoom ? 'opt sel' : 'opt',
              'aria-checked': String(z.zoom === s.zoom),
              text: z.label,
              onclick: () => dispatch({ type: 'set-zoom', zoom: z.zoom }),
            }),
          ),
        );
      }
      else if (s.popover === 'shot') popEl = shotMenu();
      if (popEl) el.append(popEl);
    },
  };
}
