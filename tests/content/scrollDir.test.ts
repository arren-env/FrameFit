import { describe, expect, it } from 'vitest';
import { INITIAL_SCROLL, SCROLL_THRESHOLD, isAtBottom, nextScrollState, rebaseScroll, type ScrollState } from '../../src/content/scrollDir';

const run = (ys: number[], from: ScrollState = INITIAL_SCROLL) => {
  let s = from;
  const emits: unknown[] = [];
  for (const y of ys) {
    const r = nextScrollState(s, y);
    s = r.state;
    if (r.emit) emits.push(r.emit);
  }
  return { s, emits };
};

describe('nextScrollState', () => {
  it('uses a 12px threshold', () => {
    expect(SCROLL_THRESHOLD).toBe(12);
  });

  it('starts expanded at the top', () => {
    expect(INITIAL_SCROLL).toMatchObject({ collapsed: false, atTop: true });
  });

  it('collapses when scrolling down past the threshold', () => {
    const { s, emits } = run([13]);
    expect(s.collapsed).toBe(true);
    expect(emits).toEqual([{ dir: 'down', atTop: false }]);
    expect(run([5, 13]).s.collapsed).toBe(true);
  });

  it('ignores jitter of 12px or less', () => {
    const { s, emits } = run([6, 12, 8, 12]);
    expect(s.collapsed).toBe(false);
    // Leaving the top is a state change, so it emits once; nothing after that.
    expect(emits).toEqual([{ dir: 'up', atTop: false }]);
  });

  it('does not expand on small reversals while collapsed', () => {
    const { s, emits } = run([50, 45, 40, 48]);
    expect(s.collapsed).toBe(true);
    expect(emits).toEqual([{ dir: 'down', atTop: false }]);
  });

  it('expands when scrolling up past the threshold from the last extreme', () => {
    const { s, emits } = run([100, 120, 107]);
    expect(s.collapsed).toBe(false);
    expect(emits).toEqual([{ dir: 'down', atTop: false }, { dir: 'up', atTop: false }]);
  });

  it('measures the up threshold from where direction last changed', () => {
    expect(run([100, 200, 190]).s.collapsed).toBe(true);
    expect(run([100, 200, 187]).s.collapsed).toBe(false);
  });

  it('reaching the top is atTop and expands', () => {
    const { s, emits } = run([50, 100, 0]);
    expect(s).toMatchObject({ collapsed: false, atTop: true });
    expect(emits.at(-1)).toEqual({ dir: 'up', atTop: true });
  });

  it('treats negative scrollTop (overscroll) as the top', () => {
    const { s } = run([50, 100, -20]);
    expect(s).toMatchObject({ collapsed: false, atTop: true });
  });

  it('does not emit repeats while the state is unchanged', () => {
    const { emits } = run([20, 40, 60, 80, 100, 120]);
    expect(emits).toHaveLength(1);
    expect(run([0, 0, 0]).emits).toEqual([]);
  });

  it('can collapse again after expanding', () => {
    const { s, emits } = run([100, 200, 150, 170, 200]);
    expect(s.collapsed).toBe(true);
    expect(emits.map((e) => (e as { dir: string }).dir)).toEqual(['down', 'up', 'down']);
  });

  it('does not mutate its input', () => {
    const prev = { ...INITIAL_SCROLL };
    nextScrollState(prev, 100);
    expect(prev).toEqual(INITIAL_SCROLL);
  });
});

describe('resize and the bottom of the page (Android toolbar)', () => {
  const collapsedAt = (y: number): ScrollState => ({ collapsed: true, atTop: false, anchor: y });

  it('rebaseScroll moves the anchor to the current position, keeps the bar state and emits nothing', () => {
    const s = rebaseScroll(collapsedAt(1000), 944);
    expect(s).toEqual({ collapsed: true, atTop: false, anchor: 944 });
    expect(rebaseScroll(collapsedAt(1000), 0)).toEqual({ collapsed: true, atTop: true, anchor: 0 });
  });

  it('after a resize clamps scrollTop by 56px, the scroll that follows does not expand', () => {
    const s = rebaseScroll(collapsedAt(1000), 944);
    const r = nextScrollState(s, 944);
    expect(r.state.collapsed).toBe(true);
    expect(r.emit).toBeUndefined();
    // A real scroll up past the threshold still expands.
    expect(nextScrollState(r.state, 930).emit).toEqual({ dir: 'up', atTop: false });
  });

  it('at the bottom, a jump up does not expand; the anchor moves there instead', () => {
    const r = nextScrollState(collapsedAt(1000), 944, true);
    expect(r.state).toEqual({ collapsed: true, atTop: false, anchor: 944 });
    expect(r.emit).toBeUndefined();
  });

  it('a scroll up of more than the threshold after that expands', () => {
    const r = nextScrollState(collapsedAt(1000), 944, true);
    expect(nextScrollState(r.state, 940).emit).toBeUndefined();
    expect(nextScrollState(r.state, 931).emit).toEqual({ dir: 'up', atTop: false });
  });

  it('the top still wins over the bottom (a page shorter than the viewport)', () => {
    expect(nextScrollState(collapsedAt(40), 0, true).state).toMatchObject({ collapsed: false, atTop: true });
  });

  it('isAtBottom allows one pixel of rounding', () => {
    expect(isAtBottom(944, 800, 1744)).toBe(true);
    expect(isAtBottom(943.5, 800, 1744)).toBe(true);
    expect(isAtBottom(900, 800, 1744)).toBe(false);
  });
});
