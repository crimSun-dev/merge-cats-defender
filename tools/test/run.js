/* =========================================================================
 * Zero-dependency test runner. Aggregates every *.test.js in this directory,
 * runs each case (sync or async), prints a summary, and exits non-zero on any
 * failure. Node built-ins only.
 *
 * Usage:  node tools/test/run.js
 * ========================================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const files = fs.readdirSync(DIR).filter(function (f) { return /\.test\.js$/.test(f); }).sort();

async function main() {
  let pass = 0, fail = 0;
  for (const file of files) {
    const cases = require(path.join(DIR, file));
    console.log('\n' + file);
    for (const c of cases) {
      try {
        await c.fn();
        pass++;
        console.log('  ✓ ' + c.name);
      } catch (e) {
        fail++;
        console.log('  ✗ ' + c.name);
        console.log('      ' + (e && e.message ? e.message : e));
      }
    }
  }
  console.log('\n' + pass + ' passed, ' + fail + ' failed, ' + (pass + fail) + ' total.');
  process.exit(fail ? 1 : 0);
}

main();
