import { describe, expect, it } from 'vitest';
import { installUaData } from '../../src/content/uaData';

// A stand-in for Navigator.prototype with Chrome's own userAgentData getter on it.
const proto = (): object =>
  Object.defineProperty({}, 'userAgentData', { get: () => ({ brands: ['Chrome'] }), configurable: true });

describe('installUaData', () => {
  it('removes userAgentData when the simulated browser has none (Safari)', () => {
    const p = proto();
    installUaData(p, undefined);
    expect('userAgentData' in p).toBe(false);
  });

  it('replaces it with the simulated value otherwise', () => {
    const p = proto();
    const data = { brands: [], mobile: true, platform: 'Android' };
    installUaData(p, data as never);
    expect((p as { userAgentData: unknown }).userAgentData).toBe(data);
  });
});
