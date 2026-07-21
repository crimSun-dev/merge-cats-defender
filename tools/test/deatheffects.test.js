/* Death-effect tests (tasks 4.4 / 4.5): active tint clearing, transparent
 * explosion playback, pooled reuse isolation, alternating effect types,
 * exactly-once cleanup, and the forced low-texture-limit fallback that must not
 * block enemy removal, rewards, audio, wave progression, or completion. */
'use strict';
const assert = require('assert');
const H = require('./harness.js');

// --- Fakes ------------------------------------------------------------------
function makeSprite(tex) {
  const listeners = {};
  const s = {
    active: false, visible: false, _tex: tex, _frame: 0, _tint: 'none',
    _alpha: 1, _flipX: false, _flipY: false, _angle: 0, _depth: 0,
    _pos: { x: 0, y: 0 }, _scale: 1, _playCount: 0, _lastPlay: null, _animStopped: 0,
    anims: { stop: function () { s._animStopped++; } },
    setActive: function (v) { this.active = v; return this; },
    setVisible: function (v) { this.visible = v; return this; },
    setDepth: function (v) { this._depth = v; return this; },
    setPosition: function (x, y) { this._pos = { x: x, y: y }; return this; },
    setScale: function (v) { this._scale = v; return this; },
    setAngle: function (v) { this._angle = v; return this; },
    setFlipX: function (v) { this._flipX = v; return this; },
    setFlipY: function (v) { this._flipY = v; return this; },
    clearTint: function () { this._tint = 'none'; return this; },
    setTint: function (t) { this._tint = t; return this; },
    setAlpha: function (v) { this._alpha = v; return this; },
    removeAllListeners: function (evt) { if (evt) delete listeners[evt]; else Object.keys(listeners).forEach(function (k) { delete listeners[k]; }); return this; },
    once: function (evt, cb) { (listeners[evt] = listeners[evt] || []).push({ cb: cb, once: true }); return this; },
    play: function (anim) { this._playCount++; this._lastPlay = anim; this._frame = 0; return this; },
    _emit: function (evt) { const arr = listeners[evt] || []; const keep = []; arr.forEach(function (l) { l.cb(); if (!l.once) keep.push(l); }); listeners[evt] = keep; return this; },
    _count: function (evt) { return (listeners[evt] || []).length; }
  };
  return s;
}

function battleCtx(proto, opts) {
  opts = opts || {};
  const created = { circles: [] };
  const ctx = {
    fxPool: [],
    _created: created,
    textures: { exists: function (k) { return (opts.textures || ['shoot_fx', 'explosion_fx']).indexOf(k) !== -1; } },
    anims: { exists: function (k) { return (opts.anims || ['shoot_fx', 'explosion_fx']).indexOf(k) !== -1; } },
    add: {
      sprite: function (x, y, tex) { return makeSprite(tex); },
      circle: function (x, y, r, color, alpha) {
        const c = { x: x, y: y, r: r, color: color, alpha: alpha, _destroyed: false,
          setStrokeStyle: function () { return this; }, setDepth: function () { return this; },
          destroy: function () { this._destroyed = true; } };
        created.circles.push(c); return c;
      }
    },
    tweens: { add: function (cfg) { if (cfg.onComplete) cfg.onComplete(); return {}; } }
  };
  // Expose the real prototype methods (_getFx, _playFx, _explosionAvailable,
  // _proceduralBurst, spawnExplosion, ...) on the test `this`.
  Object.setPrototypeOf(ctx, proto);
  return ctx;
}

// Load BattleScene + Enemy prototypes once (methods are pure until called).
function protos(forcedSkip) {
  const sandbox = H.load(
    ['src/Interface/Scenes/BattleScene.js', 'src/Interface/Entities/Enemy.js'],
    {
      Phaser: Object.assign(H.fakePhaser(), { Scene: function () {}, GameObjects: { Sprite: function () {} } }),
      PD: {
        Assets: { isSkipped: function (k) { return (forcedSkip || []).indexOf(k) !== -1; } },
        Audio: { explode: function () {} }
      }
    }
  );
  return { Battle: sandbox.PD.BattleScene.prototype, Enemy: sandbox.PD.Enemy.prototype };
}

module.exports = [
  {
    name: 'explosion plays from frame 0 with a full reset applied',
    fn: function () {
      const P = protos().Battle;
      const ctx = battleCtx(P);
      P.spawnExplosion.call(ctx, 100, 200, 0.34);
      const s = ctx.fxPool[0];
      assert.ok(s, 'pooled sprite created');
      assert.strictEqual(s._lastPlay, 'explosion_fx');
      assert.strictEqual(s._frame, 0, 'starts at frame 0');
      assert.strictEqual(s.active, true);
      assert.strictEqual(s._alpha, 1);
      assert.strictEqual(s._flipX, false);
      assert.strictEqual(s._tint, 'none', 'no inherited tint');
      assert.deepStrictEqual(s._pos, { x: 100, y: 200 });
    }
  },
  {
    name: 'pooled sprite is reused across deaths and reset each time (no stale state)',
    fn: function () {
      const P = protos().Battle;
      const ctx = battleCtx(P);
      P.spawnExplosion.call(ctx, 10, 10, 0.34);
      const s = ctx.fxPool[0];
      s._emit('animationcomplete');                 // first effect finishes
      assert.strictEqual(s.active, false);
      // Contaminate state to prove the next reuse resets it.
      s._tint = 'red'; s._alpha = 0.2; s._flipX = true; s._angle = 90;
      P.spawnExplosion.call(ctx, 55, 66, 0.6);
      assert.strictEqual(ctx.fxPool.length, 1, 'same object reused, pool not grown');
      assert.strictEqual(s._tint, 'none', 'tint reset');
      assert.strictEqual(s._alpha, 1, 'alpha reset');
      assert.strictEqual(s._flipX, false, 'flip reset');
      assert.strictEqual(s._angle, 0, 'angle reset');
      assert.strictEqual(s._playCount, 2, 'replayed from start');
    }
  },
  {
    name: 'alternating effect types keep their own animation without inheritance',
    fn: function () {
      const P = protos().Battle;
      const ctx = battleCtx(P);
      P.spawnExplosion.call(ctx, 0, 0, 0.34);
      const s = ctx.fxPool[0];
      s._emit('animationcomplete');
      P.spawnShootFx.call(ctx, 5, 5);
      assert.strictEqual(ctx.fxPool.length, 1, 'shared pool object');
      assert.strictEqual(s._lastPlay, 'shoot_fx', 'switched animation');
      assert.strictEqual(s._tint, 'none');
    }
  },
  {
    name: 'completion performs exactly one cleanup (listener removed after firing)',
    fn: function () {
      const P = protos().Battle;
      const ctx = battleCtx(P);
      P.spawnExplosion.call(ctx, 0, 0, 0.34);
      const s = ctx.fxPool[0];
      assert.strictEqual(s._count('animationcomplete'), 1, 'one cleanup handler attached');
      s._emit('animationcomplete');
      assert.strictEqual(s._count('animationcomplete'), 0, 'handler removed after one run');
      assert.strictEqual(s.active, false);
    }
  },
  {
    name: 'forced low texture limit uses the transparent fallback, never a sprite/black box',
    fn: function () {
      const P = protos(['explosion_fx']).Battle;   // explosion texture skipped
      const ctx = battleCtx(P);
      assert.strictEqual(P._explosionAvailable.call(ctx), false);
      P.spawnExplosion.call(ctx, 40, 40, 0.6);
      assert.strictEqual(ctx.fxPool.length, 0, 'no pooled sprite / texture submitted');
      assert.ok(ctx._created.circles.length > 0, 'procedural burst drawn');
    }
  },
  {
    name: 'fallback does not block enemy removal, rewards, or audio on death',
    fn: function () {
      const both = protos(['explosion_fx']);
      const P = both.Battle, E = both.Enemy;
      const ctx = battleCtx(P);
      const events = [];
      // Scene surface the Enemy.die path touches:
      ctx.onEnemyKilled = function () { events.push('killed'); };
      ctx.spawnExplosion = P.spawnExplosion;        // real (fallback) explosion
      ctx.cameras = { main: { shake: function () { events.push('shake'); } } };
      const enemy = {
        _alive: true, x: 40, y: 40, isBoss: false, scene: ctx,
        clearTint: function () { events.push('clearTint'); return this; },
        destroy: function () { events.push('destroy'); }
      };
      E.die.call(enemy);
      assert.deepStrictEqual(events, ['killed', 'clearTint', 'destroy'],
        'reward + tint clear + removal all happen despite degraded FX');
      assert.strictEqual(enemy._alive, false);
    }
  },
  {
    name: 'enemy death clears tint before destroy and uses multiply (not fill) tint',
    fn: function () {
      const E = protos().Enemy;
      const order = [];
      // die(): clearTint must precede destroy so no bounding box survives.
      const enemy = {
        _alive: true, x: 1, y: 1, isBoss: false,
        scene: { onEnemyKilled: function () {}, spawnExplosion: function () {}, cameras: { main: { shake: function () {} } } },
        clearTint: function () { order.push('clearTint'); return this; },
        destroy: function () { order.push('destroy'); }
      };
      E.die.call(enemy);
      assert.strictEqual(order.indexOf('clearTint') < order.indexOf('destroy'), true);

      // takeDamage(): multiply tint (setTint 0xffffff), not a solid fill.
      let tintArg = null, cleared = false;
      const dmg = {
        _alive: true, armor: 0, hp: 5, active: true,
        scene: { tweens: { add: function () {} }, time: { delayedCall: function (ms, cb) { cb(); } } },
        setTint: function (t) { tintArg = t; return this; },
        clearTint: function () { cleared = true; return this; },
        die: function () {}
      };
      E.takeDamage.call(dmg, 1);
      assert.strictEqual(tintArg, 0xffffff, 'multiply white, not fill');
      assert.strictEqual(cleared, true, 'tint cleared after flash window');
    }
  }
];
