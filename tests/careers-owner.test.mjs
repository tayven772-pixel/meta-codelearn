import test from 'node:test';
import assert from 'node:assert/strict';
import { currentServerCapability } from '../src/lib/careersOwner.ts';

const server = {metadata:{fromCache:false,hasPendingWrites:false}};
test('owner capability requires a successful non-cached server response',async()=>{
  assert.equal(await currentServerCapability(async()=>server,()=>true),true);
  assert.equal(await currentServerCapability(async()=>({metadata:{fromCache:true,hasPendingWrites:false}}),()=>true),false);
  assert.equal(await currentServerCapability(async()=>({metadata:{fromCache:false,hasPendingWrites:true}}),()=>true),false);
  assert.equal(await currentServerCapability(async()=>{throw new Error('permission-denied')},()=>true),false);
  assert.equal(await currentServerCapability(async()=>{throw new Error('offline')},()=>true),false);
});
test('stale account response never reveals owner controls',async()=>{
  let current=true, resolve;
  const result=currentServerCapability(()=>new Promise(r=>{resolve=r}),()=>current);
  current=false;
  resolve(server);
  assert.equal(await result,false);
  let called=false;
  assert.equal(await currentServerCapability(async()=>{called=true;return server},()=>false),false);
  assert.equal(called,false);
});
