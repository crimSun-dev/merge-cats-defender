/* Projectile splash tests (tasks 1.1-1.4): adjacent-lane splash eligibility and
 * damage, the exclusion predicate (two-lane separation, strict horizontal radius,
 * dead enemies, the direct target, edge-lane non-wrapping, splash===0), and the
 * impact regressions (stable candidate snapshot under array mutation, one pierce
 * decrement per direct collision, one impact sound, one direct-impact explosion).
 *
 * These exercise the REAL PD.Projectile via the VM harness — no reimplementation. */
'use strict';
const assert = require('assert');
const H = require('./harness.js');

// Load the real Projectile class with a fresh audio counter per test so impact
// sound counts never bleed between cases.
function setup() {
  const audio = { hits: 0 };
  const sandbox = H.load(
    ['src/Interface/Entities/Projectile.js'],
    {
      Phaser: H.fakePhaser(),
      PD: { Audio: { hit: function () { audio.hits++; } } }
    }
  );
  return { Proj: sandbox.PD.Projectile.prototype, audio: audio };
}

// Enemy double: records every takeDamage(dmg, armorPierce) call. `onDamage` lets a
// test mutate the live enemy array mid-impact to prove snapshot stability.
function enemy(lane, x, opts) {
  opts = opts || {};
  return {
    _alive: opts.alive !== false,
    lane: lane, x: x, hitR: opts.hitR != null ? opts.hitR : 20,
    hits: [],
    takeDamage: function (dmg, ap) { this.hits.push({ dmg: dmg, ap: ap }); if (opts.onDamage) opts.onDamage(this); }
  };
}

// Projectile `this` with the fields _impact touches, wired to a controllable scene.
function proj(proto, over) {
  over = over || {};
  const explosions = [];
  const ctx = {
    x: over.x != null ? over.x : 100,
    y: over.y != null ? over.y : 50,
    lane: over.lane != null ? over.lane : 2,
    damage: over.damage != null ? over.damage : 100,
    armorPierce: over.armorPierce != null ? over.armorPierce : 0,
    splash: over.splash != null ? over.splash : 40,
    pierce: over.pierce != null ? over.pierce : 1,
    _hits: [], _alive: true, active: true,
    setVisible: function () { return this; },
    _explosions: explosions,
    scene: { spawnExplosion: function (x, y, s) { explosions.push({ x: x, y: y, s: s }); } }
  };
  Object.setPrototypeOf(ctx, proto);
  return ctx;
}

module.exports = [
  // --- 1.2 direct + adjacent-lane secondaries + armor-pierce forwarding --------
  {
    name: 'direct full damage once, plus 60% to eligible enemies in impact and both adjacent lanes',
    fn: function () {
      const s = setup();
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 40, damage: 100, armorPierce: 3 });
      const direct = enemy(2, 100);
      const same = enemy(2, 120);   // dist 20 < 40
      const above = enemy(1, 110);  // adjacent, dist 10 < 40
      const below = enemy(3, 130);  // adjacent, dist 30 < 40
      const enemies = [direct, same, above, below];
      s.Proj._impact.call(p, direct, enemies);

      assert.deepStrictEqual(direct.hits, [{ dmg: 100, ap: 3 }], 'direct: full damage exactly once');
      assert.deepStrictEqual(same.hits, [{ dmg: 60, ap: 3 }], 'same lane: 60% once, armorPierce forwarded');
      assert.deepStrictEqual(above.hits, [{ dmg: 60, ap: 3 }], 'lane above: 60% once, armorPierce forwarded');
      assert.deepStrictEqual(below.hits, [{ dmg: 60, ap: 3 }], 'lane below: 60% once, armorPierce forwarded');
      assert.strictEqual(s.audio.hits, 1, 'one impact sound');
      assert.strictEqual(p._explosions.length, 1, 'one explosion');
    }
  },

  // --- 1.3 exclusions ----------------------------------------------------------
  {
    name: 'enemies two lanes away get no splash',
    fn: function () {
      const s = setup();
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 40 });
      const direct = enemy(2, 100);
      const twoUp = enemy(0, 100);   // lane diff 2
      const twoDown = enemy(4, 100); // lane diff 2
      s.Proj._impact.call(p, direct, [direct, twoUp, twoDown]);
      assert.strictEqual(twoUp.hits.length, 0, 'lane -2 excluded');
      assert.strictEqual(twoDown.hits.length, 0, 'lane +2 excluded');
    }
  },
  {
    name: 'horizontal distance at or beyond the radius is excluded (strict <)',
    fn: function () {
      const s = setup();
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 40 });
      const direct = enemy(2, 100);
      const atRadius = enemy(2, 140);   // dist exactly 40, not < 40
      const beyond = enemy(1, 145);     // dist 45 >= 40
      const inside = enemy(3, 139);     // dist 39 < 40 -> included (control)
      s.Proj._impact.call(p, direct, [direct, atRadius, beyond, inside]);
      assert.strictEqual(atRadius.hits.length, 0, 'exactly-at-radius excluded');
      assert.strictEqual(beyond.hits.length, 0, 'beyond-radius excluded');
      assert.strictEqual(inside.hits.length, 1, 'just-inside control included');
    }
  },
  {
    name: 'dead enemies in the blast area receive no splash',
    fn: function () {
      const s = setup();
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 40 });
      const direct = enemy(2, 100);
      const dead = enemy(1, 110, { alive: false });
      s.Proj._impact.call(p, direct, [direct, dead]);
      assert.strictEqual(dead.hits.length, 0, 'dead candidate skipped');
    }
  },
  {
    name: 'the direct target is excluded as a secondary candidate',
    fn: function () {
      const s = setup();
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 40, damage: 100 });
      const direct = enemy(2, 100);
      s.Proj._impact.call(p, direct, [direct]);
      assert.deepStrictEqual(direct.hits, [{ dmg: 100, ap: 0 }], 'only full direct damage, no self-splash');
    }
  },
  {
    name: 'lane adjacency does not wrap between opposite edges (lane 0 and final lane)',
    fn: function () {
      const s = setup();
      // Impact lane 0: only lanes 0 and 1 eligible; final lane (4) must not wrap in.
      const p0 = proj(s.Proj, { lane: 0, x: 100, splash: 40 });
      const d0 = enemy(0, 100);
      const l1 = enemy(1, 110);  // adjacent
      const l4 = enemy(4, 110);  // opposite edge, must NOT be adjacent to lane 0
      s.Proj._impact.call(p0, d0, [d0, l1, l4]);
      assert.strictEqual(l1.hits.length, 1, 'lane 1 eligible from lane 0');
      assert.strictEqual(l4.hits.length, 0, 'final lane never wraps to lane 0');

      // Impact final lane 4: only lanes 3 and 4 eligible; lane 0 must not wrap in.
      const s2 = setup();
      const p4 = proj(s2.Proj, { lane: 4, x: 100, splash: 40 });
      const d4 = enemy(4, 100);
      const l3 = enemy(3, 110);  // adjacent
      const l0 = enemy(0, 110);  // opposite edge, must NOT be adjacent to lane 4
      s2.Proj._impact.call(p4, d4, [d4, l3, l0]);
      assert.strictEqual(l3.hits.length, 1, 'lane 3 eligible from lane 4');
      assert.strictEqual(l0.hits.length, 0, 'lane 0 never wraps to final lane');
    }
  },
  {
    name: 'splash === 0 damages no secondary and spawns no explosion',
    fn: function () {
      const s = setup();
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 0, damage: 100 });
      const direct = enemy(2, 100);
      const same = enemy(2, 110);
      const above = enemy(1, 110);
      s.Proj._impact.call(p, direct, [direct, same, above]);
      assert.deepStrictEqual(direct.hits, [{ dmg: 100, ap: 0 }], 'direct still damaged');
      assert.strictEqual(same.hits.length, 0, 'no same-lane splash when splash 0');
      assert.strictEqual(above.hits.length, 0, 'no adjacent splash when splash 0');
      assert.strictEqual(p._explosions.length, 0, 'no explosion for non-splash impact');
    }
  },

  // --- 1.4 impact regressions --------------------------------------------------
  {
    name: 'candidate set is stable when a splash hit removes a later enemy from the live array',
    fn: function () {
      const s = setup();
      const enemies = [];
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 40 });
      const direct = enemy(2, 100);
      // sB is spliced out of the LIVE array when sA is damaged. A snapshot must
      // still consider sB (it is alive); a live-array walk would skip it.
      const sB = enemy(2, 108);
      const sA = enemy(2, 105, { onDamage: function () { const i = enemies.indexOf(sB); if (i !== -1) enemies.splice(i, 1); } });
      enemies.push(direct, sA, sB);
      s.Proj._impact.call(p, direct, enemies);
      assert.strictEqual(sA.hits.length, 1, 'sA splashed once');
      assert.strictEqual(sB.hits.length, 1, 'sB still splashed despite live-array removal (snapshot stable)');
    }
  },
  {
    name: 'pierce decrements once for the direct collision; secondaries consume none',
    fn: function () {
      const s = setup();
      // pierce 2: survives one impact, still active. Snapshot has 3 secondaries.
      const p = proj(s.Proj, { lane: 2, x: 100, splash: 40, pierce: 2 });
      const direct = enemy(2, 100);
      s.Proj._impact.call(p, direct, [direct, enemy(2, 110), enemy(1, 110), enemy(3, 110)]);
      assert.strictEqual(p.pierce, 1, 'exactly one pierce consumed regardless of splash count');
      assert.strictEqual(p._alive, true, 'still alive with pierce remaining');
      assert.strictEqual(p.active, true, 'still active with pierce remaining');

      // pierce 1: deactivates after the single direct collision.
      const s2 = setup();
      const p1 = proj(s2.Proj, { lane: 2, x: 100, splash: 40, pierce: 1 });
      const d1 = enemy(2, 100);
      s2.Proj._impact.call(p1, d1, [d1, enemy(2, 110)]);
      assert.strictEqual(p1.pierce, 0, 'pierce spent');
      assert.strictEqual(p1._alive, false, 'deactivated (pooled) after last pierce');
      assert.strictEqual(p1.active, false, 'inactive after deactivate');
    }
  },
  {
    name: 'one impact sound and one explosion at the direct-impact (projectile) location',
    fn: function () {
      const s = setup();
      const p = proj(s.Proj, { lane: 2, x: 77, y: 88, splash: 40 });
      const direct = enemy(2, 100);
      s.Proj._impact.call(p, direct, [direct, enemy(2, 110), enemy(1, 110), enemy(3, 110)]);
      assert.strictEqual(s.audio.hits, 1, 'exactly one impact sound for the whole impact');
      assert.strictEqual(p._explosions.length, 1, 'exactly one explosion');
      assert.deepStrictEqual(
        { x: p._explosions[0].x, y: p._explosions[0].y }, { x: 77, y: 88 },
        'explosion at the projectile impact point, not per secondary'
      );
    }
  }
];
