/* Viewport tests (task 4.3): Fit, Fill, repeated resize, safe-area placement,
 * aligned anchoring, and orientation-guard threshold + subscription teardown. */
'use strict';
const assert = require('assert');
const H = require('./harness.js');

// Build a fresh Display + Save sandbox with a controllable fake game/viewport.
function setup(opts) {
  opts = opts || {};
  const storage = H.fakeStorage(opts.save ? { 'pawdefense.save.v1': JSON.stringify(opts.save) } : {});
  const doc = H.fakeDocument(opts.insets);
  const scaleHandlers = {};
  const state = {
    canvasRect: opts.canvasRect || { width: 1280, height: 720 },
    parent: opts.parent || { w: 1280, h: 720 }
  };
  const game = {
    scale: {
      scaleMode: 3,
      refresh: function () {}, resize: function () {},
      on: function (evt, cb) { (scaleHandlers[evt] = scaleHandlers[evt] || []).push(cb); }
    },
    canvas: {
      getBoundingClientRect: function () { return state.canvasRect; },
      parentNode: { get clientWidth() { return state.parent.w; }, get clientHeight() { return state.parent.h; } }
    }
  };
  const sandbox = H.load(['src/Core/Save.js', 'src/Core/Display.js'], {
    localStorage: storage,
    document: doc,
    getComputedStyle: doc.getComputedStyle,
    PD: { STARTER_UNLOCKS: ['c'], DEFAULT_ROSTER: ['c'], GAME: { WIDTH: 1280, HEIGHT: 720 } },
    Phaser: H.fakePhaser()
  });
  sandbox.PD.Display.attach(game);
  return { PD: sandbox.PD, game: game, state: state, fire: function (evt) { (scaleHandlers[evt] || []).forEach(function (h) { h(); }); } };
}

function approx(a, b, eps) { return Math.abs(a - b) <= (eps || 0.5); }

module.exports = [
  {
    name: 'Fit mode keeps the whole 1280x720 view visible on a non-16:9 viewport',
    fn: function () {
      // Fit into 1000x800 -> scale 0.78125 -> canvas 1000x562.5, whole view shown.
      const s = setup({ save: fill(false), canvasRect: { width: 1000, height: 562.5 }, parent: { w: 1000, h: 800 } });
      const v = s.PD.Display.visibleRect();
      assert.ok(approx(v.x, 0) && approx(v.y, 0), 'no offset');
      assert.ok(approx(v.w, 1280) && approx(v.h, 720), 'full logical view visible');
    }
  },
  {
    name: 'Fill mode covers the viewport, cropping only edges',
    fn: function () {
      // ENVELOP into 1000x800 -> scale 1.1111 -> canvas 1422.2x800.
      const s = setup({ save: fill(true), canvasRect: { width: 1422.22, height: 800 }, parent: { w: 1000, h: 800 } });
      const v = s.PD.Display.visibleRect();
      assert.ok(approx(v.w, 900, 1), 'horizontal crop -> ~900 logical px visible');
      assert.ok(approx(v.h, 720, 1), 'full height visible');
      assert.ok(approx(v.x, 190, 1), 'crop centered (190 each side)');
    }
  },
  {
    name: 'Safe-area insets shrink the safe rect (Fill)',
    fn: function () {
      const s = setup({
        save: fill(true), canvasRect: { width: 1422.22, height: 800 }, parent: { w: 1000, h: 800 },
        insets: { left: 0, right: 0, top: 20, bottom: 10 }
      });
      const safe = s.PD.Display.safeRect();
      // insets converted by displayScale.y (~1.1111): top 18, bottom 9.
      assert.ok(approx(safe.y, 18, 1), 'top inset applied');
      assert.ok(approx(safe.h, 720 - 18 - 9, 1.5), 'height reduced by both insets');
    }
  },
  {
    name: 'Portrait viewport trips the orientation guard threshold',
    fn: function () {
      const s = setup({ save: fill(true), canvasRect: { width: 400, height: 900 }, parent: { w: 400, h: 900 } });
      assert.strictEqual(s.PD.Display.isPortrait(), true);
      const land = setup({ save: fill(true), canvasRect: { width: 1000, height: 800 }, parent: { w: 1000, h: 800 } });
      assert.strictEqual(land.PD.Display.isPortrait(), false);
    }
  },
  {
    name: 'Repeated resize events collapse into one debounced layout update',
    fn: async function () {
      const s = setup({ save: fill(false) });
      let calls = 0;
      s.PD.Display.onLayout(function () { calls++; });
      for (let i = 0; i < 6; i++) s.fire('resize');
      await new Promise(function (r) { setTimeout(r, s.PD.Display.DEBOUNCE_MS + 60); });
      assert.strictEqual(calls, 1, 'six rapid resizes -> exactly one layout update');
    }
  },
  {
    name: 'bindLayout removes its subscription on scene shutdown (no leak/duplicate)',
    fn: function () {
      const s = setup({ save: fill(false) });
      const shutdownCbs = [];
      const scene = { events: { once: function (name, cb) { if (name === 'shutdown') shutdownCbs.push(cb); } } };
      let calls = 0;
      s.PD.Display.bindLayout(scene, function () { calls++; });
      assert.strictEqual(calls, 1, 'runs once immediately');
      s.PD.Display.refresh();
      assert.strictEqual(calls, 2, 'runs on layout change');
      shutdownCbs.forEach(function (cb) { cb(); });   // simulate scene shutdown
      s.PD.Display.refresh();
      assert.strictEqual(calls, 2, 'no calls after shutdown');
    }
  }
];

// Helper: a minimal valid save with the given display mode.
function fill(on) {
  return { coins: 1, gems: 0, unlocks: ['c'], roster: ['c'], cleared: [],
    settings: { music: true, sound: true, vibrate: true, display: on ? 'fill' : 'fit' } };
}
