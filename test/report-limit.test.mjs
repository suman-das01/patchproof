import test from 'node:test';
import assert from 'node:assert/strict';
import {coverage, changes, markdown, review} from '../patchproof.mjs';

test('limit summary size without dropping JSON evidence', t => {
  const diff = '--- /dev/null\n+++ b/a.js\n@@ -0,0 +1,101 @@\n' + '+run()\n'.repeat(101);
  const result = review(diff, 'SF:a.js\nDA:1,1\nend_of_record');
  const summary = markdown(result);
  assert.ok(summary.includes('First 100 lines'));
  assert.ok(!summary.includes('| 101 |'));
  assert.equal(result.rows.length, 101);
});
