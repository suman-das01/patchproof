import test from 'node:test';
import assert from 'node:assert/strict';
import {coverage, changes, markdown, review} from '../patchproof.mjs';

test('escape table delimiters and HTML in file names', t => {
  const summary = markdown({status:'FAIL', total:1, percent:0, hit:0,
    unknown:0, threshold:90, rows:[{file:'<a>|b.js', line:2, state:'miss'}]});
  assert.ok(summary.includes('&lt;a&gt;&#124;b.js'));
});
