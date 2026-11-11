import { describe, expect, it } from 'vitest';
import { chromeBrands } from '../../src/devices/clientHints';
import { appVersionFor, uaDataFor } from '../../src/content/uaData';

describe('uaDataFor', () => {
  it.each(['ios', 'ipados', 'watchos', 'macos'] as const)('is undefined for %s', (p) => {
    expect(uaDataFor(p)).toBeUndefined();
  });

  it.each([
    ['android', true, 'Android', '10.0.0'],
    ['wearos', true, 'Android', '10.0.0'],
    ['windows', false, 'Windows', '15.0.0'],
  ] as const)('%s: mobile %s, platform %s', async (p, mobile, platform, platformVersion) => {
    const d = uaDataFor(p)!;
    expect(d.mobile).toBe(mobile);
    expect(d.platform).toBe(platform);
    expect(d.brands).toEqual(chromeBrands());
    expect(d.brands).not.toBe(chromeBrands());
    expect(Object.isFrozen(d)).toBe(true);
    expect(Object.isFrozen(d.brands)).toBe(true);
    expect(await d.getHighEntropyValues(['model', 'platformVersion'])).toEqual({
      brands: d.brands,
      fullVersionList: (await d.getHighEntropyValues([])).fullVersionList,
      mobile,
      platform,
      platformVersion,
      model: '',
    });
  });

  it('treats a non-touch Android frame as a desktop client hint', () => {
    expect(uaDataFor('android', 'desktop')!.mobile).toBe(false);
  });
});

describe('appVersionFor', () => {
  it('drops the leading Mozilla/', () => {
    expect(appVersionFor('Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) X')).toBe('5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) X');
    expect(appVersionFor('Other/1.0')).toBe('Other/1.0');
  });
});
