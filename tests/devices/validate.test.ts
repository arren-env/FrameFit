import { describe, it, expect } from 'vitest';
import { validateDevice, validateCatalogue } from '../../src/devices/validate';

const good = () => ({
  id: 'test-phone',
  name: 'Test Phone',
  brand: 'Acme',
  category: 'phone',
  platform: 'ios',
  width: 390,
  height: 844,
  pixelRatio: 3,
  userAgent: 'Mozilla/5.0 test',
  frame: { family: 'iphone-pro', style: 'island', radius: 56, bezel: 11, statusBar: 54, color: '#a7a29a' },
  year: 2023,
  source: 'https://example.com/spec',
});

function errorsFor(mutate: (d: any) => void): string[] {
  const d: any = good();
  mutate(d);
  const r = validateDevice(d);
  expect(r.ok).toBe(false);
  return r.ok ? [] : r.errors;
}

describe('validateDevice', () => {
  it('accepts a valid device', () => {
    const r = validateDevice(good());
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.device).toEqual(good());
  });

  it('accepts a device without year and omits the field', () => {
    const { year: _y, ...noYear } = good();
    const r = validateDevice(noYear);
    expect(r.ok).toBe(true);
    if (r.ok) expect('year' in r.device).toBe(false);
  });

  it.each([1999, 'x', 2023.5])('rejects year %j', (y) => {
    const errs = errorsFor((d) => (d.year = y));
    expect(errs.some((e) => e.includes('year'))).toBe(true);
  });

  it('accepts source "custom"', () => {
    const r = validateDevice({ ...good(), source: 'custom', custom: true });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.device.custom).toBe(true);
  });

  const cases: Array<[string, string, (d: any) => void]> = [
    ['width 0', 'width', (d) => (d.width = 0)],
    ['width -5', 'width', (d) => (d.width = -5)],
    ['width string', 'width', (d) => (d.width = 'abc')],
    ['width fractional', 'width', (d) => (d.width = 390.5)],
    ['height too big', 'height', (d) => (d.height = 99999)],
    ['pixelRatio 0', 'pixelRatio', (d) => (d.pixelRatio = 0)],
    ['blank name', 'name', (d) => (d.name = '   ')],
    ['empty userAgent', 'userAgent', (d) => (d.userAgent = '')],
    ['bad category', 'category', (d) => (d.category = 'fridge')],
    ['bad platform', 'platform', (d) => (d.platform = 'symbian')],
    ['null frame', 'frame', (d) => (d.frame = null)],
    ['bad frame style', 'frame.style', (d) => (d.frame.style = 'round')],
    ['style that does not match the family', 'frame.style', (d) => (d.frame.style = 'notch')],
    ['unknown family', 'frame.family', (d) => (d.frame.family = 'nokia-brick')],
    ['missing family on a catalogue device', 'frame.family', (d) => delete d.frame.family],
    ['short colour', 'frame.color', (d) => (d.frame.color = '#fff')],
    ['named colour', 'frame.color', (d) => (d.frame.color = 'red')],
    ['non-string colour', 'frame.color', (d) => (d.frame.color = 123)],
    ['http source', 'source', (d) => (d.source = 'http://x')],
    ['bad id', 'id', (d) => (d.id = 'Has Space')],
  ];
  for (const [label, field, mutate] of cases) {
    it(`rejects ${label}`, () => {
      const errs = errorsFor(mutate);
      expect(errs.some((e) => e.includes(field))).toBe(true);
    });
  }

  it('derives style from family when style is absent', () => {
    const d: any = good();
    delete d.frame.style;
    const r = validateDevice(d);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.device.frame.style).toBe('island');
  });

  it('accepts a device without colour and omits the field', () => {
    const d: any = good();
    delete d.frame.color;
    const r = validateDevice(d);
    expect(r.ok).toBe(true);
    if (r.ok) expect('color' in r.device.frame).toBe(false);
  });

  it('defaults a custom device with no family to plain', () => {
    const d: any = { ...good(), source: 'custom', custom: true, frame: { style: 'plain', radius: 24, bezel: 12, statusBar: 0 } };
    const r = validateDevice(d);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.device.frame).toEqual({ family: 'plain', style: 'plain', radius: 24, bezel: 12, statusBar: 0 });
  });

  it.each([
    ['island', 'iphone'], ['notch', 'iphone-notch'], ['punch-hole', 'android-hole-centre'], ['home-button', 'iphone-home'],
    ['tablet', 'ipad'], ['laptop', 'laptop'], ['monitor', 'monitor'], ['watch', 'apple-watch'], ['plain', 'plain'],
  ])('maps a legacy custom record with style %s and no family to %s', (style, family) => {
    const d: any = { ...good(), source: 'custom', custom: true, frame: { style, radius: 24, bezel: 12, statusBar: 0 } };
    const r = validateDevice(d);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.device.frame.family).toBe(family);
      expect(r.device.frame.style).toBe(style);
    }
  });

  it.each([null, 'string', []])('rejects non-object input %j', (input) => {
    const r = validateDevice(input);
    expect(r.ok).toBe(false);
  });

  it('drops unknown fields', () => {
    const r = validateDevice({ ...good(), evil: 1, frame: { ...good().frame, extra: 2 } });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect('evil' in r.device).toBe(false);
      expect('extra' in r.device.frame).toBe(false);
    }
  });
});

describe('validateCatalogue', () => {
  it('keeps good records and reports a bad one', () => {
    const r = validateCatalogue([good(), { ...good(), id: 'b', width: 0 }, { ...good(), id: 'c' }]);
    expect(r.devices.map((d) => d.id)).toEqual(['test-phone', 'c']);
    expect(r.errors).toHaveLength(1);
  });

  it('reports duplicate ids and drops the second', () => {
    const second = { ...good(), name: 'Second' };
    const r = validateCatalogue([good(), second]);
    expect(r.devices).toHaveLength(1);
    expect(r.devices[0].name).toBe('Test Phone');
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toContain('test-phone');
  });

  it('handles non-array input', () => {
    const r = validateCatalogue({});
    expect(r.devices).toEqual([]);
    expect(r.errors).toHaveLength(1);
  });
});
