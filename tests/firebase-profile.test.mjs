import test from 'node:test';
import assert from 'node:assert/strict';
import { displayNameValue, editableFirebaseProfile, saveVerifiedDisplayName } from '../src/lib/firebase-profile.ts';

const fixture = () => {
  const calls = [];
  const sdk = { uid:'uid-1', email:'one@example.test', emailVerified:true, getIdToken: async force => { calls.push(['refresh',force]); return 'test-token'; } };
  let identity = { id:'uid-1', email:'one@example.test', verified:true, provider:'firebase', signInProvider:'password', displayName:'Before' };
  const auth = { currentUser:sdk, authStateReady:async()=>{} };
  const read = async () => identity;
  const write = async (user, update) => { calls.push(['update',user.uid, update]); identity = { ...identity, ...update }; };
  return { auth,sdk,read,write,calls,setIdentity: value => {identity=value;} };
};

test('valid display name is trimmed and updated only on verified matching Firebase SDK identity, then refreshed and independently confirmed',async()=>{
  const f=fixture();
  assert.equal((await editableFirebaseProfile(f.auth,f.read)).id,'uid-1');
  const result=await saveVerifiedDisplayName(f.auth,f.read,'uid-1','  New name  ',f.write);
  assert.equal(result.displayName,'New name');
  assert.deepEqual(f.calls,[['update','uid-1',{displayName:'New name'}],['refresh',true]]);
});
test('wrong account, unauthenticated, unverified, wrong provider, and changed SDK session never write a display name',async()=>{
  for (const modify of [
    f=>{f.auth.currentUser=null;}, f=>{f.sdk.emailVerified=false;}, f=>{f.sdk.uid='different';},
    f=>{f.setIdentity(null);}, f=>{f.setIdentity({id:'uid-1',email:'wrong@example.test',verified:true,provider:'firebase'});},
    f=>{f.setIdentity({id:'uid-1',email:'one@example.test',verified:true,provider:'discord'});}
  ]) {
    const f=fixture(); modify(f);
    assert.equal(await editableFirebaseProfile(f.auth,f.read),null);
    await assert.rejects(()=>saveVerifiedDisplayName(f.auth,f.read,'uid-1','No change',f.write),/could not be verified/);
    assert.deepEqual(f.calls,[]);
  }
  const f=fixture();
  await assert.rejects(()=>saveVerifiedDisplayName(f.auth,f.read,'wrong-uid','No change',f.write),/account changed/);
  assert.deepEqual(f.calls,[]);
});
test('reject whitespace, excessive length and invisible control characters',()=>{
  for (const bad of [' ','x'.repeat(81),'unsafe\nname','a\u202Eb']) assert.throws(()=>displayNameValue(bad),/1 and 80/);
  assert.equal(displayNameValue('  Tayven 😀  '),'Tayven 😀');
});
test('do not claim success merely because Firebase write returns without independent confirmation',async()=>{
  const f=fixture();
  await assert.rejects(()=>saveVerifiedDisplayName(f.auth,f.read,'uid-1','New name',async()=>{}),/Could not confirm/);
});
