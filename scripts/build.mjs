import { build } from 'vite';
import { rmSync, mkdirSync, cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');

const entries = [
  { name: 'background', entry: 'src/background/index.ts', format: 'es' },
  { name: 'main-world', entry: 'src/content/main-world.ts', format: 'iife' },
  { name: 'frame', entry: 'src/content/frame.ts', format: 'iife' },
  { name: 'overlay', entry: 'src/overlay/index.ts', format: 'iife' },
  { name: 'consent', entry: 'src/consent/consent.ts', format: 'iife' },
];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const { name, entry, format } of entries) {
  await build({
    root,
    configFile: false,
    logLevel: 'warn',
    build: {
      outDir: dist,
      emptyOutDir: false,
      minify: false,
      target: 'es2022',
      lib: {
        entry: resolve(root, entry),
        name: format === 'iife' ? `FrameFit_${name.replace(/-/g, '_')}` : undefined,
        formats: [format],
        fileName: () => `${name}.js`,
      },
      rollupOptions: {
        output: { inlineDynamicImports: true },
      },
    },
  });
}

cpSync(resolve(root, 'manifest.json'), resolve(dist, 'manifest.json'));
cpSync(resolve(root, 'icons'), resolve(dist, 'icons'), { recursive: true });
cpSync(resolve(root, 'pages/consent.html'), resolve(dist, 'consent.html'));
