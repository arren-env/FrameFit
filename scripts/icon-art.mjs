// FrameFit icon artwork on a 128 grid, rendered to icons/*.png by scripts/make-icons.mjs.
// A white laptop and phone on a full-bleed blue tile: no dark outlines, so it reads at full size
// on light and dark Chrome toolbars alike. `close` adds the red ✕ shown on the toolbar button
// while device view is on, since a click then closes it. `pad` insets the tile (the Web Store
// icon wants 16px of transparent margin per side at 128). The device group is translated so the
// visible white shapes (x 6..112, y 21.5..112) sit centred on the tile.
const BLUE = '#2F6FEB';
const RED = '#D93025';

export function art({ close = false, pad = 0 } = {}) {
  const s = 128 + pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${s} ${s}">
  <rect width="128" height="128" rx="28" fill="${BLUE}"/>
  <g transform="translate(5 -2.75)">
  <rect x="17" y="27" width="70" height="50" rx="7" fill="none" stroke="#FFF" stroke-width="11"/>
  <rect x="6" y="84" width="92" height="13" rx="6.5" fill="#FFF"/>
  <rect x="70" y="44" width="46" height="72" rx="11" fill="#FFF" stroke="${BLUE}" stroke-width="8"/>
  <rect x="82" y="55" width="22" height="49" rx="3" fill="${BLUE}"/>
  </g>
  ${close ? `<circle cx="92" cy="36" r="36" fill="${RED}" stroke="#FFF" stroke-width="6"/>
  <path d="M78 22L106 50M106 22L78 50" stroke="#FFF" stroke-width="13" stroke-linecap="round"/>` : ''}
</svg>`;
}
