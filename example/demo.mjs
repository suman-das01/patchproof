import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {review,save} from '../patchproof.mjs';

const patch = readFileSync('example/change.diff','utf8');
for (const phase of ['before','after']) {
  const tests=['example/basic.mjs'];
  if (phase==='after') tests.push('example/regression.mjs');
  const lcov=execFileSync(process.execPath,['--experimental-test-coverage','--test','--test-reporter=lcov',...tests],{encoding:'utf8'});
  const report=review(patch,lcov);
  console.log(phase,save(report,'reports/'+phase));
  writeFileSync('reports/'+phase+'/coverage.lcov',lcov);
  assert.equal(report.status,phase==='before'?'FAIL':'PASS');
}
