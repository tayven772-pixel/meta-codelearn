import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createFirebaseHandlers, firebaseAdminAvailable, SESSION_COOKIE } from '../lib/firebase-auth.js';
import { createDiscordHandlers } from '../lib/discord-session-routes.js';

const origin = 'https://discord-bot-ms-08f1.vercel.app';
const now = 1800000000;
const claim = { uid: 'real-uid', email: 'user@example.com', email_verified: true, auth_time: now - 30, firebase: { sign_in_provider: 'password' } };
const validCookie = 'header.payload.signature';
const validOriginHeaders = { origin, 'content-type': 'application/json', 'x-meta-csrf': '1', 'sec-fetch-site': 'same-origin' };
const configured = { APP_ORIGIN: origin };

async function withServer(handlers, run) {
  const server = createServer(async (req, res) => {
    const text = (await Array.fromAsync(req)).map(chunk => chunk.toString()).join('');
    try { req.body = text ? JSON.parse(text) : undefined; } catch { req.body = text; }
    res.status = status => { res.statusCode = status; return res; };
    res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return res; };
    const route = handlers[new URL(req.url, origin).pathname];
    if (!route) { res.statusCode = 404; return res.end(); }
    await route(req, res);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  try { await run((path, options) => fetch(base + path, options)); }
  finally { server.close(); await once(server, 'close'); }
}
function fixtures(overrides={}) {
  const calls = [];
  const auth = {
    verifyIdToken: async (token, checkRevoked) => { calls.push(['verifyIdToken',token,checkRevoked]); return claim; },
    createSessionCookie: async (token, options) => { calls.push(['createSessionCookie',token,options]); return validCookie; },
    verifySessionCookie: async (token, checkRevoked) => { calls.push(['verifySessionCookie',token,checkRevoked]); return claim; },
    ...overrides
  };
  const handlers = createFirebaseHandlers({ env: configured, getAuth: () => auth, isConfigured: () => true, now: () => now * 1000 });
  return { ...handlers, calls };
}
const endpoints = h => ({ '/api/auth/session':h.session, '/api/auth/me':h.me, '/api/auth/logout':h.logout });
const submit = request => request('/api/auth/session', { method: 'POST',headers:validOriginHeaders,body:JSON.stringify({idToken:'a.b.c'}) });

test('verified recently authenticated Firebase identity gets a server-issued host-only secure HttpOnly cookie', async () => {
  const h=fixtures();
  await withServer(endpoints(h), async request => {
    const response=await submit(request);
    assert.equal(response.status,200);
    assert.equal((await response.json()).user.verified,true);
    const cookie=response.headers.get('set-cookie');
    assert.match(cookie, new RegExp('^'+SESSION_COOKIE+'='+validCookie.replaceAll('.','\\.')+';'));
    for(const attr of ['HttpOnly','Secure','SameSite=Lax','Path=/','Max-Age=']) assert.ok(cookie.includes(attr));
    assert.doesNotMatch(cookie,/Domain=/i);
    assert.equal(response.headers.get('cache-control'),'no-store');
    assert.deepEqual(h.calls[0], ['verifyIdToken','a.b.c',true]);
    assert.equal(h.calls[1][0],'createSessionCookie');
  });
});

test('invalid, unverified, unsupported or stale Firebase tokens cannot create a session', async () => {
  const cases=[
    [async () => { throw new Error('bad token'); },401],
    [async () => ({...claim,email_verified:false}),403],
    [async () => ({...claim,auth_time:now-301}),401],
    [async () => ({...claim,auth_time:now+120}),401],
    [async () => ({...claim,firebase:{sign_in_provider:'anonymous'}}),403],
    [async () => ({...claim,email:undefined}),403],
  ];
  for(const [verifyIdToken,status] of cases) {
    const h=fixtures({verifyIdToken});
    await withServer(endpoints(h),async request=>{
      const response=await submit(request);
      assert.equal(response.status,status);
      assert.equal(response.headers.get('set-cookie'),null);
      assert.equal(h.calls.length,0);
    });
  }
});

test('Google verified signup is eligible for the same server session, not an unverified account', async () => {
  const h=fixtures({verifyIdToken:async()=>({...claim,firebase:{sign_in_provider:'google.com'}})});
  await withServer(endpoints(h),async request=>{
    const response=await submit(request);
    assert.equal(response.status,200);
    assert.equal((await response.json()).user.signInProvider,'google.com');
  });
});

test('cross-origin, absent-origin and browser simple requests cannot log in or log out', async () => {
  const h=fixtures();
  await withServer(endpoints(h),async request=>{
    for(const headers of [
      {...validOriginHeaders, origin:'https://evil.example'},
      { 'content-type':'application/json','x-meta-csrf':'1' },
      { origin, 'content-type':'text/plain' },
      {...validOriginHeaders,'sec-fetch-site':'cross-site'},
      {...validOriginHeaders,'x-meta-csrf':''}
    ]) {
      for(const path of ['/api/auth/session','/api/auth/logout']) {
        const response=await request(path,{method:'POST',headers,body:JSON.stringify({idToken:'a.b.c'})});
        assert.equal(response.status,403);
        assert.equal(response.headers.get('set-cookie'),null);
      }
    }
    assert.deepEqual(h.calls,[]);
  });
});

test('me verifies the Firebase session and rejects revoked or absent sessions, never Discord cookies', async () => {
  const h=fixtures();
  await withServer(endpoints(h),async request=>{
    const discordOnly=await request('/api/auth/me',{headers:{cookie:'meta_discord_session=fake'}});
    assert.equal((await discordOnly.json()).authenticated,false);
    const response=await request('/api/auth/me',{headers:{cookie:SESSION_COOKIE+'='+validCookie}});
    assert.deepEqual((await response.json()).user,{id:'real-uid',email:'user@example.com',verified:true,displayName:null,profilePicture:null,provider:'firebase',signInProvider:'password'});
    assert.deepEqual(h.calls,[['verifySessionCookie',validCookie,true]]);
  });
  const revoked=fixtures({verifySessionCookie:async()=>{throw new Error('revoked');}});
  await withServer(endpoints(revoked),async request=>{
    const response=await request('/api/auth/me',{headers:{cookie:SESSION_COOKIE+'='+validCookie}});
    assert.equal((await response.json()).authenticated,false);
    assert.match(response.headers.get('set-cookie'),/Max-Age=0/);
  });
});

test('duplicate cookies fail closed and cannot pick an attacker supplied value', async () => {
  const h=fixtures();
  await withServer(endpoints(h),async request=>{
    const response=await request('/api/auth/me',{headers:{cookie:SESSION_COOKIE+'='+validCookie+'; '+SESSION_COOKIE+'='+validCookie}});
    assert.equal((await response.json()).authenticated,false);
    assert.equal(h.calls.length,0);
  });
});

test('same-origin logout clears only the Firebase cookie, including when Admin is unconfigured', async () => {
  const h=createFirebaseHandlers({env:configured, isConfigured:()=>false,getAuth:()=>{throw new Error('no config');}});
  await withServer(endpoints(h),async request=>{
    const response=await request('/api/auth/logout',{method:'POST',headers:validOriginHeaders});
    assert.equal(response.status,200);
    assert.match(response.headers.get('set-cookie'), new RegExp('^'+SESSION_COOKIE+'=;.*Max-Age=0'));
    assert.doesNotMatch(response.headers.get('set-cookie'),/meta_discord_session/);
  });
});

test('missing Admin credentials cause explicit unavailable status, never a fake signed-in user', async () => {
  assert.equal(firebaseAdminAvailable({}),false);
  assert.equal(firebaseAdminAvailable({FIREBASE_PROJECT_ID:'demo',FIREBASE_CLIENT_EMAIL:'svc@example.com',FIREBASE_PRIVATE_KEY:'not-a-key'}),false);
  const h=createFirebaseHandlers({env:configured,isConfigured:()=>false,getAuth:()=>{throw new Error('must not call');}});
  await withServer(endpoints(h),async request=>{
    const status=await request('/api/auth/session');
    assert.deepEqual(await status.json(),{firebaseConfigured:false,discordConfigured:false});
    const me=await request('/api/auth/me');
    assert.equal(me.status,503);
    assert.equal((await me.json()).authenticated,false);
    const login=await submit(request);
    assert.equal(login.status,503);
    assert.equal(login.headers.get('set-cookie'),null);
  });
});

test('unconfigured Discord is explicitly unauthenticated but signout clears only its own cookie',async()=>{
  const h=createDiscordHandlers({env:configured,isConfigured:()=>false,readSession:()=>{throw new Error('must not call');}});
  await withServer({'/api/auth/discord/me':h.me,'/api/auth/discord/logout':h.logout},async request=>{
    const me=await request('/api/auth/discord/me',{headers:{cookie:'meta_discord_session=bad'}});
    assert.deepEqual(await me.json(),{authenticated:false,configured:false,provider:'discord'});
    const logout=await request('/api/auth/discord/logout',{method:'POST',headers:validOriginHeaders});
    assert.equal(logout.status,200);
    assert.match(logout.headers.get('set-cookie'),/^__Host-meta_discord_session=;.*Max-Age=0/);
    assert.doesNotMatch(logout.headers.get('set-cookie'),new RegExp(SESSION_COOKIE));
  });
});
