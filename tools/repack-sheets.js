/* =========================================================================
 * Repack oversized horizontal-strip spritesheets into mobile-safe grids.
 *
 * The game originally stored each animation as ONE horizontal strip. Many strips
 * exceed 2048px — the WebGL-1 guaranteed minimum MAX_TEXTURE_SIZE — so low/mid
 * mobile GPUs fail the upload and render the animation as a black box (the
 * explosion strip was the worst at 10240px, but 25 enemy/boss strips up to
 * 4060px black-boxed on 2048-limit devices too).
 *
 * This tool repacks each oversized strip, in source frame order, into a compact
 * grid that keeps both dimensions within the 2048 ceiling:
 *   - explosion_fx -> split into ordered multipart textures (a single texture
 *     can't hold 20x 512px frames within 2048).
 *   - every other oversized sheet -> a single compact grid each.
 *
 * Frame order is preserved (row-major). Phaser derives columns from the image
 * width and the manifest frame size, so single-grid sheets need no manifest
 * change; multipart explosion gets an explicit `parts` list.
 *
 * Zero dependencies (built-in zlib via tools/png.js). Originals are copied to
 * tools/_orig_backup/ so they remain available for local comparison but are NOT
 * in the production load path.
 * ========================================================================= */
'use strict';
const fs = require('fs');
const path = require('path');
const png = require('./png.js');

const ROOT = path.resolve(__dirname, '..');
const SHEETS_DIR = path.join(ROOT, 'src', 'ASSETS', 'sheets');
const MANIFEST = path.join(ROOT, 'src', 'ASSETS', 'sheets.json');
const BACKUP = path.join(__dirname, '_orig_backup');

// 2048 is the WebGL-1 guaranteed minimum MAX_TEXTURE_SIZE, so every shipped sheet
// must fit within it or low/mid mobile GPUs (which report exactly 2048) fail the
// upload and render the animation as a black box. The original 4096 budget left
// 25 enemy/boss strips (up to 4060px) that black-boxed on those devices.
const SHIPPED_CEIL = 2048;      // budget every shipped sheet must meet
const EXPLOSION_CEIL = 2048;    // same target for the repacked explosion

function readManifest() {
  return JSON.parse(fs.readFileSync(MANIFEST, 'utf8').replace(/^﻿/, ''));
}
function writeManifest(obj) {
  fs.writeFileSync(MANIFEST, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

// Plan a set of grid parts holding `n` frames of fw x fh within `ceiling`,
// each part a compact (near-square) grid. Returns [{cols,rows,count,frameStart}].
function planParts(fw, fh, n, ceiling) {
  const maxCols = Math.floor(ceiling / fw);
  const maxRows = Math.floor(ceiling / fh);
  if (maxCols < 1 || maxRows < 1) throw new Error('frame ' + fw + 'x' + fh + ' exceeds ceiling ' + ceiling);
  const capacity = maxCols * maxRows;
  const parts = [];
  let remaining = n, frameStart = 0;
  while (remaining > 0) {
    const cnt = Math.min(remaining, capacity);
    let best = null;
    for (let cols = 1; cols <= maxCols; cols++) {
      const rows = Math.ceil(cnt / cols);
      if (rows > maxRows) continue;
      const w = cols * fw, h = rows * fh, score = Math.max(w, h), area = w * h;
      if (!best || score < best.score || (score === best.score && area < best.area)) {
        best = { cols, rows, score, area };
      }
    }
    parts.push({ cols: best.cols, rows: best.rows, count: cnt, frameStart });
    remaining -= cnt; frameStart += cnt;
  }
  return parts;
}

// Render a part grid from the decoded source strip (frames laid out horizontally).
function renderPart(src, fw, fh, part) {
  const gw = part.cols * fw, gh = part.rows * fh;
  const data = Buffer.alloc(gw * gh * 4); // transparent
  for (let i = 0; i < part.count; i++) {
    const srcFrame = part.frameStart + i;
    const sx = srcFrame * fw;              // source strip is horizontal
    const dx = (i % part.cols) * fw;
    const dy = Math.floor(i / part.cols) * fh;
    png.blit(data, gw, src.data, src.width, sx, 0, fw, fh, dx, dy);
  }
  return { width: gw, height: gh, data };
}

function backup(name) {
  if (!fs.existsSync(BACKUP)) fs.mkdirSync(BACKUP, { recursive: true });
  const from = path.join(SHEETS_DIR, name + '.png');
  const to = path.join(BACKUP, name + '.png');
  if (fs.existsSync(from) && !fs.existsSync(to)) fs.copyFileSync(from, to);
}

function main() {
  const manifest = readManifest();
  const changed = [];

  for (const key of Object.keys(manifest)) {
    const s = manifest[key];
    if (s.parts) continue; // already multipart
    const file = path.join(SHEETS_DIR, key + '.png');
    if (!fs.existsSync(file)) continue;
    const src = png.decode(file);
    const overBudget = src.width > SHIPPED_CEIL || src.height > SHIPPED_CEIL;
    if (!overBudget) continue;

    const ceiling = (key === 'explosion_fx') ? EXPLOSION_CEIL : SHIPPED_CEIL;
    const parts = planParts(s.fw, s.fh, s.n, ceiling);
    backup(key);

    if (parts.length === 1) {
      // Single compact grid: overwrite the strip in place; manifest fw/fh/n stay.
      const img = renderPart(src, s.fw, s.fh, parts[0]);
      const bytes = png.encode(file, img);
      changed.push(`${key}: ${src.width}x${src.height} -> ${img.width}x${img.height} grid (${parts[0].cols}x${parts[0].rows}), ${(bytes/1024|0)}KB`);
    } else {
      // Multipart: part 0 keeps the sheet key; extra parts get _b, _c, ... keys.
      const manifestParts = [];
      parts.forEach((p, idx) => {
        const partKey = idx === 0 ? key : key + '_' + String.fromCharCode(97 + idx); // _b, _c
        const img = renderPart(src, s.fw, s.fh, p);
        const outFile = path.join(SHEETS_DIR, partKey + '.png');
        const bytes = png.encode(outFile, img);
        manifestParts.push({ key: partKey, cols: p.cols, rows: p.rows, count: p.count });
        changed.push(`${key} part ${idx} (${partKey}): ${img.width}x${img.height} grid (${p.cols}x${p.rows}), ${p.count} frames, ${(bytes/1024|0)}KB`);
      });
      s.parts = manifestParts;
      manifest[key] = s;
    }
  }

  writeManifest(manifest);
  console.log('Repacked ' + (changed.length) + ' output(s):');
  changed.forEach((c) => console.log('  ' + c));
  console.log('Originals backed up to tools/_orig_backup/ (not in load path).');
}

main();
