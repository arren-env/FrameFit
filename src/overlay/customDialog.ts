import type { Device, Platform } from '../devices/types';
import { userAgentFor } from '../devices/userAgents';
import type { Settings } from '../storage/settings';
import { h } from './dom';

const CATEGORIES: [string, string][] = [
  ['phone', 'Phone'],
  ['tablet', 'Tablet'],
  ['desktop', 'Desktop'],
  ['watch', 'Watch'],
];
const PLATFORMS: [Platform, string][] = [
  ['android', 'Android'],
  ['ios', 'iPhone (iOS)'],
  ['ipados', 'iPad (iPadOS)'],
  ['macos', 'Mac (macOS)'],
  ['windows', 'Windows'],
  ['wearos', 'Wear OS'],
  ['watchos', 'watchOS'],
];
const NUMERIC = new Set(['width', 'height', 'pixelRatio']);
const LABELS: Record<string, string> = {
  name: 'Name',
  width: 'Width',
  height: 'Height',
  pixelRatio: 'Pixel ratio',
  category: 'Category',
  platform: 'Platform',
  userAgent: 'User-Agent',
};

// Reads the form as the plain object that saveCustomDevice validates. Blank numbers become NaN.
export function readForm(form: HTMLFormElement): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of new FormData(form).entries()) {
    if (typeof v !== 'string') continue;
    out[k] = NUMERIC.has(k) ? (v.trim() === '' ? NaN : Number(v)) : v;
  }
  return out;
}

export function openCustomDialog(
  root: ShadowRoot | HTMLElement,
  existing: Device | null,
  settings: Settings,
): Promise<Device | null> {
  return new Promise((resolve) => {
    const prevFocus = (root as ShadowRoot).activeElement ?? document.activeElement;
    const d: Pick<Device, 'name' | 'width' | 'height' | 'pixelRatio' | 'category' | 'platform' | 'userAgent'> =
      existing ?? {
        name: '',
        width: 390,
        height: 844,
        pixelRatio: 3,
        category: 'phone',
        platform: 'android',
        userAgent: userAgentFor('android'),
      };

    const errorEls = new Map<string, HTMLElement>();
    const controls = new Map<string, HTMLElement>();
    const baseDescribedBy = new Map<string, string>();

    function field(name: string, label: string, control: HTMLElement, hint?: string): HTMLElement {
      const id = `ff-${name}`;
      control.id = id;
      control.setAttribute('name', name);
      const err = h('div', { class: 'err', id: `${id}-err`, hidden: true });
      errorEls.set(name, err);
      controls.set(name, control);
      const kids: (Node | null)[] = [h('label', { for: id, text: label }), control];
      if (hint) {
        kids.push(h('div', { class: 'hint', id: `${id}-hint`, text: hint }));
        baseDescribedBy.set(name, `${id}-hint`);
      }
      kids.push(err);
      return h('div', { class: 'field' }, kids);
    }

    const num = (v: number, step: string): HTMLInputElement =>
      h('input', { type: 'number', value: String(v), step, inputmode: 'decimal' });
    const select = (opts: [string, string][], value: string): HTMLSelectElement => {
      const s = h('select', {}, opts.map(([v, t]) => h('option', { value: v, text: t })));
      s.value = value;
      return s;
    };

    const name = h('input', { type: 'text', value: d.name, maxlength: '60', autocomplete: 'off' });
    const category = select(CATEGORIES, d.category);
    const platform = select(PLATFORMS, d.platform);
    const ua = h('textarea', { rows: '3', spellcheck: 'false' });
    ua.value = d.userAgent;
    platform.addEventListener('change', () => {
      ua.value = userAgentFor(platform.value as Platform);
    });

    const general = h('div', { class: 'err', role: 'alert', hidden: true });
    const save = h('button', { type: 'submit', class: 'primary', text: 'Save' });
    const cancel = h('button', { type: 'button', 'data-act': 'cancel', text: 'Cancel' });
    const form = h(
      'form',
      { novalidate: true },
      [
        h('h2', { id: 'ff-title', text: existing ? 'Edit custom device' : 'Add custom device' }),
        field('name', 'Name', name),
        h('div', { class: 'row' }, [
          field('width', 'Width (px)', num(d.width, '1')),
          field('height', 'Height (px)', num(d.height, '1')),
        ]),
        field('pixelRatio', 'Pixel ratio', num(d.pixelRatio, 'any'), 'Shown for reference. Not emulated.'),
        h('div', { class: 'row' }, [field('category', 'Category', category), field('platform', 'Platform preset', platform)]),
        field('userAgent', 'User-Agent', ua),
        general,
        h('div', { class: 'actions' }, [cancel, save]),
      ],
    );
    for (const [n, c] of controls) {
      const base = baseDescribedBy.get(n);
      if (base) c.setAttribute('aria-describedby', base);
    }

    const native = typeof document.createElement('dialog').showModal === 'function';
    const box = native
      ? h('dialog', { class: 'dlg', 'aria-labelledby': 'ff-title' }, [form])
      : h('div', { class: 'dlg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ff-title' }, [form]);
    const outer: HTMLElement = native ? box : h('div', { class: 'scrim' }, [box]);

    let finished = false;
    function finish(result: Device | null): void {
      if (finished) return;
      finished = true;
      outer.remove();
      if (prevFocus instanceof HTMLElement) prevFocus.focus();
      resolve(result);
    }

    function showErrors(errors: string[]): void {
      for (const [n, el] of errorEls) {
        el.hidden = true;
        el.textContent = '';
        const c = controls.get(n)!;
        c.removeAttribute('aria-invalid');
        const base = baseDescribedBy.get(n);
        if (base) c.setAttribute('aria-describedby', base);
        else c.removeAttribute('aria-describedby');
      }
      general.hidden = true;
      general.textContent = '';
      let first: HTMLElement | null = null;
      const rest: string[] = [];
      for (const e of errors) {
        const key = e.split(' ')[0];
        const el = errorEls.get(key);
        if (!el) {
          rest.push(e);
          continue;
        }
        const msg = `${LABELS[key] ?? key}${e.slice(key.length)}`;
        el.textContent = el.textContent ? `${el.textContent}. ${msg}` : msg;
        el.hidden = false;
        const c = controls.get(key)!;
        c.setAttribute('aria-invalid', 'true');
        c.setAttribute('aria-describedby', [baseDescribedBy.get(key), el.id].filter(Boolean).join(' '));
        first ??= c;
      }
      if (rest.length > 0) {
        general.textContent = rest.join('. ');
        general.hidden = false;
      }
      first?.focus();
    }

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const input: Record<string, unknown> = { ...readForm(form) };
      if (existing) {
        input.id = existing.id;
        input.brand = existing.brand;
        input.frame = existing.frame;
        input.year = existing.year;
      }
      save.disabled = true;
      settings
        .saveCustomDevice(input)
        .then((r) => {
          if (r.ok) finish(r.device);
          else showErrors(r.errors);
        })
        .catch(() => showErrors(['Could not save the device. Try again.']))
        .finally(() => {
          save.disabled = false;
        });
    });
    cancel.addEventListener('click', () => finish(null));
    outer.addEventListener('keydown', (ev) => {
      const k = ev as KeyboardEvent;
      if (k.key !== 'Escape') return;
      k.stopPropagation(); // keep the panel's own Escape handling out of this
      k.preventDefault();
      finish(null);
    });
    box.addEventListener('cancel', (ev) => {
      ev.preventDefault();
      finish(null);
    });

    root.append(outer);
    if (native) (box as HTMLDialogElement).showModal();
    name.focus();
  });
}
