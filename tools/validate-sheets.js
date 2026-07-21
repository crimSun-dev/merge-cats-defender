/* =========================================================================
 * Dependency-free spritesheet validator (Node built-ins only).
 *
 * Verifies every spritesheet referenced by src/ASSETS/sheets.json against:
 *   - existence of each PNG (including multipart parts);
 *   - the 2048px shipped-asset budget on both axes (WebGL-1 minimum texture
 *     size, so low/mid mobile GPUs never black-box an animation on upload);
 *   - manifest frame geometry/count: image dims are whole multiples of the
 *     declared frame size, the grid holds at least `n` frames, and multipart
 *     part dims match their declared cols/rows with counts summing to `n`.
 *
 * Reads PNG dimensions directly from the IHDR header — no image library, no
 * package manager. Exits non-zero and names every offending asset on failure.
 *
 * Usage:  node tools/validate-sheets.js
 * ========================================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SHEETS_DIR = path.join(ROOT, 'src', 'ASSETS', 'sheets');
const MANIFEST = path.join(ROOT, 'src', 'ASSETS', 'sheets.json');

// 2048 = WebGL-1 guaranteed minimum MAX_TEXTURE_SIZE. Every shipped sheet must
// fit within it so low/mid mobile GPUs never black-box an animation on upload.
const SHIPPED_CEIL = 2048;
const EXPLOSION_CEIL = 2048;

function pngSize(file) {
  const b = fs.readFileSync(file);
  if (b.length < 24 || b.toString('ascii', 1, 4) !== 'PNG') return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8').replace(/^﻿/, ''));
  const errors = [];
  let checked = 0;

  for (const key of Object.keys(manifest)) {
    const s = manifest[key];
    const ceil = key === 'explosion_fx' ? EXPLOSION_CEIL : SHIPPED_CEIL;

    if (s.parts) {
      let sum = 0;
      for (const part of s.parts) {
        const f = path.join(SHEETS_DIR, part.key + '.png');
        if (!fs.existsSync(f)) { errors.push(`${key}: missing part file ${part.key}.png`); continue; }
        const d = pngSize(f); checked++;
        if (!d) { errors.push(`${part.key}: not a valid PNG`); continue; }
        if (d.w > ceil || d.h > ceil) errors.push(`${part.key}: ${d.w}x${d.h} exceeds ${ceil}px ceiling`);
        const expW = part.cols * s.fw, expH = part.rows * s.fh;
        if (d.w !== expW || d.h !== expH) {
          errors.push(`${part.key}: PNG ${d.w}x${d.h} != declared grid ${part.cols}x${part.rows} (${expW}x${expH})`);
        }
        if (part.count > part.cols * part.rows) {
          errors.push(`${part.key}: count ${part.count} exceeds grid capacity ${part.cols * part.rows}`);
        }
        sum += part.count;
      }
      if (sum !== s.n) errors.push(`${key}: multipart frame counts sum to ${sum}, manifest n=${s.n}`);
    } else {
      const f = path.join(SHEETS_DIR, key + '.png');
      if (!fs.existsSync(f)) { errors.push(`${key}: missing file ${key}.png`); continue; }
      const d = pngSize(f); checked++;
      if (!d) { errors.push(`${key}: not a valid PNG`); continue; }
      if (d.w > SHIPPED_CEIL || d.h > SHIPPED_CEIL) errors.push(`${key}: ${d.w}x${d.h} exceeds ${SHIPPED_CEIL}px budget`);
      if (d.w % s.fw !== 0 || d.h % s.fh !== 0) {
        errors.push(`${key}: PNG ${d.w}x${d.h} is not a whole multiple of frame ${s.fw}x${s.fh}`);
      } else {
        const cols = d.w / s.fw, rows = d.h / s.fh;
        if (cols * rows < s.n) errors.push(`${key}: grid holds ${cols * rows} frames but manifest n=${s.n}`);
      }
    }
  }

  if (errors.length) {
    console.error('FAIL — spritesheet validation (' + errors.length + ' issue(s)):');
    errors.forEach((e) => console.error('  ✗ ' + e));
    process.exit(1);
  }
  console.log('PASS — ' + checked + ' texture(s) validated; all within budget and geometry-consistent.');
}

main();
