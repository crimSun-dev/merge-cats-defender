/* =========================================================================
 * Zero-dependency test harness. Loads the REAL game source files into a Node
 * vm sandbox with minimal Phaser/DOM stubs, so tests exercise shipped code
 * rather than reimplementations. Node built-ins only (vm, fs).
 * ========================================================================= */
'use strict';
const vm = require('vm');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

// Load a list of src-relative files into one sandbox sharing a global `PD`.
function load(files, globals) {
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.global = sandbox;
  sandbox.console = console;
  sandbox.setTimeout = setTimeout;
  sandbox.clearTimeout = clearTimeout;
  sandbox.Math = Math;
  sandbox.Date = Date;
  Object.assign(sandbox, globals || {});
  vm.createContext(sandbox);
  for (const f of files) {
    const abs = path.join(ROOT, f);
    vm.runInContext(fs.readFileSync(abs, 'utf8'), sandbox, { filename: f });
  }
  return sandbox;
}

// In-memory localStorage stub.
function fakeStorage(initial) {
  const store = Object.assign({}, initial);
  return {
    getItem: function (k) { return k in store ? store[k] : null; },
    setItem: function (k, v) { store[k] = String(v); },
    removeItem: function (k) { delete store[k]; },
    _store: store
  };
}

// Minimal Phaser stub exposing only what the loaded modules touch.
function fakePhaser() {
  function Rectangle(x, y, w, h) { this.x = x; this.y = y; this.width = w; this.height = h; }
  Rectangle.Contains = function (r, x, y) { return x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height; };
  return {
    AUTO: 0,
    Scale: {
      FIT: 3, ENVELOP: 4, RESIZE: 5, NONE: 0,
      CENTER_BOTH: 1,
      Events: { RESIZE: 'resize', ORIENTATION_CHANGE: 'orientationchange' }
    },
    Geom: { Rectangle: Rectangle },
    Math: {
      Clamp: function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); },
      Between: function (a, b) { return a; },
      Distance: { Between: function (x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); } }
    },
    GameObjects: { Sprite: function () {} }
  };
}

// Fake document exposing controllable safe-area inset padding.
function fakeDocument(insets) {
  const pad = insets || { left: 0, right: 0, top: 0, bottom: 0 };
  const el = { style: {}, };
  return {
    _insets: pad,
    createElement: function () { return { style: {} }; },
    body: { appendChild: function () {} },
    getComputedStyle: function () {
      return {
        paddingLeft: pad.left + 'px', paddingRight: pad.right + 'px',
        paddingTop: pad.top + 'px', paddingBottom: pad.bottom + 'px'
      };
    }
  };
}

module.exports = { load, fakeStorage, fakePhaser, fakeDocument, ROOT };
