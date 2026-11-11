import type { Device } from '../devices/types';
import type { Settings } from '../storage/settings';
import { groupDevices } from './deviceFilter';
import { h } from './dom';
import type { Action, SimState } from './state';

export interface PanelDeps {
  settings: Settings;
  catalogue: Device[];
  dispatch(a: Action): void;
  openCustom(existing: Device | null): Promise<Device | null>;
  notify?(text: string): void; // shows a short message, for failures
}

const SHAPE_BOX = 30; // px; the longer side of the outline icon

function shape(d: Device): HTMLElement {
  const long = Math.max(d.width, d.height);
  const el = h('span', { class: 'shape', 'aria-hidden': 'true' });
  el.style.setProperty('width', `${Math.max(6, Math.round((d.width / long) * SHAPE_BOX))}px`);
  el.style.setProperty('height', `${Math.max(6, Math.round((d.height / long) * SHAPE_BOX))}px`);
  return h('span', { class: 'shape-box', 'aria-hidden': 'true' }, [el]);
}

export function createPanel(deps: PanelDeps): { el: HTMLElement; update(s: SimState): Promise<void> } {
  const { settings, catalogue, dispatch, openCustom } = deps;
  // Runs a click handler's async work; a failure becomes a message, not an unhandled rejection.
  const run = (work: Promise<void>, failure: string): void => {
    work.catch(() => deps.notify?.(failure));
  };

  let custom: Device[] = [];
  let favourites: string[] = [];
  let recents: string[] = [];
  let loaded = false;
  let wasOpen = false;
  let current: SimState | null = null;
  let query = '';
  let confirming: string | null = null;

  const search = h('input', {
    type: 'search',
    class: 'search',
    placeholder: 'Search devices',
    'aria-label': 'Search devices',
    autocomplete: 'off',
  });
  const addCard = h('button', { type: 'button', class: 'card add', onclick: () => run(add(), 'Could not add the device.') }, [
    h('span', { class: 'plus', 'aria-hidden': 'true', text: '+' }),
    h('span', { class: 'name', text: 'Add custom device' }),
  ]);
  const list = h('div', { class: 'groups' });
  const scroller = h('div', { class: 'scroll' }, [h('div', { class: 'grid' }, [addCard]), list]);
  const el = h('div', { class: 'panel', role: 'dialog', 'aria-label': 'Devices', hidden: true }, [search, scroller]);

  // Catalogue devices win over a custom device with the same id.
  const all = (): Device[] => {
    const ids = new Set(catalogue.map((d) => d.id));
    return [...catalogue, ...custom.filter((d) => !ids.has(d.id))];
  };

  async function load(): Promise<void> {
    [custom, favourites, recents] = await Promise.all([
      settings.getCustomDevices(),
      settings.getFavourites(),
      settings.getRecents(),
    ]);
    loaded = true;
  }

  function select(d: Device): void {
    dispatch({ type: 'set-device', device: d });
    void settings.pushRecent(d.id).then((r) => (recents = r)).catch(() => undefined);
  }

  async function add(): Promise<void> {
    const saved = await openCustom(null);
    if (!saved) return;
    await load();
    render();
    select(saved);
  }

  async function edit(d: Device): Promise<void> {
    const saved = await openCustom(d);
    if (!saved) return;
    await load();
    render();
    // The frame and User-Agent may have changed, so re-apply if it is the device in use.
    if (current?.device.id === saved.id) dispatch({ type: 'set-device', device: saved });
  }

  async function remove(d: Device): Promise<void> {
    confirming = null;
    await settings.deleteCustomDevice(d.id);
    await load();
    render();
    if (current?.device.id === d.id) {
      const fallback = catalogue.find((x) => x.category === 'phone') ?? catalogue[0];
      if (fallback) dispatch({ type: 'set-device', device: fallback });
    }
  }

  async function star(d: Device): Promise<void> {
    favourites = await settings.toggleFavourite(d.id);
    render();
    [...el.querySelectorAll<HTMLElement>('button.star')].find((b) => b.dataset.device === d.id)?.focus();
  }

  function cell(d: Device): HTMLElement {
    const isFav = favourites.includes(d.id);
    const card = h(
      'button',
      {
        type: 'button',
        class: 'card',
        'data-device': d.id,
        'aria-current': current?.device.id === d.id ? 'true' : null,
        onclick: () => select(d),
      },
      [
        shape(d),
        h('span', { class: 'name', text: d.name }),
        h('span', { class: 'size', text: `${d.width} × ${d.height}` }),
      ],
    );
    const tools: HTMLElement[] = [
      h('button', {
        type: 'button',
        class: isFav ? 'star on' : 'star',
        'data-device': d.id,
        'aria-pressed': String(isFav),
        'aria-label': isFav ? `Remove ${d.name} from favourites` : `Add ${d.name} to favourites`,
        title: isFav ? 'Remove from favourites' : 'Add to favourites',
        text: isFav ? '★' : '☆',
        onclick: () => run(star(d), 'Could not update favourites.'),
      }),
    ];
    if (d.custom) {
      tools.push(
        h('button', { type: 'button', class: 'edit', 'aria-label': `Edit ${d.name}`, text: 'Edit', onclick: () => run(edit(d), 'Could not edit the device.') }),
        h('button', {
          type: 'button',
          class: 'delete',
          'aria-label': `Delete ${d.name}`,
          text: 'Delete',
          onclick: () => {
            confirming = d.id;
            render();
            el.querySelector<HTMLElement>('button.keep')?.focus();
          },
        }),
      );
    }
    const kids: HTMLElement[] = [card, h('span', { class: 'tools-row' }, tools)];
    if (confirming === d.id) {
      kids.push(
        h('div', { class: 'confirm', role: 'alert' }, [
          h('span', { text: `Delete ${d.name}?` }),
          h('button', {
            type: 'button',
            class: 'confirm-delete',
            'aria-label': `Confirm delete ${d.name}`,
            text: 'Delete',
            onclick: () => run(remove(d), 'Could not delete the device.'),
          }),
          h('button', {
            type: 'button',
            class: 'keep',
            'aria-label': `Keep ${d.name}`,
            text: 'Keep',
            onclick: () => {
              confirming = null;
              render();
            },
          }),
        ]),
      );
    }
    return h('div', { class: 'cell' }, kids);
  }

  function render(): void {
    const groups = groupDevices(all(), { query, favourites, recents });
    const kids: HTMLElement[] = groups.map((g) =>
      h('section', { class: 'group', 'data-group': g.key }, [
        h('h3', { text: g.label }),
        h('div', { class: 'grid' }, g.devices.map(cell)),
      ]),
    );
    if (groups.length === 0) kids.push(h('p', { class: 'empty', text: 'No devices match your search.' }));
    list.replaceChildren(...kids);
  }

  search.addEventListener('input', () => {
    query = search.value;
    render();
  });

  return {
    el,
    async update(s) {
      const prevId = current?.device.id;
      current = s;
      el.hidden = !s.panelOpen;
      const opened = s.panelOpen && !wasOpen;
      wasOpen = s.panelOpen;
      const needsLoad = !loaded || opened;
      if (needsLoad) {
        confirming = null;
        await load().catch(() => undefined);
      }
      if (needsLoad || prevId !== s.device.id) render();
      if (opened) search.focus();
    },
  };
}
