import test from 'node:test';
import assert from 'node:assert/strict';
import {coverage, changes, markdown, review} from '../patchproof.mjs';

test('read optional LCOV checksums and Windows separators', t => {
  const files = coverage('SF:src\\app.js\nDA:5,3,abc\nend_of_record');
  assert.equal(files.get('src/app.js').get(5), 3);
});
