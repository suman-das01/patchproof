import { spawnSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// Deliberately break the express fee in a disposable copy of the example.
const dir = mkdtempSync(join(tmpdir(),'patchproof-'));
try {
  const original = readFileSync('example/shipping.mjs','utf8');
  const broken = original.replace('return 9900;', 'return 0;');
  assert.notEqual(broken,original);
  writeFileSync(join(dir,'shipping.mjs'),broken);
  for (const name of ['basic.mjs','regression.mjs']) {
    copyFileSync('example/'+name,join(dir,name));
    const result=spawnSync(process.execPath,['--test','--test-reporter=tap',name],{cwd:dir,encoding:'utf8'});
    assert.equal(result.status,name==='basic.mjs'?0:1,result.stdout);
    if (name==='regression.mjs') assert.match(result.stdout,/ERR_ASSERTION/);
  }
  console.log('Mutation check passed. Free express shipping escaped the basic tests and failed the regression assertion.');
} finally {
  rmSync(dir,{recursive:true,force:true});
}
