import { describe, it, expect } from 'vitest';
import { canSimulate, normalizeAddress } from '../../src/sim/url';

describe('canSimulate', () => {
  it.each(['https://example.com/x', 'http://localhost:3000/'])('allows %s', (u) => {
    expect(canSimulate(u)).toBe(true);
  });
  it.each([
    undefined,
    '',
    'chrome://extensions',
    'chrome-extension://abc/x.html',
    'about:blank',
    'file:///c:/a.html',
    'javascript:alert(1)',
    'https://chromewebstore.google.com/detail/x',
    'https://chrome.google.com/webstore/detail/x',
    'not a url',
  ])('rejects %s', (u) => {
    expect(canSimulate(u)).toBe(false);
  });
});

describe('normalizeAddress', () => {
  it('adds https and keeps a usable url', () => {
    expect(normalizeAddress('example.com/a')).toBe('https://example.com/a');
    expect(normalizeAddress('  http://localhost:3000/x ')).toBe('http://localhost:3000/x');
  });
  it('opens a local dev server over http, not https', () => {
    expect(normalizeAddress('localhost:3000')).toBe('http://localhost:3000');
    expect(normalizeAddress('127.0.0.1:8080/x')).toBe('http://127.0.0.1:8080/x');
    expect(normalizeAddress('localhost')).toBe('http://localhost');
    expect(normalizeAddress('app.localhost:5173')).toBe('http://app.localhost:5173');
    expect(normalizeAddress('[::1]:4000')).toBe('http://[::1]:4000');
    // Only bare local hosts: a real domain starting with "localhost" still gets https.
    expect(normalizeAddress('localhost.example.com')).toBe('https://localhost.example.com');
  });
  it('rejects scripts, the store, and blank input', () => {
    expect(normalizeAddress('javascript:alert(1)')).toBeNull();
    expect(normalizeAddress('https://chromewebstore.google.com/x')).toBeNull();
    expect(normalizeAddress('   ')).toBeNull();
  });
});
