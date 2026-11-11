import { describe, it, expect } from 'vitest';
import { NAME } from '../src/shared/brand';

describe('brand', () => {
  it('names the extension FrameFit', () => {
    expect(NAME).toBe('FrameFit');
  });
});
