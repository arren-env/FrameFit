import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Device } from '../../src/devices/types';
import { createSettings, type Store } from '../../src/storage/settings';
import { createPanel } from '../../src/overlay/panel';
import { initialState } from '../../src/overlay/state';
import { DESKTOP, PHONE, PREFS } from './fixtures';

const ANDROID: Device = { ...PHONE, id: 'test-android', name: 'Test Android', brand: 'Beta', platform: 'android', width: 412, height: 915 };
const CATALOGUE = [PHONE, ANDROID, DESKTOP];

function memoryStore(): Store {
  const m = new Map<string, unknown>();
  return { get: async (k) => m.get(k), set: async (k, v) => void m.set(k, v) };
}
const open = (device: Device = PHONE) => ({ ...initialState(device, 'https://example.com', PREFS), panelOpen: true });
const tick = () => new Promise((r) => setTimeout(r, 0));
const flush = async () => {
  for (let i = 0; i < 5; i++) await tick();
};

async function setup(opts: { custom?: Device | null; openCustom?: (e: Device | null) => Promise<Device | null> } = {}) {
  const settings = createSettings(memoryStore());
  if (opts.custom) await settings.saveCustomDevice({ ...opts.custom });
  const dispatch = vi.fn();
  const notify = vi.fn<(text: string) => void>();
  const openCustom = vi.fn(opts.openCustom ?? (async () => null));
  const panel = createPanel({ settings, catalogue: CATALOGUE, dispatch, openCustom, notify });
  document.body.append(panel.el);
  await panel.update(open());
  return { settings, dispatch, openCustom, panel, notify };
}
const cards = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('button.card[data-device]')];
const MINE: Device = { ...PHONE, id: 'custom-mine', name: 'Mine', width: 500, height: 700, custom: true };

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('createPanel', () => {
  it('renders a card per device with name and size, highlighting the current one', async () => {
    const { panel } = await setup();
    const c = cards(panel.el);
    expect(c).toHaveLength(3);
    const phone = c.find((b) => b.dataset.device === 'test-phone')!;
    expect(phone.textContent).toContain('Test Phone');
    expect(phone.textContent).toContain('393 × 852');
    expect(phone.getAttribute('aria-current')).toBe('true');
    expect(c.find((b) => b.dataset.device === 'test-desktop')!.hasAttribute('aria-current')).toBe(false);
  });

  it('dispatches set-device and records a recent when a card is clicked', async () => {
    const { panel, dispatch, settings } = await setup();
    const push = vi.spyOn(settings, 'pushRecent');
    cards(panel.el).find((b) => b.dataset.device === 'test-android')!.click();
    expect(dispatch).toHaveBeenCalledWith({ type: 'set-device', device: ANDROID });
    expect(push).toHaveBeenCalledWith('test-android');
  });

  it('toggles a favourite with the star without selecting the device', async () => {
    const { panel, dispatch, settings } = await setup();
    panel.el.querySelector<HTMLButtonElement>('button.star[data-device="test-android"]')!.click();
    await flush();
    expect(dispatch).not.toHaveBeenCalled();
    expect(await settings.getFavourites()).toEqual(['test-android']);
    expect(panel.el.textContent).toContain('Favourites');
    expect(panel.el.querySelector('button.star[data-device="test-android"]')!.getAttribute('aria-pressed')).toBe('true');
  });

  it('filters cards as the user types in search', async () => {
    const { panel } = await setup();
    const input = panel.el.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'android';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(cards(panel.el).map((b) => b.dataset.device)).toEqual(['test-android']);
  });

  it('shows Edit and Delete only on custom cards', async () => {
    const { panel } = await setup({ custom: MINE });
    expect(cards(panel.el).map((b) => b.dataset.device)).toContain('custom-mine');
    expect(panel.el.querySelectorAll('button.edit')).toHaveLength(1);
    expect(panel.el.querySelectorAll('button.delete')).toHaveLength(1);
    expect(panel.el.querySelector('button.edit')!.getAttribute('aria-label')).toBe('Edit Mine');
  });

  it('asks for confirmation inside the panel before deleting', async () => {
    const confirm = vi.fn(() => true);
    vi.stubGlobal('confirm', confirm);
    const { panel, settings } = await setup({ custom: MINE });
    panel.el.querySelector<HTMLButtonElement>('button.delete')!.click();
    expect(await settings.getCustomDevices()).toHaveLength(1);
    panel.el.querySelector<HTMLButtonElement>('button.keep')!.click();
    await flush();
    expect(await settings.getCustomDevices()).toHaveLength(1);
    expect(panel.el.querySelector('button.confirm-delete')).toBeNull();

    panel.el.querySelector<HTMLButtonElement>('button.delete')!.click();
    panel.el.querySelector<HTMLButtonElement>('button.confirm-delete')!.click();
    await flush();
    expect(await settings.getCustomDevices()).toHaveLength(0);
    expect(cards(panel.el).map((b) => b.dataset.device)).not.toContain('custom-mine');
    expect(confirm).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('switches to the first catalogue phone when the selected custom device is deleted', async () => {
    const { panel, dispatch } = await setup({ custom: MINE });
    await panel.update(open(MINE));
    panel.el.querySelector<HTMLButtonElement>('button.delete')!.click();
    panel.el.querySelector<HTMLButtonElement>('button.confirm-delete')!.click();
    await flush();
    expect(dispatch).toHaveBeenCalledWith({ type: 'set-device', device: PHONE });
  });

  it('opens the custom dialog from the Add card and selects the new device', async () => {
    const { panel, openCustom, dispatch } = await setup({ openCustom: async () => MINE });
    panel.el.querySelector<HTMLButtonElement>('button.add')!.click();
    expect(openCustom).toHaveBeenCalledWith(null);
    await flush();
    expect(dispatch).toHaveBeenCalledWith({ type: 'set-device', device: MINE });
  });

  it('opens the dialog with the device when Edit is clicked', async () => {
    const { panel, openCustom } = await setup({ custom: MINE });
    panel.el.querySelector<HTMLButtonElement>('button.edit')!.click();
    expect(openCustom.mock.calls[0][0]).toMatchObject({ id: 'custom-mine' });
  });

  it('is hidden when closed, and ignores a custom device that reuses a catalogue id', async () => {
    const { panel } = await setup({ custom: { ...MINE, id: 'test-phone', name: 'Impostor' } });
    expect(panel.el.textContent).not.toContain('Impostor');
    await panel.update({ ...open(), panelOpen: false });
    expect(panel.el.hidden).toBe(true);
  });

  it('shows a message instead of an unhandled rejection when saving a favourite fails', async () => {
    const { panel, settings, notify } = await setup();
    vi.spyOn(settings, 'toggleFavourite').mockRejectedValue(new Error('quota'));
    panel.el.querySelector<HTMLButtonElement>('button.star[data-device="test-android"]')!.click();
    await flush();
    expect(notify).toHaveBeenCalledTimes(1);
    expect(notify.mock.calls[0][0]).toMatch(/favourite/i);
  });

  it('shows a message when the custom dialog or a delete fails', async () => {
    const { panel, settings, notify } = await setup({ custom: MINE, openCustom: async () => { throw new Error('x'); } });
    panel.el.querySelector<HTMLButtonElement>('button.add')!.click();
    await flush();
    panel.el.querySelector<HTMLButtonElement>('button.edit')!.click();
    await flush();
    vi.spyOn(settings, 'deleteCustomDevice').mockRejectedValue(new Error('x'));
    panel.el.querySelector<HTMLButtonElement>('button.delete')!.click();
    panel.el.querySelector<HTMLButtonElement>('button.confirm-delete')!.click();
    await flush();
    expect(notify).toHaveBeenCalledTimes(3);
  });
});
