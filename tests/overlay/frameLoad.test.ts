import { describe, expect, it } from 'vitest';
import { frameLooksFailed } from '../../src/overlay/frameLoad';

describe('frameLooksFailed', () => {
  it('recognises Chrome error pages', () => {
    expect(frameLooksFailed('chrome-error://chromewebdata/')).toBe(true);
    expect(frameLooksFailed('chromewebdata:')).toBe(true);
  });
  it('treats a normal url as loaded', () => {
    expect(frameLooksFailed('https://example.com/')).toBe(false);
    expect(frameLooksFailed('about:blank')).toBe(false);
  });
});