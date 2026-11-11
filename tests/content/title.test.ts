import { afterEach, describe, expect, it, vi } from 'vitest';
import { watchTitle } from '../../src/content/title';

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe('watchTitle', () => {
  let stop = (): void => undefined;
  afterEach(() => stop());

  it('reports a title a single-page app sets after its route change', async () => {
    document.title = 'Home';
    const seen = vi.fn();
    stop = watchTitle(document, seen);
    document.title = 'Pricing';
    await tick();
    expect(seen).toHaveBeenCalledTimes(1);
    expect(seen).toHaveBeenLastCalledWith('Pricing');
  });

  it('catches a <title> element swapped in, as head managers do', async () => {
    document.title = 'Home';
    const seen = vi.fn();
    stop = watchTitle(document, seen);
    document.querySelector('title')!.remove();
    document.head.append(Object.assign(document.createElement('title'), { textContent: 'Docs' }));
    await tick();
    expect(seen).toHaveBeenLastCalledWith('Docs');
  });

  it('stays quiet when other head changes leave the title alone', async () => {
    document.title = 'Home';
    const seen = vi.fn();
    stop = watchTitle(document, seen);
    document.head.append(document.createElement('meta'));
    document.title = 'Home';
    await tick();
    expect(seen).not.toHaveBeenCalled();
  });
});
