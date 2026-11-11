import { describe, expect, it } from 'vitest';
import type { Device } from '../../src/devices/types';
import { groupDevices } from '../../src/overlay/deviceFilter';
import { PHONE } from './fixtures';

const dev = (o: Partial<Device>): Device => ({ ...PHONE, ...o });
const ALL: Device[] = [
  dev({ id: 'iphone-a', name: 'iPhone A', brand: 'Apple', platform: 'ios', year: 2022, width: 390 }),
  dev({ id: 'iphone-b', name: 'iPhone B', brand: 'Apple', platform: 'ios', year: 2024, width: 393 }),
  dev({ id: 'iphone-c', name: 'iPhone C', brand: 'Apple', platform: 'ios', year: 2024, width: 375 }),
  dev({ id: 'pixel-7', name: 'Pixel 7', brand: 'Google', platform: 'android', year: 2022, width: 412 }),
  dev({ id: 'ipad', name: 'iPad', brand: 'Apple', category: 'tablet', platform: 'ipados', width: 820 }),
  dev({ id: 'monitor', name: 'Monitor', brand: 'Generic', category: 'desktop', platform: 'windows', width: 1440 }),
  dev({ id: 'watch', name: 'Watch', brand: 'Acme', category: 'watch', platform: 'wearos', width: 227 }),
  dev({ id: 'mine', name: 'Mine', brand: 'Custom', custom: true, platform: 'android', width: 500 }),
];
const none = { query: '', favourites: [], recents: [] };
const labels = (g: { label: string }[]) => g.map((x) => x.label);

describe('groupDevices', () => {
  it('orders groups and splits phones by platform', () => {
    const g = groupDevices(ALL, { query: '', favourites: ['pixel-7'], recents: ['ipad'] });
    expect(labels(g)).toEqual(['Favourites', 'Recent', 'Custom', 'Android Phones', 'iPhones', 'Tablets', 'Desktops', 'Watches']);
    expect(g.find((x) => x.label === 'iPhones')!.devices.map((d) => d.id)).not.toContain('pixel-7');
    expect(g.find((x) => x.label === 'Android Phones')!.devices.map((d) => d.id)).toEqual(['pixel-7']);
  });

  it('sorts by year descending, then name', () => {
    const g = groupDevices(ALL, none).find((x) => x.label === 'iPhones')!;
    expect(g.devices.map((d) => d.id)).toEqual(['iphone-b', 'iphone-c', 'iphone-a']);
  });

  it('sorts undated devices after dated ones in the same group, by name', () => {
    const list = [
      dev({ id: 'z', name: 'Zed', platform: 'ios', year: undefined }),
      dev({ id: 'a', name: 'Alpha', platform: 'ios', year: undefined }),
      dev({ id: 'old', name: 'Old', platform: 'ios', year: 2010 }),
    ];
    const g = groupDevices(list, none).find((x) => x.label === 'iPhones')!;
    expect(g.devices.map((d) => d.id)).toEqual(['old', 'a', 'z']);
  });

  it('omits empty groups', () => {
    expect(labels(groupDevices([ALL[0]], none))).toEqual(['iPhones']);
  });

  it('filters by name, brand and bare-number width, hiding Favourites and Recent', () => {
    const q = (query: string) => groupDevices(ALL, { query, favourites: ['pixel-7'], recents: ['pixel-7'] });
    expect(q('pix').flatMap((g) => g.devices.map((d) => d.id))).toEqual(['pixel-7']);
    expect(labels(q('pix'))).toEqual(['Android Phones']);
    expect(q('GOOGLE').flatMap((g) => g.devices.map((d) => d.id))).toEqual(['pixel-7']);
    expect(q('393').flatMap((g) => g.devices.map((d) => d.id))).toEqual(['iphone-b']);
  });

  it('also filters by kind, platform and bare-number height', () => {
    const ids = (query: string) => groupDevices(ALL, { ...none, query }).flatMap((g) => g.devices.map((d) => d.id));
    expect(ids('tablet')).toEqual(['ipad']);
    expect(ids('desktop')).toEqual(['monitor']);
    expect(ids('Android').sort()).toEqual(['mine', 'pixel-7']);
    expect(ids('ipados')).toEqual(['ipad']);
    expect(ids(String(PHONE.height))).toContain('pixel-7');
  });

  it('returns [] when nothing matches', () => {
    expect(groupDevices(ALL, { ...none, query: 'zzz' })).toEqual([]);
  });

  it('ignores favourites that no longer exist and treats blank queries as empty', () => {
    const g = groupDevices(ALL, { query: '   ', favourites: ['gone'], recents: ['gone'] });
    expect(labels(g)).not.toContain('Favourites');
    expect(labels(g)).not.toContain('Recent');
    expect(labels(g)).toContain('iPhones');
  });

  it('orders Recent by the recents list (newest first), not by year', () => {
    const g = groupDevices(ALL, { query: '', favourites: [], recents: ['iphone-a', 'monitor', 'iphone-b', 'gone', 'pixel-7'] });
    expect(g.find((x) => x.label === 'Recent')!.devices.map((d) => d.id)).toEqual(['iphone-a', 'monitor', 'iphone-b', 'pixel-7']);
  });
});
