import { afterEach, describe, expect, it } from 'vitest';
import { userAgentFor } from '../../src/devices/userAgents';
import { createSettings, type Store } from '../../src/storage/settings';
import { openCustomDialog, readForm } from '../../src/overlay/customDialog';
import { PHONE } from './fixtures';

function memoryStore(): Store {
  const m = new Map<string, unknown>();
  return { get: async (k) => m.get(k), set: async (k, v) => void m.set(k, v) };
}
const q = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const type = (name: string, value: string) => {
  const el = q<HTMLInputElement>(`[name="${name}"]`);
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
};
const submit = () => q<HTMLFormElement>('form').requestSubmit();
const tick = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => {
  document.body.replaceChildren();
});

describe('openCustomDialog', () => {
  it('shows an associated error for width 0 and does not resolve', async () => {
    const p = openCustomDialog(document.body, null, createSettings(memoryStore()));
    let done = false;
    void p.then(() => (done = true));
    type('name', 'Lab');
    type('width', '0');
    submit();
    await tick();
    await tick();
    const width = q<HTMLInputElement>('[name="width"]');
    const ids = width.getAttribute('aria-describedby')!.split(' ');
    const text = ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
    expect(text).toMatch(/width must be between 100 and 4096/i);
    expect(width.getAttribute('aria-invalid')).toBe('true');
    expect(done).toBe(false);
  });

  it('resolves with a custom device and stores it', async () => {
    const settings = createSettings(memoryStore());
    const p = openCustomDialog(document.body, null, settings);
    type('name', 'Lab Phone');
    type('width', '400');
    type('height', '800');
    type('pixelRatio', '2');
    submit();
    const d = await p;
    expect(d?.custom).toBe(true);
    expect(d?.name).toBe('Lab Phone');
    expect(d?.width).toBe(400);
    expect(await settings.getCustomDevices()).toHaveLength(1);
    expect(document.querySelector('.dlg')).toBeNull();
  });

  it('fills the User-Agent from the platform preset', async () => {
    void openCustomDialog(document.body, null, createSettings(memoryStore()));
    const platform = q<HTMLSelectElement>('[name="platform"]');
    platform.value = 'ios';
    platform.dispatchEvent(new Event('change', { bubbles: true }));
    expect(q<HTMLTextAreaElement>('[name="userAgent"]').value).toBe(userAgentFor('ios'));
    platform.value = 'android';
    platform.dispatchEvent(new Event('change', { bubbles: true }));
    expect(q<HTMLTextAreaElement>('[name="userAgent"]').value).toBe(userAgentFor('android'));
  });

  it('resolves null on Cancel', async () => {
    const p = openCustomDialog(document.body, null, createSettings(memoryStore()));
    q<HTMLButtonElement>('button[data-act="cancel"]').click();
    expect(await p).toBeNull();
    expect(document.querySelector('.dlg')).toBeNull();
  });

  it('pre-fills an existing device and keeps its id', async () => {
    const settings = createSettings(memoryStore());
    const saved = await settings.saveCustomDevice({ ...PHONE, id: 'custom-abc', name: 'Old', custom: true });
    expect(saved.ok).toBe(true);
    const existing = (await settings.getCustomDevices())[0];
    const p = openCustomDialog(document.body, existing, settings);
    expect(q<HTMLInputElement>('[name="name"]').value).toBe('Old');
    expect(q<HTMLInputElement>('[name="width"]').value).toBe('393');
    expect(q<HTMLInputElement>('[name="height"]').value).toBe('852');
    expect(q<HTMLInputElement>('[name="pixelRatio"]').value).toBe('3');
    expect(q<HTMLSelectElement>('[name="category"]').value).toBe('phone');
    expect(q<HTMLSelectElement>('[name="platform"]').value).toBe('ios');
    expect(q<HTMLTextAreaElement>('[name="userAgent"]').value).toBe(PHONE.userAgent);
    type('name', 'New');
    submit();
    const d = await p;
    expect(d?.id).toBe('custom-abc');
    expect(d?.name).toBe('New');
    expect(await settings.getCustomDevices()).toHaveLength(1);
  });

  it('shows the pixel ratio hint', () => {
    void openCustomDialog(document.body, null, createSettings(memoryStore()));
    expect(document.body.textContent).toContain('Shown for reference. Not emulated.');
  });
});

describe('readForm', () => {
  it('returns numbers for numeric fields and NaN for blanks', () => {
    const f = document.createElement('form');
    f.innerHTML = '<input name="name" value="A"><input name="width" value="320"><input name="height" value="">';
    const v = readForm(f);
    expect(v.name).toBe('A');
    expect(v.width).toBe(320);
    expect(Number.isNaN(v.height)).toBe(true);
  });
});
