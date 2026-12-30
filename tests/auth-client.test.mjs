import test from 'node:test';
import assert from 'node:assert/strict';
import { firebaseUser, discordUser, safeDestination } from '../src/auth-session.ts';
import { readFileSync } from 'node:fs';
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));

test('only explicit server-verified Firebase identities get a Firebase account scope',()=>{
  assert.equal(firebaseUser({ user:{id:'123',email:'a@b.c',verified:true,provider:'firebase'},authenticated:false}),null);
  assert.equal(firebaseUser({ user:{id:'123',email:'a@b.c',verified:false,provider:'firebase'},authenticated:true}),null);
  assert.equal(firebaseUser({ user:{id:'123',username:'DiscordUser',provider:'discord'},authenticated:true}),null);
  assert.equal(firebaseUser({ user:{id:'123',email:'a@b.c',verified:true,provider:'firebase',signInProvider:'password'},authenticated:true}).id,'123');
});
test('Discord identity is never interpreted as Firebase and requires an explicit provider',()=>{
  assert.equal(discordUser({authenticated:true,user:{id:'123',username:'discord'}}),null);
  assert.equal(discordUser({authenticated:true,provider:'firebase',user:{id:'123',username:'discord'}}),null);
  assert.equal(discordUser({authenticated:true,provider:'discord',user:{id:'123',username:'discord'}}).id,'123');
});
test('sign-in return URLs stay on the app origin',()=>{
  const origin='https://discord-bot-ms-08f1.vercel.app';
  for (const bad of ['https://evil.example','//evil.example','/\\evil.example','/\t/evil.example','javascript:alert(1)','']) {
    assert.equal(safeDestination(bad,origin),'/user-portal');
  }
  assert.equal(safeDestination('/learn/lesson?x=1#intro',origin),'/learn/lesson?x=1#intro');
});
test('the login page uses supported Firebase flows and the SPA deep links survive Vercel refreshes',()=>{
  const login=app.slice(app.indexOf('function LoginPage()'),app.indexOf('function AccountSettingsPage()'));
  for(const fn of ['signInEmail','registerEmail','resendEmailVerification','resetPassword','signInGoogle']) assert.match(login,new RegExp(fn));
  assert.doesNotMatch(login,/\/api\/auth\/(?:register|login|google|resend-verification|verify)\b/);
  for(const source of ['/projects','/settings','/verify-email','/play','/playground']) assert.ok(config.rewrites.some(rule=>rule.source===source),source);
});

test('SDK token refresh rechecks server without clearing same-account scope or unmounting protected work',()=>{
  const client=readFileSync(new URL('../src/firebase-client.ts',import.meta.url),'utf8');
  assert.match(client,/identityChanged = lastUid !== uid/);
  assert.match(app,/detail\?\.identityChanged\) setAccountScope\(null\)/);
  assert.match(app,/check\(\(event as CustomEvent<\{ identityChanged: boolean \}>\)\.detail\?\.identityChanged === true\)/);
  assert.match(app,/if \(hideWhileChecking\) setStatus\('checking'\)/);
  assert.match(app,/setStatus\(scope \? 'signed-in' : 'signed-out'\)/);
  assert.doesNotMatch(app,/localStorage\.getItem\(ACTIVE_ACCOUNT_KEY\)/);
});
