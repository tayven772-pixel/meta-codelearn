import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const ts=require('typescript');
// Existing course data has extensionless imports; use a test-only CommonJS hook.
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,p);
const {courses}=require('../src/data/courses/index.ts');
const data=JSON.parse(fs.readFileSync(new URL('../src/data/workedExampleOutputs.json',import.meta.url),'utf8'));
test('every non-browser lesson has exact-source output with explicit verification provenance',()=>{
  const remaining=new Set(Object.keys(data));
  let total=0, verified=0;
  for(const course of courses.filter(c=>c.capstone.mode==='self-check')) for(const lesson of course.lessons){
    const key=course.languageId+'/'+lesson.id;
    assert.ok(remaining.delete(key),key);
    const record=data[key];
    assert.equal(record.source,lesson.example,key);
    assert.equal(typeof record.output,'string',key);
    assert.equal(typeof record.verified,'boolean',key);
    assert.equal(typeof record.note,'string',key);
    if(!record.verified) assert.match(record.note,/not runtime-verified/i,key);
    ++total; if(record.verified) ++verified;
  }
  assert.deepEqual([...remaining],[]);
  assert.equal(total,135);
  assert.equal(verified,75);
});
test('representative runtime verified outputs correspond to the worked examples',()=>{
  assert.equal(data['python/print-your-first-line'].output,'Hello, Ada!\nReady to code');
  assert.equal(data['python/testing-and-edge-cases'].output,'');
  assert.equal(data['python/list-comprehensions'].output,'[9, 121, 25]\n[9, 121, 25]');
  assert.equal(data['sql/select-first-result'].output,'message\nWelcome\n\ntotal\n12');
  assert.equal(data['c/c-input'].output,'2');
  assert.match(data['c/c-input'].note,/Sample input/);
  assert.equal(data['cpp/cpp-reporting'].output,'6 0.75');
  assert.equal(data['java/records'].output,'Pen\n375');
});
