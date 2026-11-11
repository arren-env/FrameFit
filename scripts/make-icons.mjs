// Generates icons/icon-{16,48,128}.png: a black rounded-rectangle outline on white.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

// Coverage of pixel centre by a rounded-rect outline (device body), plus a small home bar.
function inRoundRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

function png(size) {
  const s = size;
  const x0 = s * 0.22, x1 = s * 0.78, y0 = s * 0.08, y1 = s * 0.92;
  const r = s * 0.14;
  const t = Math.max(1.5, s * 0.09);
  const rows = [];
  const SS = 4;
  for (let py = 0; py < s; py++) {
    const row = Buffer.alloc(1 + s * 4);
    for (let px = 0; px < s; px++) {
      let cover = 0;
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const x = px + (sx + 0.5) / SS, y = py + (sy + 0.5) / SS;
        const outer = inRoundRect(x, y, x0, y0, x1, y1, r);
        const inner = inRoundRect(x, y, x0 + t, y0 + t, x1 - t, y1 - t, Math.max(0, r - t));
        const bar = inRoundRect(x, y, s * 0.4, y1 - t * 2.6, s * 0.6, y1 - t * 1.6, t * 0.5);
        if ((outer && !inner) || bar) cover++;
      }
      const v = Math.round(255 * (1 - cover / (SS * SS)));
      const o = 1 + px * 4;
      row[o] = row[o + 1] = row[o + 2] = v;
      row[o + 3] = 255;
    }
    rows.push(row);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(s, 0);
  ihdr.writeUInt32BE(s, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'icons');
mkdirSync(out, { recursive: true });
for (const size of [16, 48, 128]) writeFileSync(resolve(out, `icon-${size}.png`), png(size));
