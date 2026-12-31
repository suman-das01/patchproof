import test from 'node:test';
import assert from 'node:assert/strict';
import {coverage, changes, markdown, review} from '../patchproof.mjs';

test('distinguish script extensions from unrelated additions', t => {
  for (const ext of ['tsx', 'mjs', 'cts', 'jsx', 'css', 'json']) {
    const patch = '--- /dev/null\n+++ b/file.' + ext + '\n@@ -0,0 +1 @@\n+run()';
    assert.equal(changes(patch).size, ['css', 'json'].includes(ext) ? 0 : 1);
  }
});
