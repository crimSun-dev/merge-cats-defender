/* Battlefield placement geometry tests (correct-painted-box-placement 3.1/3.2).
 *
 * These lock in the CURRENTLY-CORRECT geometry (verified against the area PNGs by
 * direct pixel measurement: rows [302,416,531,646,761] vs config [300,415,530,645,760],
 * grey columns [272,410] vs [268,408]) so a future edit can't silently regress it:
 *   - the 3-column x 5-row (15 tower) + 5 frontline formation;
 *   - monotonic top-to-bottom lane mapping (lane 0 top, lane 4 bottom);
 *   - the source->scene affine transform invariants under different display modes;
 *   - the single canonical position: preview ghost (pos.x/pos.y), hit zone (rect
 *     centre), flash and drag-restore (pos.x/pos.y) all resolve to one point;
 *   - placement-category matching and per-position occupancy/lane registration. */
'use strict';
const assert = require('assert');
const H = require('./harness.js');

function load() {
  const sandbox = H.load(
    ['src/Data/Config.js', 'src/Interface/Scenes/BattleScene.js'],
    { Phaser: Object.assign(H.fakePhaser(), { Scene: function () {}, GameObjects: { Sprite: function () {} } }) }
  );
  return { PD: sandbox.PD, Battle: sandbox.PD.BattleScene.prototype };
}

// Cover-fitted background double: origin-centred image at (cx,cy) with uniform
// scale, matching what BattleScene passes PD.buildLayout for a given display mode.
function bg(scale, cx, cy) {
  return { width: 2143, height: 1062, originX: 0.5, originY: 0.5, x: cx, y: cy, scaleX: scale, scaleY: scale };
}
const near = (a, b, eps) => Math.abs(a - b) <= (eps == null ? 1e-6 : eps);

module.exports = [
  // --- 3.1 formation cardinality, lane ordering, transform invariants ---------
  {
    name: 'formation is 3 columns x 5 lanes = 15 towers plus 5 frontline positions',
    fn: function () {
      const { PD } = load();
      const L = PD.buildLayout(bg(0.6, 640, 360), 'area1');
      assert.strictEqual(L.towers.length, 15, '15 tower positions');
      assert.strictEqual(L.frontline.length, 5, '5 frontline positions');
      assert.strictEqual(L.positions.length, 20, 'towers + frontline');
      for (let lane = 0; lane < 5; lane++) {
        // Compare by value, not deepStrictEqual: arrays returned from the VM
        // sandbox have a different realm's Array.prototype and would fail the
        // prototype reference-equality check despite identical contents.
        const cols = L.towers.filter(t => t.lane === lane).map(t => t.col).sort().join(',');
        assert.strictEqual(cols, '0,1,2', 'lane ' + lane + ' has exactly columns 0,1,2');
      }
    }
  },
  {
    name: 'lane mapping is monotonic top-to-bottom (lane 0 highest, lane 4 lowest)',
    fn: function () {
      const { PD } = load();
      const L = PD.buildLayout(bg(0.6, 640, 360), 'area1');
      for (let lane = 1; lane < 5; lane++) {
        assert.ok(L.laneY[lane] > L.laneY[lane - 1], 'laneY increases downward at lane ' + lane);
      }
      const topRow = L.towers.filter(t => t.lane === 0).map(t => t.y);
      const botRow = L.towers.filter(t => t.lane === 4).map(t => t.y);
      assert.ok(Math.max(...topRow) < Math.min(...botRow), 'entire top row sits above the bottom row');
    }
  },
  {
    name: 'tower columns keep left-to-right source order after transform',
    fn: function () {
      const { PD } = load();
      const L = PD.buildLayout(bg(0.6, 640, 360), 'area1');
      const lane0 = L.towers.filter(t => t.lane === 0).sort((a, b) => a.col - b.col);
      assert.ok(lane0[0].x < lane0[1].x && lane0[1].x < lane0[2].x, 'col0 < col1 < col2 in world x');
    }
  },
  {
    name: 'source->scene transform is the expected affine (deltas and rect size scale with the background)',
    fn: function () {
      const { PD } = load();
      const scale = 0.6, L = PD.buildLayout(bg(scale, 640, 360), 'area1');
      const d = PD.BATTLE.DEFAULT;
      const lane0 = L.towers.filter(t => t.lane === 0).sort((a, b) => a.col - b.col);
      // World column spacing == source spacing * scale.
      assert.ok(near(lane0[1].x - lane0[0].x, (d.towerColX[1] - d.towerColX[0]) * scale, 1e-6), 'col spacing scales');
      // World row spacing == source laneY spacing * scale.
      assert.ok(near(L.laneY[1] - L.laneY[0], (d.laneY[1] - d.laneY[0]) * scale, 1e-6), 'row spacing scales');
      // Hit-rect dimensions == source slot size * scale.
      assert.ok(near(lane0[0].rect.width, d.slotW * scale, 1e-6), 'rect width scales');
      assert.ok(near(lane0[0].rect.height, d.slotH * scale, 1e-6), 'rect height scales');
    }
  },
  {
    name: 'registration invariants hold under both display-mode transforms (Fit vs Fill)',
    fn: function () {
      const { PD } = load();
      // Two different cover transforms (e.g. Fit vs Fill): different scale + offset.
      const fit = PD.buildLayout(bg(0.597, 640, 360), 'area1');
      const fill = PD.buildLayout(bg(0.678, 655, 372), 'area1');
      [fit, fill].forEach(function (L, i) {
        for (let lane = 1; lane < 5; lane++) assert.ok(L.laneY[lane] > L.laneY[lane - 1], 'mode ' + i + ' monotonic');
        L.positions.forEach(function (p) {
          assert.ok(near(p.rect.x + p.rect.width / 2, p.x, 1e-6), 'mode ' + i + ' rect x-centred on pos');
          assert.ok(near(p.rect.y + p.rect.height / 2, p.y, 1e-6), 'mode ' + i + ' rect y-centred on pos');
        });
      });
    }
  },

  // --- 3.2 one canonical position; categories, occupancy, lane registration ----
  {
    name: 'preview / hit-zone / flash / restore all resolve to one canonical anchor per position',
    fn: function () {
      const { PD } = load();
      const L = PD.buildLayout(bg(0.6, 640, 360), 'area1');
      L.positions.forEach(function (p) {
        // Hit zone is created at the rect centre (BattleScene _buildPlacement); the
        // ghost, _flashPos, deployed Unit, and _restoreUnit all use pos.x/pos.y.
        // Equal centre == every interaction state seats on the same point.
        assert.ok(near(p.rect.x + p.rect.width / 2, p.x, 1e-6), 'hit-zone centre x == pos.x');
        assert.ok(near(p.rect.y + p.rect.height / 2, p.y, 1e-6), 'hit-zone centre y == pos.y');
      });
    }
  },
  {
    name: 'placement category matching: towers take ranged/wall, frontline takes guardian/melee',
    fn: function () {
      const { Battle } = load();
      const tower = { type: 'tower' }, front = { type: 'frontline' };
      // kind-derived fallback
      assert.strictEqual(Battle._typeMatches({ kind: 'shooter' }, tower), true, 'shooter -> tower');
      assert.strictEqual(Battle._typeMatches({ kind: 'shooter' }, front), false, 'shooter not on frontline');
      assert.strictEqual(Battle._typeMatches({ kind: 'melee' }, front), true, 'melee -> frontline');
      assert.strictEqual(Battle._typeMatches({ kind: 'melee' }, tower), false, 'melee not on tower');
      // explicit placement field is authoritative over kind
      assert.strictEqual(Battle._typeMatches({ kind: 'melee', placement: 'tower' }, tower), true, 'explicit tower wins');
      assert.strictEqual(Battle._typeMatches({ kind: 'shooter', placement: 'frontline' }, front), true, 'explicit frontline wins');
    }
  },
  {
    name: 'seat shift is render-only: layout exposes seatDy (scaled) without moving anchors or hit-rects',
    fn: function () {
      const { PD } = load();
      const scale = 0.6, L = PD.buildLayout(bg(scale, 640, 360), 'area1');
      assert.ok(near(L.seatDy, PD.BATTLE.DEFAULT.seatDy * scale, 1e-6), 'seatDy = source seat * background scale');
      assert.ok(L.seatDy > 0, 'cats seat upward (positive shift)');
      // The seat shift must NOT move the canonical anchor or its hit-rect: those
      // still coincide (taps land on the box even though the sprite renders above).
      L.positions.forEach(function (p) {
        assert.ok(near(p.rect.y + p.rect.height / 2, p.y, 1e-6), 'hit-rect still centered on pos.y (unshifted)');
      });
    }
  },
  {
    name: 'positions start unoccupied and each tower is registered to its lane row (targeting origin)',
    fn: function () {
      const { PD } = load();
      const L = PD.buildLayout(bg(0.6, 640, 360), 'area1');
      L.positions.forEach(function (p) { assert.strictEqual(p.occupant, null, 'starts unoccupied'); });
      // Shooter targeting uses the shared layout.laneY[lane] (not tower.y), so a
      // per-column vertical offset does not affect lane routing. Un-offset columns
      // register to the lane row; a raised column (negative towerColDy) renders
      // above it — its own separated stack.
      var colDy = PD.BATTLE.DEFAULT.towerColDy || [];
      L.towers.forEach(function (t) {
        var dy = colDy[t.col] || 0;
        if (dy === 0) assert.ok(near(t.y, L.laneY[t.lane], 1e-6), 'shared column registers to the lane row');
        else if (dy < 0) assert.ok(t.y < L.laneY[t.lane], 'raised column renders above the lane row');
      });
    }
  }
];
