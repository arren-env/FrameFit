import { afterEach, describe, expect, it } from 'vitest';
import { keepLinksInFrame } from '../../src/content/links';

// The simulated page sits in a sandboxed frame that may not navigate the tab: links and forms
// aimed at _top or _parent open in the frame instead.
afterEach(() => {
  document.body.replaceChildren();
  document.head.replaceChildren();
});

const click = (el: Element): void => {
  el.addEventListener('click', (e) => e.preventDefault(), { once: true }); // jsdom cannot navigate
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
};

describe('keepLinksInFrame', () => {
  it('opens _top and _parent links in the frame', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<a id="t" href="/a" target="_top"><span>go</span></a><a id="p" href="/b" target="_PARENT">b</a>';
    click(document.querySelector('#t span')!);
    click(document.getElementById('p')!);
    expect(document.getElementById('t')!.getAttribute('target')).toBe('_self');
    expect(document.getElementById('p')!.getAttribute('target')).toBe('_self');
  });

  it('honours <base target="_top"> for links with no target', () => {
    keepLinksInFrame(document);
    document.head.innerHTML = '<base target="_top">';
    document.body.innerHTML = '<a id="a" href="/a">a</a>';
    click(document.getElementById('a')!);
    expect(document.getElementById('a')!.getAttribute('target')).toBe('_self');
  });

  it('leaves new-tab and named targets alone', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<a id="n" href="/a" target="_blank">a</a><a id="w" href="/b" target="docs">b</a>';
    click(document.getElementById('n')!);
    click(document.getElementById('w')!);
    expect(document.getElementById('n')!.getAttribute('target')).toBe('_blank');
    expect(document.getElementById('w')!.getAttribute('target')).toBe('docs');
  });

  it('keeps _top form submissions in the frame', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<form id="f" action="/s" target="_top"></form>';
    const form = document.getElementById('f') as HTMLFormElement;
    form.addEventListener('submit', (e) => e.preventDefault(), { once: true });
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(form.getAttribute('target')).toBe('_self');
  });
});
