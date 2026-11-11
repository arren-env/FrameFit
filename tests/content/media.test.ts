import { describe, expect, it } from 'vitest';
import { mediaOverride } from '../../src/content/media';

describe('mediaOverride', () => {
  it('reports a touch device for hover and pointer queries', () => {
    expect(mediaOverride('(hover: hover)', true)).toBe(false);
    expect(mediaOverride('(hover: none)', true)).toBe(true);
    expect(mediaOverride('(pointer: coarse)', true)).toBe(true);
    expect(mediaOverride('(pointer: fine)', true)).toBe(false);
    expect(mediaOverride('not (hover: hover)', true)).toBe(true);
  });

  it('leaves compound queries and desktop frames alone', () => {
    expect(mediaOverride('(hover: none) and (pointer: fine)', true)).toBeUndefined();
    expect(mediaOverride('(hover: hover)', false)).toBeUndefined();
  });

  it('leaves the colour scheme to the browser', () => {
    expect(mediaOverride('(prefers-color-scheme: dark)', true)).toBeUndefined();
    expect(mediaOverride('(prefers-color-scheme: light)', false)).toBeUndefined();
    expect(mediaOverride.length).toBe(2);
  });
});
