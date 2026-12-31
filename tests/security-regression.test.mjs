import test from 'node:test';
import assert from 'node:assert/strict';
import { safeReturnPath } from '../lib/auth-http.js';
import { createSession, readSession, COOKIE_NAME, STATE_COOKIE } from '../lib/discord-auth.js';
import { createFirebaseHandlers } from '../lib/firebase-auth.js';
import { createCoachHandler } from '../api/coach.js';
import proxy from '../api/proxy.js';
import { readFileSync } from 'node:fs';

function response() {
  return { statusCode: 200, headers: {}, setHeader(k,v){this.headers[k]=v;}, getHeader(k){return this.headers[k];}, status(n){this.statusCode=n;return this;}, json(data){this.body=data;return this;} };
}
const origin = 'https://meta.example';
const base = { APP_ORIGIN: origin, META_COACH_OWNER_UIDS: 'owner', OPENAI_API_KEY: 'fixture' };
const request = (overrides={}) => ({ method:'POST', headers:{ origin, 'x-meta-csrf':'1', 'content-type':'application/json' }, body:{message:'hello'}, ...overrides });
test('redirect rejects normalized protocol-relative paths and control characters', () => {
  for (const value of ['/a/..//outside.example','/%2e%2e//outside.example','/\\outside.example','/\t/outside.example','//outside.example']) assert.equal(safeReturnPath(value,origin),'/user-portal',value);
  assert.equal(safeReturnPath('/courses?topic=1#lesson',origin),'/courses?topic=1#lesson');
});
test('proxy is retired without forwarding', () => {
  const res=response(); proxy({method:'POST',query:{path:'anything'}},res);assert.equal(res.statusCode,410);assert.equal(res.headers['Cache-Control'],'no-store');
});
test('Discord session is host-only, token-free, strictly signed', () => {
  const prior=process.env.DISCORD_SESSION_SECRET; process.env.DISCORD_SESSION_SECRET='fixture-secret-at-least-thirty-two-characters';
  try {
    const token=createSession({id:'123456789012345678',username:'tester',verified:true,email:'fixture@example.test',access_token:'never-store-me'});
    const payload=JSON.parse(Buffer.from(token.split('.')[0],'base64url'));
    assert.equal(payload.session_version,3);assert.equal(payload.access_token,undefined);assert.equal(payload.email,undefined);
    assert.match(COOKIE_NAME,/^__Host-/);assert.match(STATE_COOKIE,/^__Host-/);
    assert.equal(readSession({headers:{cookie:COOKIE_NAME+'='+token}}).id,payload.id);
    for(const cookie of [COOKIE_NAME+'='+token+'.extra',COOKIE_NAME+'='+token+'; '+COOKIE_NAME+'='+token,'meta_discord_session='+token])assert.equal(readSession({headers:{cookie}}),null);
  }finally{if(prior===undefined)delete process.env.DISCORD_SESSION_SECRET;else process.env.DISCORD_SESSION_SECRET=prior;}
});
test('coach fails closed, checks origin and identity before contacting upstream, bounds payload', async () => {
  let calls=0;
  const upstream=async()=>{calls++;return {ok:true,json:async()=>({output_text:'fixture answer'})}};
  for(const [env,verify,req,code] of [
    [{APP_ORIGIN:origin},async()=>({id:'owner'}),request(),503],
    [base,async()=>null,request(),403],
    [base,async()=>({id:'other'}),request(),403],
    [base,async()=>({id:'owner'}),request({headers:{origin:'https://wrong.example'}}),403],
    [base,async()=>({id:'owner'}),request({body:{message:'x'.repeat(70000)}}),413],
    [base,async()=>({id:'owner'}),request({body:{message:'x'.repeat(8001)}}),400],
  ]) {const res=response();await createCoachHandler({env,verify,upstream})(req,res);assert.equal(res.statusCode,code);}
  assert.equal(calls,0);
  const res=response();await createCoachHandler({env:base,verify:async()=>({id:'owner'}),upstream})(request(),res);assert.equal(res.statusCode,200);assert.equal(calls,1);
});
test('coach identity verification rejects invalid cookie and verifies valid session with revocation check',async()=>{
  const auth={verifySessionCookie:async(token,revocation)=>{assert.equal(revocation,true);return {uid:'owner',email:'fixture@example.test',email_verified:true,firebase:{sign_in_provider:'password'}}}};
  const h=createFirebaseHandlers({env:base,isConfigured:()=>true,getAuth:()=>auth,keyless:null});
  assert.equal(await h.verifiedRequest({headers:{cookie:'__Host-meta_firebase_session=bad'}}),null);
  assert.equal((await h.verifiedRequest({headers:{cookie:'__Host-meta_firebase_session=a.b.c'}})).id,'owner');
});
test('live preview and account storage guards present',()=>{
  const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
  const playground=readFileSync(new URL('../src/CodePlayground.tsx',import.meta.url),'utf8');
  assert.match(app,/<Fragment key=\{accountKey\}>/);assert.match(app,/currentAccountScope\(\) !== expectedScope/);
  assert.match(playground,/STORAGE_KEY \+ ':' \+ scope/);assert.match(playground,/<AccountPlayground key=\{scope\}/);
  for(const source of [app,playground]){assert.match(source,/connect-src 'none'/);assert.match(source,/form-action 'none'/);}
});
