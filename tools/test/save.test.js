/* Save migration tests (task 4.2): missing / valid / invalid display settings. */
'use strict';
const assert = require('assert');
const H = require('./harness.js');

function loadSave(rawSave) {
  const storage = H.fakeStorage(rawSave ? { 'pawdefense.save.v1': JSON.stringify(rawSave) } : {});
  const sandbox = H.load(['src/Core/Save.js'], {
    localStorage: storage,
    // Save._default() references these Data-layer globals.
    PD: { STARTER_UNLOCKS: ['char1'], DEFAULT_ROSTER: ['char1', 'char2'] }
  });
  return { PD: sandbox.PD, storage: storage };
}

module.exports = [
  {
    name: 'fresh default enables Fit display mode',
    fn: function () {
      const { PD } = loadSave(null);
      const d = PD.Save.load();
      assert.strictEqual(d.settings.display, 'fit');
      assert.strictEqual(PD.Save.displayMode(), 'fit');
    }
  },
  {
    name: 'pre-change save (no display field) normalizes to fit and preserves progress',
    fn: function () {
      const { PD } = loadSave({
        coins: 999, gems: 7, unlocks: ['char1', 'char3'], roster: ['char3'],
        cleared: [0, 1], settings: { music: false, sound: true, vibrate: false }
      });
      const d = PD.Save.load();
      assert.strictEqual(d.settings.display, 'fit', 'display defaults to fit');
      assert.strictEqual(d.coins, 999, 'coins preserved');
      // Compare by content: d.cleared is created inside the vm sandbox realm,
      // so its Array prototype differs from this realm's (deepStrictEqual would
      // flag the prototype mismatch even for identical contents).
      assert.strictEqual(JSON.stringify(d.cleared), '[0,1]', 'cleared preserved');
      assert.strictEqual(d.settings.music, false, 'unrelated setting preserved');
    }
  },
  {
    name: 'valid stored display mode (fill) is applied on load',
    fn: function () {
      const { PD } = loadSave({
        coins: 10, gems: 0, unlocks: ['char1'], roster: ['char1'], cleared: [],
        settings: { music: true, sound: true, vibrate: true, display: 'fill' }
      });
      assert.strictEqual(PD.Save.displayMode(), 'fill');
    }
  },
  {
    name: 'invalid stored display value falls back to fit',
    fn: function () {
      const { PD } = loadSave({
        coins: 10, gems: 0, unlocks: ['char1'], roster: ['char1'], cleared: [],
        settings: { music: true, sound: true, vibrate: true, display: 'wobble' }
      });
      assert.strictEqual(PD.Save.load().settings.display, 'fit');
    }
  },
  {
    name: 'setDisplayMode persists valid modes and rejects unknown ones',
    fn: function () {
      const { PD, storage } = loadSave(null);
      assert.strictEqual(PD.Save.setDisplayMode('fill'), 'fill');
      assert.strictEqual(JSON.parse(storage._store['pawdefense.save.v1']).settings.display, 'fill');
      assert.strictEqual(PD.Save.setDisplayMode('nope'), 'fit', 'unknown -> fit');
      assert.strictEqual(PD.Save.displayMode(), 'fit');
    }
  }
];
