import { describe, expect, it } from 'vitest';
import { clampLayoutWidth, DEFAULT_LAYOUT_WIDTH, layoutWidthFor, viewportContent } from '../../src/content/viewport';

describe('layoutWidthFor', () => {
  it('lays a page with no viewport meta out at 980px, as phone browsers do', () => {
    expect(layoutWidthFor(null)).toBe(DEFAULT_LAYOUT_WIDTH);
    expect(DEFAULT_LAYOUT_WIDTH).toBe(980);
  });

  it.each([
    ['width=device-width, initial-scale=1', null],
    ['WIDTH = DEVICE-WIDTH', null],
    ['initial-scale=1', null],
    ['initial-scale=1.0; maximum-scale=1', null],
    ['width=1024', 1024],
    ['width=600, initial-scale=1', 600],
    ['width=50', 200],
    ['width=99999', 5000],
    ['user-scalable=no', 980],
    ['', 980],
    ['width=abc', 980],
  ])('reads %j as %s', (content, expected) => {
    expect(layoutWidthFor(content)).toBe(expected);
  });
});

describe('clampLayoutWidth', () => {
  it('rejects what is not a finite number', () => {
    expect(clampLayoutWidth('980')).toBeNull();
    expect(clampLayoutWidth(Number.NaN)).toBeNull();
    expect(clampLayoutWidth(Infinity)).toBeNull();
  });
});

describe('viewportContent', () => {
  it('reads the last viewport meta, any case, or null without one', () => {
    const doc = document.implementation.createHTMLDocument('');
    expect(viewportContent(doc)).toBeNull();
    doc.head.innerHTML = '<meta name="viewport" content="width=1024"><meta name="VIEWPORT" content="width=device-width">';
    expect(viewportContent(doc)).toBe('width=device-width');
  });
});
