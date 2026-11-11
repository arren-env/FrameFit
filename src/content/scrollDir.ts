// Pure scroll-direction logic for the simulated frame (frame.ts). Drives the iOS Safari bar and
// Android Chrome's toolbar: they collapse on scrolling down and expand on scrolling up or at the top.

export const SCROLL_THRESHOLD = 12; // px of travel from the last direction change

export interface ScrollState {
  collapsed: boolean;
  atTop: boolean;
  anchor: number; // scrollTop where the direction last changed (the running extreme)
}

export interface ScrollEmit { dir: 'up' | 'down'; atTop: boolean }

export const INITIAL_SCROLL: ScrollState = { collapsed: false, atTop: true, anchor: 0 };

// A state starting from the document's current position, expanded.
export function scrollStateAt(scrollTop: number): ScrollState {
  const y = Math.max(0, scrollTop);
  return { collapsed: false, atTop: y <= 0, anchor: y };
}

// After the viewport resized (Android's toolbar went away or came back), the browser may have
// clamped scrollTop. Start measuring from where the page is now, without a direction change.
export function rebaseScroll(prev: ScrollState, scrollTop: number): ScrollState {
  const y = Math.max(0, scrollTop);
  return { collapsed: prev.collapsed, atTop: y <= 0, anchor: y };
}

// The last pixel of the page is in view (one pixel of slack for fractional scroll positions).
export function isAtBottom(scrollTop: number, viewHeight: number, scrollHeight: number): boolean {
  return scrollTop + viewHeight >= scrollHeight - 1;
}

// `emit` is set only when `collapsed` or `atTop` changed. `atBottom`: at the end of the page a
// jump up comes from the viewport growing, not from the user, so it does not expand the bars; the
// anchor moves there, and a further scroll up past the threshold expands as usual.
export function nextScrollState(prev: ScrollState, scrollTop: number, atBottom = false): { state: ScrollState; emit?: ScrollEmit } {
  const y = Math.max(0, scrollTop);
  const atTop = y <= 0;
  let collapsed = prev.collapsed;
  let anchor = prev.anchor;

  if (atTop) {
    collapsed = false;
    anchor = 0;
  } else if (collapsed && atBottom) {
    anchor = y;
  } else if (collapsed) {
    anchor = Math.max(anchor, y);
    if (anchor - y > SCROLL_THRESHOLD) {
      collapsed = false;
      anchor = y;
    }
  } else {
    anchor = Math.min(anchor, y);
    if (y - anchor > SCROLL_THRESHOLD) {
      collapsed = true;
      anchor = y;
    }
  }

  const state = { collapsed, atTop, anchor };
  if (collapsed === prev.collapsed && atTop === prev.atTop) return { state };
  return { state, emit: { dir: collapsed ? 'down' : 'up', atTop } };
}
