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

  it('opens a plain _blank click in the frame, as a phone shows it on the same screen', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<a id="n" href="/a" target="_BLANK">a</a>';
    click(document.getElementById('n')!);
    expect(document.getElementById('n')!.getAttribute('target')).toBe('_self');
  });

  it('honours <base target="_blank"> for links with no target', () => {
    keepLinksInFrame(document);
    document.head.innerHTML = '<base target="_blank">';
    document.body.innerHTML = '<a id="a" href="/a">a</a>';
    click(document.getElementById('a')!);
    expect(document.getElementById('a')!.getAttribute('target')).toBe('_self');
  });

  it('leaves a Ctrl, Cmd or Shift click on _blank alone: a real tab was asked for', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<a id="n" href="/a" target="_blank">a</a>';
    const link = document.getElementById('n')!;
    for (const mod of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }]) {
      link.addEventListener('click', (e) => e.preventDefault(), { once: true });
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...mod }));
    }
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('leaves _blank downloads and PDFs to a real tab: Chrome shows no PDF viewer in the frame', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<a id="d" href="/r" download target="_blank">d</a><a id="p" href="/files/Invoice.PDF?x=1" target="_blank">p</a><a id="h" href="/pdf-guide" target="_blank">h</a>';
    for (const id of ['d', 'p', 'h']) click(document.getElementById(id)!);
    expect(document.getElementById('d')!.getAttribute('target')).toBe('_blank');
    expect(document.getElementById('p')!.getAttribute('target')).toBe('_blank');
    expect(document.getElementById('h')!.getAttribute('target')).toBe('_self');
  });

  it('leaves named targets alone', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<a id="w" href="/b" target="docs">b</a>';
    click(document.getElementById('w')!);
    expect(document.getElementById('w')!.getAttribute('target')).toBe('docs');
  });

  it('keeps _blank form submissions in the frame', () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<form id="f" action="/s" target="_blank"></form>';
    const form = document.getElementById('f') as HTMLFormElement;
    form.addEventListener('submit', (e) => e.preventDefault(), { once: true });
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(form.getAttribute('target')).toBe('_self');
  });

  it("rewrites a submit button's formtarget, which wins over the form's target", () => {
    keepLinksInFrame(document);
    document.body.innerHTML = '<form id="f" action="/s"><button id="b" formtarget="_blank">go</button></form>';
    const form = document.getElementById('f') as HTMLFormElement;
    const button = document.getElementById('b') as HTMLButtonElement;
    form.addEventListener('submit', (e) => e.preventDefault(), { once: true });
    const ev = new Event('submit', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'submitter', { value: button });
    form.dispatchEvent(ev);
    expect(button.getAttribute('formtarget')).toBe('_self');
    expect(form.hasAttribute('target')).toBe(false);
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
