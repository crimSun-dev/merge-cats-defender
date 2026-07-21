/* =========================================================================
 * Minimal zero-dependency PNG codec (Node built-in `zlib` only).
 *
 * Scope: 8-bit, non-interlaced, truecolour-with-alpha (color type 6, RGBA).
 * Every spritesheet shipped by this project is in exactly that format, so the
 * codec deliberately does not implement palettes, 16-bit depth, or interlacing —
 * it asserts the header instead. This keeps the asset toolchain free of any
 * installed image library (honours the project's no-package-manager rule).
 * ========================================================================= */
'use strict';
const zlib = require('zlib');
const fs = require('fs');

const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// --- CRC32 (PNG polynomial) -------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

// Decode a color-type-6 8-bit PNG into { width, height, data: RGBA Buffer }.
function decode(file) {
  const buf = fs.readFileSync(file);
  if (!buf.slice(0, 8).equals(SIG)) throw new Error(file + ': not a PNG');
  let off = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.slice(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    off += 12 + len;
  }
  if (bitDepth !== 8 || colorType !== 6 || interlace !== 0) {
    throw new Error(file + ': unsupported PNG (need 8-bit RGBA non-interlaced, got depth=' +
      bitDepth + ' color=' + colorType + ' interlace=' + interlace + ')');
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = 4, stride = width * bpp;
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const inRow = y * (stride + 1) + 1;
    const outRow = y * stride, prevRow = outRow - stride;
    for (let x = 0; x < stride; x++) {
      const rawByte = raw[inRow + x];
      const a = x >= bpp ? out[outRow + x - bpp] : 0;
      const b = y > 0 ? out[prevRow + x] : 0;
      const c = (y > 0 && x >= bpp) ? out[prevRow + x - bpp] : 0;
      let val;
      switch (filter) {
        case 0: val = rawByte; break;
        case 1: val = rawByte + a; break;
        case 2: val = rawByte + b; break;
        case 3: val = rawByte + ((a + b) >> 1); break;
        case 4: val = rawByte + paeth(a, b, c); break;
        default: throw new Error(file + ': bad filter ' + filter);
      }
      out[outRow + x] = val & 0xff;
    }
  }
  return { width, height, data: out };
}

// Encode { width, height, data: RGBA Buffer } to a PNG file (filter 0 per row).
function encode(file, img) {
  const { width, height, data } = img;
  const bpp = 4, stride = width * bpp;
  const rawFiltered = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    rawFiltered[y * (stride + 1)] = 0; // filter None
    data.copy(rawFiltered, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const compressed = zlib.deflateSync(rawFiltered, { level: 9 });

  function chunk(type, dataBuf) {
    const len = Buffer.alloc(4); len.writeUInt32BE(dataBuf.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, dataBuf])), 0);
    return Buffer.concat([len, typeBuf, dataBuf, crc]);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([SIG, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
  fs.writeFileSync(file, png);
  return png.length;
}

// Blit a rectangular region of src into dst at (dx, dy).
function blit(dst, dw, src, sw, sx, sy, w, h, dx, dy) {
  for (let row = 0; row < h; row++) {
    const s = ((sy + row) * sw + sx) * 4;
    const d = ((dy + row) * dw + dx) * 4;
    src.copy(dst, d, s, s + w * 4);
  }
}

module.exports = { decode, encode, blit, crc32 };
