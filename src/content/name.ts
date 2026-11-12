// The simulated frame's window.name carries its device config (frameConfig.ts), which every page
// loaded in the frame reads at document_start. A page that assigns window.name itself would wipe
// it, and the next page in the frame would load as a plain desktop page that never reports in.
// So the page gets its own window.name: reads return what it last assigned (empty at first, as in
// a fresh tab), and an assignment is kept inside the config, so it lasts across navigations in the
// frame as window.name does.
import { encodeFrameConfig, parseFrameConfig } from './frameConfig';

// Same-origin frames nested in the simulated one find the config by reading their ancestors'
// names (main-world.ts), so the real value stays readable through this key.
const REAL_NAME = Symbol.for('framefit.realName');

export function realNameOf(w: Window): unknown {
  const read = (w as unknown as Record<symbol, unknown>)[REAL_NAME];
  return typeof read === 'function' ? (read as () => string)() : w.name;
}

export function installNameGuard(win: Window): boolean {
  const desc = Object.getOwnPropertyDescriptor(win, 'name');
  const get = desc?.get;
  const set = desc?.set;
  if (!desc?.configurable || !get || !set) return false;
  const real = (): string => String(get.call(win));
  if (!parseFrameConfig(real())) return false;
  try {
    Object.defineProperty(win, REAL_NAME, { value: real });
    Object.defineProperty(win, 'name', {
      configurable: true,
      enumerable: desc.enumerable,
      get() {
        return parseFrameConfig(real())?.ffPage ?? '';
      },
      set(value: unknown) {
        const cfg = parseFrameConfig(real());
        if (!cfg) {
          set.call(win, value);
          return;
        }
        set.call(win, encodeFrameConfig({ ...cfg, ffPage: String(value) }));
      },
    });
    return true;
  } catch {
    return false;
  }
}
