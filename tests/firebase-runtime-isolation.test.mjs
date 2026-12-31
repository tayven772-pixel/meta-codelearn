import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('Vercel bearer-mode auth and Discord status work without loading Firebase Admin', () => {
  // Simulate the production CommonJS-to-ESM runtime failure at the module
  // boundary. No provider credentials, network requests or live data.
  const script = `
    import assert from 'node:assert/strict';
    import { registerHooks } from 'node:module';
    const env = {
      APP_ORIGIN:'https://example.test',
      FIREBASE_PROJECT_ID:'demo-runtime-isolation',
      VITE_FIREBASE_PROJECT_ID:'demo-runtime-isolation',
      VITE_FIREBASE_API_KEY:'fixture-key-123',
      DISCORD_CLIENT_ID:'fixture',
      DISCORD_CLIENT_SECRET:'fixture-secret',
      DISCORD_SESSION_SECRET:'fixture-secret-at-least-thirty-two-characters',
    };
    let loads=0;
    registerHooks({resolve(specifier,ctx,next) {
      if (specifier.startsWith('firebase-admin/')) {
        loads++;
        throw Object.assign(new Error('Simulated Firebase Admin runtime unavailable'),{code:'ERR_REQUIRE_ESM'});
      }
      return next(specifier,ctx);
    }});
    function response(){return {setHeader(){},status(n){this.code=n;return this;},json(data){this.body=data;return this;}};}
    // Set fixture environment before importing real Vercel API entry points.
    Object.assign(process.env,env);
    const {default:session}=await import('./api/auth/session.js');
    const {default:me}=await import('./api/auth/me.js');
    const status=response();await session({method:'GET',headers:{}},status);
    assert.equal(status.code,200);assert.deepEqual(status.body,{firebaseConfigured:true,firebaseMode:'bearer',discordConfigured:true});
    const guest=response();await me({method:'GET',headers:{}},guest);
    assert.equal(guest.code,200);assert.equal(guest.body.authenticated,false);assert.equal(loads,0);
    const {createFirebaseHandlers}=await import('./lib/firebase-auth.js');
    const cookie=createFirebaseHandlers({env:{...env,FIREBASE_CLIENT_EMAIL:'fixture@example.test',FIREBASE_PRIVATE_KEY:'-----BEGIN PRIVATE KEY-----\\nfixture\\n-----END PRIVATE KEY-----'},getAuth:async()=>{throw new Error('Admin unavailable');},isConfigured:()=>true});
    const failure=response();await cookie.me({method:'GET',headers:{cookie:'__Host-meta_firebase_session=a.b.c'}},failure);
    assert.equal(failure.code,503);assert.equal(failure.body.authenticated,false);
  `;
  const result=spawnSync(process.execPath,['--input-type=module','-e',script],{encoding:'utf8',env:{PATH:process.env.PATH}});
  assert.equal(result.status,0,result.stderr||result.stdout);
});
