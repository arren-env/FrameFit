import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { attachTouch } from '../../src/content/touch';

const w = window as unknown as { Touch?: unknown; TouchEvent?: unknown };
const hasTouch = typeof w.TouchEvent === 'function' && typeof w.Touch === 'function';

function mouse(type: string, target: Element, x: number, y: number, extra: MouseEventInit = {}) {
  // A real mousemove during a left-button drag has buttons === 1.
  const buttons = type === 'mousemove' || type === 'mousedown' ? 1 : 0;
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons, ...extra });
  target.dispatchEvent(ev);
  return ev;
}

function scrollable() {
  const box = document.createElement('div');
  box.style.overflowY = 'scroll';
  Object.defineProperty(box, 'scrollHeight', { value: 1000, configurable: true });
  Object.defineProperty(box, 'clientHeight', { value: 300, configurable: true });
  const inner = document.createElement('p');
  box.appendChild(inner);
  document.body.appendChild(box);
  return { box, inner };
}

function hScrollable() {
  const box = document.createElement('div');
  box.style.overflowX = 'auto';
  Object.defineProperty(box, 'scrollWidth', { value: 1200, configurable: true });
  Object.defineProperty(box, 'clientWidth', { value: 300, configurable: true });
  const inner = document.createElement('p');
  box.appendChild(inner);
  document.body.appendChild(box);
  return { box, inner };
}

// jsdom has no Touch constructor; these stand-ins record what attachTouch builds.
class FakeTouch {
  target: unknown;
  clientX = 0;
  clientY = 0;
  constructor(init: Record<string, unknown>) {
    Object.assign(this, init);
  }
}
class FakeTouchEvent extends Event {
  changedTouches: FakeTouch[];
  constructor(type: string, init: Record<string, unknown>) {
    super(type, init as EventInit);
    this.changedTouches = init.changedTouches as FakeTouch[];
  }
}

describe('attachTouch', () => {
  let detach: () => void;
  let seen: string[];
  let el: HTMLElement;
  const record = (e: Event) => seen.push(e.type);

  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    el = document.createElement('div');
    document.body.appendChild(el);
    seen = [];
    for (const t of ['touchstart', 'touchmove', 'touchend']) el.addEventListener(t, record);
    detach = attachTouch(window);
  });

  afterEach(() => {
    detach();
    vi.useRealTimers();
  });

  it('does not throw when mouse events fire, with or without TouchEvent', () => {
    expect(() => {
      mouse('mousedown', el, 10, 10);
      mouse('mousemove', el, 10, 30);
      mouse('mouseup', el, 10, 30);
    }).not.toThrow();
  });

  it('turns mousedown/move/up into touch events with matching coordinates', () => {
    if (!hasTouch) return;
    const pts: Array<[string, number, number]> = [];
    for (const t of ['touchstart', 'touchmove', 'touchend']) {
      el.addEventListener(t, (e) => {
        const c = (e as TouchEvent).changedTouches[0];
        pts.push([e.type, c.clientX, c.clientY]);
      });
    }
    mouse('mousedown', el, 11, 22);
    mouse('mousemove', el, 13, 44);
    mouse('mouseup', el, 13, 44);
    expect(pts).toEqual([
      ['touchstart', 11, 22],
      ['touchmove', 13, 44],
      ['touchend', 13, 44],
    ]);
  });

  it('drags content with the finger: mouse up 60px raises scrollTop by 60', () => {
    const { box, inner } = scrollable();
    mouse('mousedown', inner, 50, 200);
    mouse('mousemove', inner, 50, 140);
    expect(box.scrollTop).toBe(60);
    mouse('mouseup', inner, 50, 140);
  });

  it('cancels the click after a drag over 5px', () => {
    let clicks = 0;
    document.body.addEventListener('click', () => clicks++);
    mouse('mousedown', el, 10, 10);
    mouse('mousemove', el, 10, 40);
    mouse('mouseup', el, 10, 40);
    const click = mouse('click', el, 10, 40);
    expect(click.defaultPrevented).toBe(true);
    expect(clicks).toBe(0);
  });

  it('lets a press-release under 5px click through', () => {
    let clicks = 0;
    document.body.addEventListener('click', () => clicks++);
    mouse('mousedown', el, 10, 10);
    mouse('mousemove', el, 10, 13);
    mouse('mouseup', el, 10, 13);
    const click = mouse('click', el, 10, 13);
    expect(click.defaultPrevented).toBe(false);
    expect(clicks).toBe(1);
  });

  it('ignores mousemove with no button down', () => {
    mouse('mousemove', el, 10, 30);
    expect(seen).toEqual([]);
  });

  it.each(['input', 'textarea', 'select'])('does not start a drag on %s', (tag) => {
    const field = document.createElement(tag);
    document.body.appendChild(field);
    field.addEventListener('touchstart', record);
    mouse('mousedown', field, 5, 5);
    mouse('mousemove', field, 5, 50);
    mouse('mouseup', field, 5, 50);
    const click = mouse('click', field, 5, 50);
    expect(seen).toEqual([]);
    expect(click.defaultPrevented).toBe(false);
  });

  it('does not start a drag inside contenteditable', () => {
    const ed = document.createElement('div');
    ed.setAttribute('contenteditable', 'true');
    const child = document.createElement('span');
    ed.appendChild(child);
    document.body.appendChild(ed);
    ed.addEventListener('touchstart', record);
    mouse('mousedown', child, 5, 5);
    mouse('mousemove', child, 5, 50);
    mouse('mouseup', child, 5, 50);
    expect(seen).toEqual([]);
    expect(mouse('click', child, 5, 50).defaultPrevented).toBe(false);
  });

  it('does not start a drag inside contenteditable="plaintext-only" or an empty contenteditable', () => {
    for (const value of ['plaintext-only', '', 'PLAINTEXT-ONLY']) {
      const ed = document.createElement('div');
      ed.setAttribute('contenteditable', value);
      document.body.appendChild(ed);
      ed.addEventListener('touchstart', record);
      mouse('mousedown', ed, 5, 5);
      mouse('mousemove', ed, 5, 50);
      mouse('mouseup', ed, 5, 50);
      expect(mouse('click', ed, 5, 50).defaultPrevented).toBe(false);
      ed.remove();
    }
    expect(seen).toEqual([]);
  });

  it('still drags inside contenteditable="false"', () => {
    const off = document.createElement('div');
    off.setAttribute('contenteditable', 'false');
    document.body.appendChild(off);
    off.addEventListener('touchstart', record);
    mouse('mousedown', off, 5, 5);
    mouse('mouseup', off, 5, 5);
    if (hasTouch) expect(seen).toContain('touchstart');
    expect(() => mouse('click', off, 5, 5)).not.toThrow();
  });

  it('does not start a drag on right-button mousedown', () => {
    const { box, inner } = scrollable();
    mouse('mousedown', inner, 50, 200, { button: 2 });
    mouse('mousemove', inner, 50, 140);
    mouse('mouseup', inner, 50, 140, { button: 2 });
    expect(box.scrollTop).toBe(0);
    expect(seen).toEqual([]);
  });

  it('keeps gliding after release and stops on the next mousedown', () => {
    const { box, inner } = scrollable();
    mouse('mousedown', inner, 50, 200);
    vi.advanceTimersByTime(16);
    mouse('mousemove', inner, 50, 140);
    mouse('mouseup', inner, 50, 140);
    const atRelease = box.scrollTop;
    vi.advanceTimersByTime(100);
    expect(box.scrollTop).toBeGreaterThan(atRelease);
    mouse('mousedown', inner, 50, 140);
    const stopped = box.scrollTop;
    vi.advanceTimersByTime(500);
    expect(box.scrollTop).toBe(stopped);
  });

  it('does nothing after detach', () => {
    const { box, inner } = scrollable();
    inner.addEventListener('touchstart', record);
    detach();
    mouse('mousedown', inner, 50, 200);
    mouse('mousemove', inner, 50, 140);
    mouse('mouseup', inner, 50, 140);
    expect(box.scrollTop).toBe(0);
    expect(seen).toEqual([]);
    expect(mouse('click', inner, 50, 140).defaultPrevented).toBe(false);
  });

  it('(a) cancels the click after a horizontal drag over 5px', () => {
    mouse('mousedown', el, 10, 10);
    mouse('mousemove', el, 40, 10);
    mouse('mouseup', el, 40, 10);
    expect(mouse('click', el, 40, 10).defaultPrevented).toBe(true);
  });

  it('(a) uses the distance in both axes for the threshold', () => {
    mouse('mousedown', el, 10, 10);
    mouse('mousemove', el, 14, 14); // hypot 5.66 > 5, though each axis is 4
    mouse('mouseup', el, 14, 14);
    expect(mouse('click', el, 14, 14).defaultPrevented).toBe(true);
  });

  describe('with Touch constructors', () => {
    const g = window as unknown as Record<string, unknown>;
    let saved: [unknown, unknown];
    beforeEach(() => {
      saved = [g.Touch, g.TouchEvent];
      g.Touch = FakeTouch;
      g.TouchEvent = FakeTouchEvent;
    });
    afterEach(() => {
      [g.Touch, g.TouchEvent] = saved;
    });

    it('(b) dispatches touchmove and touchend on the touchstart target', () => {
      const other = document.createElement('div');
      document.body.appendChild(other);
      // Labels, not nodes: toEqual compares DOM nodes structurally, and both divs are empty.
      const label = (n: unknown) => (n === el ? 'el' : n === other ? 'other' : 'unknown');
      const got: string[][] = [];
      for (const n of [el, other]) {
        for (const t of ['touchstart', 'touchmove', 'touchend']) {
          n.addEventListener(t, (e) => {
            if (e.currentTarget === e.target) got.push([e.type, label(e.target), label((e as unknown as FakeTouchEvent).changedTouches[0].target)]);
          });
        }
      }
      mouse('mousedown', el, 10, 10);
      mouse('mousemove', other, 80, 10);
      mouse('mouseup', other, 80, 10);
      expect(got).toEqual([
        ['touchstart', 'el', 'el'],
        ['touchmove', 'el', 'el'],
        ['touchend', 'el', 'el'],
      ]);
    });

    it('(c) a mousemove with no buttons pressed is a release', () => {
      const { box, inner } = scrollable();
      const ends: number[] = [];
      inner.addEventListener('touchend', (e) => ends.push((e as unknown as FakeTouchEvent).changedTouches[0].clientY));
      mouse('mousedown', inner, 50, 200);
      mouse('mousemove', inner, 50, 140);
      expect(box.scrollTop).toBe(60);
      mouse('mousemove', inner, 50, 100, { buttons: 0 }); // button released outside the frame
      expect(ends).toEqual([100]);
      mouse('mousemove', inner, 50, 20, { buttons: 1 });
      expect(box.scrollTop).toBe(60);
      // The drag still cancels the following click.
      expect(mouse('click', inner, 50, 20).defaultPrevented).toBe(true);
    });
  });

  it('(d) a horizontal drag scrolls the nearest horizontally scrollable ancestor', () => {
    const { box, inner } = hScrollable();
    mouse('mousedown', inner, 200, 50);
    mouse('mousemove', inner, 140, 50);
    expect(box.scrollLeft).toBe(60);
    mouse('mousemove', inner, 170, 50);
    expect(box.scrollLeft).toBe(30);
    mouse('mouseup', inner, 170, 50);
  });

  it('(d) ignores ancestors that cannot scroll horizontally', () => {
    const { box, inner } = hScrollable();
    Object.defineProperty(box, 'scrollWidth', { value: 300, configurable: true });
    mouse('mousedown', inner, 200, 50);
    mouse('mousemove', inner, 140, 50);
    expect(box.scrollLeft).toBe(0);
    mouse('mouseup', inner, 140, 50);
  });
});

describe('synthetic pointer events', () => {
  it('report no button change while moving (button -1), and the left button on down', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const detach = attachTouch(window);
    const seen: [string, number][] = [];
    for (const t of ['pointerdown', 'pointermove', 'pointerup']) {
      el.addEventListener(t, (e) => {
        if ((e as PointerEvent).pointerType === 'touch') seen.push([t, (e as PointerEvent).button]);
      });
    }
    mouse('mousedown', el, 10, 10);
    mouse('mousemove', el, 10, 40);
    mouse('mouseup', el, 10, 40);
    detach();
    el.remove();
    expect(seen).toEqual([['pointerdown', 0], ['pointermove', -1], ['pointerup', 0]]);
  });
});
