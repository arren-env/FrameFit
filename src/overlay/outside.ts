import type { Action, SimState } from './state';

// A press outside the open Devices panel or popover closes it. The panel counts its own dialogs,
// scrim and the Devices button as inside; a popover counts the whole toolbar, whose buttons
// toggle popovers themselves (closing here first would reopen them on click).
export function outsideClick(
  s: Pick<SimState, 'panelOpen' | 'popover'>,
  path: readonly EventTarget[],
  parts: { panel: Element; toolbar: Element },
): Action[] {
  const out: Action[] = [];
  if (s.panelOpen) {
    const inPanel = path.some(
      (n) =>
        n === parts.panel ||
        (n instanceof Element &&
          (n.classList.contains('dlg') || n.classList.contains('scrim') || n.getAttribute('aria-label') === 'Devices')),
    );
    if (!inPanel) out.push({ type: 'close-panel' });
  }
  if (s.popover !== 'none' && !path.includes(parts.toolbar)) out.push({ type: 'toggle-popover', popover: s.popover });
  return out;
}
