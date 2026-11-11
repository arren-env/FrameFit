import { describe, it, expect } from 'vitest';
import { RULES_PER_TAB, buildRules, idsFromBase, type RuleIds } from '../../src/background/rules';

const android = { userAgent: 'UA-android', platform: 'android', category: 'phone' } as const;
const mac = { userAgent: 'UA-mac', platform: 'macos', category: 'desktop' } as const;
const ids: RuleIds = [10, 11, 12, 13];

const reqValue = (rule: chrome.declarativeNetRequest.Rule, header: string) =>
  rule.action.requestHeaders?.find((h) => h.header === header)?.value;

describe('idsFromBase', () => {
  it('returns four consecutive ids', () => {
    expect(RULES_PER_TAB).toBe(4);
    expect(idsFromBase(7)).toEqual([7, 8, 9, 10]);
  });
});

describe('buildRules', () => {
  it('uses the ids passed, in order, at priority 1', () => {
    const rules = buildRules(5, ids, android);
    expect(rules.map((r) => r.id)).toEqual([10, 11, 12, 13]);
    expect(rules.every((r) => r.priority === 1)).toBe(true);
  });

  it('scopes every rule to the tab', () => {
    for (const r of buildRules(42, ids, android)) expect(r.condition.tabIds).toEqual([42]);
  });

  it('rule 1 on main_frame removes x-frame-options and replaces the CSP with a script-blocking one', () => {
    const [r1] = buildRules(5, ids, android);
    expect(r1.action.requestHeaders).toBeUndefined();
    expect(r1.action.responseHeaders).toEqual([
      { header: 'x-frame-options', operation: 'remove' },
      { header: 'content-security-policy', operation: 'set', value: "script-src 'none'; object-src 'none'" },
    ]);
    expect(r1.condition.resourceTypes).toEqual(['main_frame']);
  });

  it('rule 2 on sub_frame removes both frame-blocking headers', () => {
    const [, r2] = buildRules(5, ids, android);
    expect(r2.action.requestHeaders).toBeUndefined();
    expect(r2.action.responseHeaders).toEqual([
      { header: 'x-frame-options', operation: 'remove' },
      { header: 'content-security-policy', operation: 'remove' },
    ]);
    expect(r2.condition.resourceTypes).toEqual(['sub_frame']);
  });

  it('request header rules never touch main_frame', () => {
    const [, , r3, r4] = buildRules(5, ids, android);
    expect(r3.condition.resourceTypes).not.toContain('main_frame');
    expect(r4.condition.resourceTypes).not.toContain('main_frame');
    expect(r3.condition.resourceTypes).toContain('sub_frame');
  });

  it('rule 3 sets the device user agent', () => {
    const [, , r3] = buildRules(5, ids, android);
    expect(reqValue(r3, 'user-agent')).toBe('UA-android');
    expect(r3.action.requestHeaders?.[0].operation).toBe('set');
  });

  it('rule 4 sets Chromium client hints for an android phone', () => {
    const [, , , r4] = buildRules(5, ids, android);
    expect(reqValue(r4, 'sec-ch-ua-mobile')).toBe('?1');
    expect(reqValue(r4, 'sec-ch-ua-platform')).toBe('"Android"');
    expect(reqValue(r4, 'sec-ch-ua')).toContain('"Google Chrome";v="140"');
    expect(reqValue(r4, 'sec-ch-ua-full-version-list')).toContain('140.0.0.0');
    expect(reqValue(r4, 'sec-ch-ua-platform-version')).toBe('"10.0.0"');
    expect(reqValue(r4, 'sec-ch-ua-model')).toBe('""');
  });

  it('rule 4 removes client hints for Safari, which does not send them', () => {
    const [, , , r4] = buildRules(5, ids, mac);
    for (const header of ['sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-platform', 'sec-ch-ua-full-version-list']) {
      expect(r4.action.requestHeaders?.find((h) => h.header === header)?.operation).toBe('remove');
    }
  });

  it.each([
    ['android', '"Android"'], ['wearos', '"Android"'], ['windows', '"Windows"'],
  ] as const)('maps platform %s to %s', (platform, expected) => {
    const [, , , r4] = buildRules(5, ids, { userAgent: 'x', platform, category: 'phone' });
    expect(reqValue(r4, 'sec-ch-ua-platform')).toBe(expected);
  });

  it.each(['ios', 'ipados', 'watchos', 'macos'] as const)('strips client hints for %s', (platform) => {
    const [, , , r4] = buildRules(5, ids, { userAgent: 'x', platform, category: 'phone' });
    expect(r4.action.requestHeaders?.every((h) => h.operation === 'remove')).toBe(true);
  });

  it.each(['phone', 'tablet', 'watch'] as const)('%s is mobile', (category) => {
    const [, , , r4] = buildRules(5, ids, { userAgent: 'x', platform: 'android', category });
    expect(reqValue(r4, 'sec-ch-ua-mobile')).toBe('?1');
  });

  it('windows desktop is not mobile', () => {
    const [, , , r4] = buildRules(5, ids, { userAgent: 'x', platform: 'windows', category: 'desktop' });
    expect(reqValue(r4, 'sec-ch-ua-mobile')).toBe('?0');
  });

  it.each([-1, -5, 1.5, NaN, Infinity])('throws for bad tabId %s', (tabId) => {
    expect(() => buildRules(tabId, ids, android)).toThrow();
  });

  it.each([
    [[0, 1, 2, 3]], [[1.5, 2, 3, 4]], [[1, 2, 3, 2147483648]], [[-1, 2, 3, 4]], [[1, NaN, 3, 4]], [[1, 2, 3]],
  ] as [number[]][])('throws for bad ids %j', (bad) => {
    expect(() => buildRules(5, bad as unknown as RuleIds, android)).toThrow();
  });

  it('accepts the maximum id', () => {
    expect(() => buildRules(0, [2147483644, 2147483645, 2147483646, 2147483647], android)).not.toThrow();
  });
});
