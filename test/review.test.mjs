import test from 'node:test';
import assert from 'node:assert/strict';
import {changes,coverage,review,markdown,save} from '../patchproof.mjs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

const patch='--- a/x.js\n+++ b/x.js\n@@ -1 +1,2 @@\n-old\n+first\n+second\n';
const report='SF:x.js\nDA:1,3\nDA:2,0\nend_of_record\n';

test('the minimum threshold is inclusive',()=>{
  assert.equal(review(patch,report,50).status,'PASS');
  assert.equal(review(patch,report,50.1).status,'FAIL');
});
test('missing evidence blocks even a zero threshold',()=>{
  const result=review(patch,report.replace('x.js','y.js'),0);
  assert.equal(result.unknown,2);
  assert.equal(result.status,'FAIL');
});
test('a missing line and an uncovered line have different evidence',()=>{
  assert.deepEqual(review(patch,report.replace('DA:1,3','')).rows.map(r=>r.state),['unknown','miss']);
});
test('deletions, context and multiple hunks use new line numbers',()=>{
  const data='--- a/x.js\n+++ b/x.js\n@@ -4,2 +4,2 @@\n context\n-old\n+next\n@@ -10 +10 @@\n-last\n+end';
  assert.deepEqual([...changes(data).get('x.js').keys()],[5,10]);
});
test('paths with spaces and CRLF survive parsing',()=>{
  const data=patch.replaceAll('x.js','a b.ts').replaceAll('\n','\r\n');
  assert.equal(changes(data).get('a b.ts').size,2);
});
test('a source line resembling a file header stays source',()=>{
  assert.equal(changes(patch.replace('+first','+++ x')).get('x.js').get(1),'++ x');
});
test('repeat coverage records are combined',()=>{
  assert.equal(coverage(report+report).get('x.js').get(1),6);
});
test('absolute source paths match project-relative paths',()=>{
  assert.equal(review(patch,report.replace('x.js',resolve('x.js'))).unknown,0);
});
test('documents, comments and standalone braces are skipped',()=>{
  assert.equal(review(patch.replaceAll('x.js','x.md'),report).status,'SKIP');
  assert.equal(review(patch.replace('first','// note').replace('second','}'),report).status,'SKIP');
});
test('invalid inputs fail clearly',()=>{
  assert.throws(()=>changes(patch.replace('+second\n','')),/Truncated/);
  assert.throws(()=>coverage('DA:1,0'),/Invalid/);
  assert.throws(()=>coverage('SF:x.js'),/incomplete/);
  assert.throws(()=>review(patch,report,101),/Threshold/);
});
test('summaries omit code and prompts contain only flagged lines',t=>{
  const dir=mkdtempSync(join(tmpdir(),'pp-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const result=review(patch,report);
  assert.doesNotMatch(markdown(result),/second/);
  save(result,dir);
  const prompt=readFileSync(join(dir,'review-prompt.txt'),'utf8');
  assert.match(prompt,/second/);
  assert.doesNotMatch(prompt,/"code": "first"/);
  assert.deepEqual(JSON.parse(readFileSync(join(dir,'review.json'),'utf8')),result);
});
test('CLI distinguishes successful review, failed gate and invalid input',t=>{
  const dir=mkdtempSync(join(tmpdir(),'pp-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  writeFileSync(join(dir,'changes.diff'),patch);
  writeFileSync(join(dir,'data.lcov'),report);
  for(const [threshold,expected] of [['50',0],['90',1],['bad',2]]){
    const child=spawnSync(process.execPath,[resolve('patchproof.mjs'),'changes.diff','data.lcov','out',threshold],{cwd:dir});
    assert.equal(child.status,expected);
  }
});
test('a Git patch spanning two files keeps independent coverage',()=>{
  const data='diff --git a/x.js b/x.js\n'+patch+'diff --git a/y.js b/y.js\n'+patch.replaceAll('x.js','y.js');
  const result=review(data,report);
  assert.equal(result.total,4);
  assert.equal(result.unknown,2);
});
