import { beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NAME } from '../src/shared/brand';
import { CONTENT_SCRIPTS } from '../src/background/lifecycle';

const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');

beforeAll(() => {
  execFileSync(process.execPath, [resolve(root, 'scripts/build.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });
}, 120000);

describe('build output', () => {
  it.each(['manifest.json', 'background.js', 'main-world.js', 'frame.js', 'overlay.js', 'consent.html', 'consent.js'])(
    'emits dist/%s',
    (file) => {
      expect(existsSync(resolve(dist, file))).toBe(true);
    },
  );

  it.each(['main-world.js', 'frame.js', 'overlay.js'])(
    '%s is a classic script with no top-level import or export',
    (file) => {
      const src = readFileSync(resolve(dist, file), 'utf8');
      expect(src).not.toMatch(/^\s*import[\s{*"']/m);
      expect(src).not.toMatch(/^\s*export[\s{*]/m);
    },
  );

  it.each(['main-world.js', 'frame.js', 'overlay.js'])('%s is non-empty', (file) => {
    expect(readFileSync(resolve(dist, file), 'utf8').trim().length).toBeGreaterThan(0);
  });

  it('manifest is valid, named after the brand, and references only existing files', () => {
    const manifest = JSON.parse(readFileSync(resolve(dist, 'manifest.json'), 'utf8'));
    expect(manifest.name).toBe(NAME);
    const refs: string[] = [
      manifest.background.service_worker,
      ...Object.values<string>(manifest.icons),
      ...CONTENT_SCRIPTS.flatMap((cs) => cs.js ?? []),
    ];
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(existsSync(resolve(dist, ref)), ref).toBe(true);
    }
  });

  it('declares no content scripts: the worker registers them only while device view is on', () => {
    const manifest = JSON.parse(readFileSync(resolve(dist, 'manifest.json'), 'utf8'));
    expect(manifest.content_scripts).toBeUndefined();
    expect(manifest.permissions).toContain('scripting');
  });

  it('asks for the debugger only as an optional permission, granted from the consent page', () => {
    const manifest = JSON.parse(readFileSync(resolve(dist, 'manifest.json'), 'utf8'));
    expect(manifest.permissions).not.toContain('debugger');
    expect(manifest.optional_permissions).toEqual(['debugger']);
    const page = readFileSync(resolve(dist, 'consent.html'), 'utf8');
    expect(page).toContain('src="consent.js"');
    expect(page).not.toMatch(/<script>(?!<\/script>)/); // extension pages may not run inline script
  });
});
