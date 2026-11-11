import { describe, expect, it } from 'vitest';
import { CSS } from '../../src/overlay/styles';

describe('overlay CSS fonts', () => {
  it('sets a sans-serif UI font at host level', () => {
    const host = /:host\{[^}]*\}/.exec(CSS)?.[0] ?? '';
    expect(host).toMatch(/font(-family)?:[^;}]*system-ui[^;}]*sans-serif/);
  });
  it('makes form controls inherit the font', () => {
    expect(CSS).toMatch(/button,input,select,textarea\{font:inherit\}/);
  });
});
