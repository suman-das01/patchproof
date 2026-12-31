import test from 'node:test';
import assert from 'node:assert/strict';
import {coverage, changes, markdown, review} from '../patchproof.mjs';

test('ignore the missing newline marker when counting additions', t => {
  const diff = ['--- a/x.js', '+++ b/x.js', '@@ -1 +1 @@', '-before()',
    '\\ No newline at end of file', '+after()', '\\ No newline at end of file'];
  assert.equal(changes(diff.join('\n')).get('x.js').get(1), 'after()');
});
