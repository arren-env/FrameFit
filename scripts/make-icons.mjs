// Renders icons/*.png from the artwork in scripts/icon-art.mjs. Run: node scripts/make-icons.mjs
// Toolbar sizes 16, 24 and 32 cover 100%, 150% and 200% display scaling without resampling,
// which is what blurred the icon when only 16 and 32 existed.
import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { art } from '../scripts/icon-art.mjs';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'icons');
const render = (svg, size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

writeFileSync(resolve(out, 'icon.svg'), art());
for (const size of [16, 24, 32]) {
  writeFileSync(resolve(out, `icon-${size}.png`), render(art(), size));
  writeFileSync(resolve(out, `icon-close-${size}.png`), render(art({ close: true }), size));
}
writeFileSync(resolve(out, 'icon-48.png'), render(art(), 48));
writeFileSync(resolve(out, 'icon-128.png'), render(art({ pad: 21.33 }), 128));
