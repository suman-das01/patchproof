import test from 'node:test';
import assert from 'node:assert/strict';
import {coverage, changes, markdown, review} from '../patchproof.mjs';

test('compare exact percentages before rounding the display', t => {
  const diff = '--- /dev/null\n+++ b/a.js\n@@ -0,0 +1,3 @@\n+a()\n+b()\n+c()';
  const data = 'SF:a.js\nDA:1,1\nDA:2,1\nDA:3,0\nend_of_record';
  assert.equal(review(diff, data, 66.7).status, 'FAIL');
  assert.equal(review(diff, data, 66.6).status, 'PASS');
});
