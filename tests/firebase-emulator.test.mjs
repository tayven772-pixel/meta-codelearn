import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import {
  applyActionCode, confirmPasswordReset, connectAuthEmulator, createUserWithEmailAndPassword,
  getAuth, GoogleAuthProvider, sendEmailVerification, sendPasswordResetEmail, signInWithCredential,
  signInWithEmailAndPassword, signOut, verifyPasswordResetCode,
} from 'firebase/auth';
import { initializeApp as initAdmin, deleteApp as deleteAdmin } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import jwt from 'jsonwebtoken';
import { generateKeyPairSync } from 'node:crypto';
import { saveVerifiedDisplayName } from '../src/lib/firebase-profile.ts';
import { createKeylessVerifier, keylessConfig } from '../lib/firebase-keyless.js';
import { createFirebaseHandlers, firebaseAdminAvailable, SESSION_COOKIE } from '../lib/firebase-auth.js';

const host=process.env.META_TEST_FIREBASE_EMULATOR;
test('Firebase SDK emulator: register, resend, verify, reset, Google identity, server session and revocation', {skip: !host}, async()=>{
  // Test-only emulator, never accept arbitrary remote hosts or real projects.
  assert.match(host,/^(?:127\.0\.0\.1|localhost):\d+$/);
  const projectId='demo-meta-auth';
  process.env.FIREBASE_AUTH_EMULATOR_HOST=host;
  assert.equal(firebaseAdminAvailable({ ...process.env, APP_ORIGIN:'https://example.test', FIREBASE_PROJECT_ID:projectId }),false);
  const app=initializeApp({apiKey:'fake-api-key',authDomain:projectId+'.firebaseapp.com',projectId},'integration-test');
  const client=getAuth(app);
  connectAuthEmulator(client,'http://'+host,{disableWarnings:true});
  const adminApp=initAdmin({projectId},'integration-test');
  const admin=getAdminAuth(adminApp);
  const email='local-test-'+Date.now()+'@example.test';
  const pw='Test-only-password-24!';
  const getCodes=async (requestType,emailAddress) => {
    const response=await fetch(`http://${host}/emulator/v1/projects/${projectId}/oobCodes`);
    assert.equal(response.status,200);
    return (await response.json()).oobCodes.filter(entry=>entry.email===emailAddress && entry.requestType===requestType);
  };
  const safeOrigin='https://example.test';
  // The emulator's JWTs end in an empty signature. Adapt them only at this
  // test boundary so the production handler continues to reject unsigned JWTs.
  // Admin SDK still verifies the actual emulator tokens and checks revocation.
  const wrap=token=>token.endsWith('.')?token+'localtest':token;
  const unwrap=token=>token.endsWith('.localtest')?token.slice(0,-'localtest'.length):token;
  const adapter={
    verifyIdToken:(token,revoked)=>admin.verifyIdToken(unwrap(token),revoked),
    createSessionCookie:async(token,opts)=>wrap(await admin.createSessionCookie(unwrap(token),opts)),
    verifySessionCookie:(token,revoked)=>admin.verifySessionCookie(unwrap(token),revoked),
  };
  const handler=createFirebaseHandlers({env:{APP_ORIGIN:safeOrigin},getAuth:()=>adapter,isConfigured:()=>true});
  // Exercise keyless verification against the real emulator's account lookup.
  // The emulator deliberately emits unsigned tokens, so ONLY the test boundary
  // signs their exact claims with a temporary RSA test key. The real verifier
  // still requires RS256 and executes production claim and lookup validation.
  const keys = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const keylessEnv = { APP_ORIGIN:safeOrigin, FIREBASE_PROJECT_ID:projectId, VITE_FIREBASE_PROJECT_ID:projectId, VITE_FIREBASE_API_KEY:'fake-api-key' };
  const originals = new Map();
  const verifyKeyless = createKeylessVerifier({
    config:keylessConfig(keylessEnv),
    fetcher: async (url, options) => {
      if (url.includes('/metadata/x509/')) return Response.json({test:keys.publicKey.export({type:'spki',format:'pem'}).toString()}, {headers:{'cache-control':'max-age=3600'}});
      const token = JSON.parse(options.body).idToken;
      return fetch('http://'+host+'/identitytoolkit.googleapis.com/v1/accounts:lookup?key=fake-api-key', {
        method:'POST', headers:{'content-type':'application/json'},body:JSON.stringify({idToken:originals.get(token)})
      });
    }
  });
  async function mappedToken(user) {
    const original = await user.getIdToken(true);
    const claims = jwt.decode(original);
    const signed = jwt.sign(claims, keys.privateKey, {algorithm:'RS256',keyid:'test'});
    originals.set(signed, original);
    return signed;
  }

  function mockResponse(){
    return { statusCode:200, headers:{}, body:null, setHeader(k,v){this.headers[k.toLowerCase()]=v;},status(n){this.statusCode=n;return this;},json(data){this.body=data;return this;} };
  }
  const login=async user=>{
    const res=mockResponse();
    await handler.session({method:'POST',headers:{origin:safeOrigin,'x-meta-csrf':'1','content-type':'application/json'},body:{idToken:wrap(await user.getIdToken(true))}},res);
    return res;
  };
  const me=async cookie=>{
    const res=mockResponse();
    await handler.me({method:'GET',headers:{cookie}},res);
    return res;
  };
  try {
    const {user}=await createUserWithEmailAndPassword(client,email,pw);
    assert.equal(user.emailVerified,false);
    await assert.rejects(() => mappedToken(user).then(verifyKeyless));
    assert.equal((await login(user)).statusCode,403);
    await sendEmailVerification(user);
    await sendEmailVerification(user);
    const codes=await getCodes('VERIFY_EMAIL',email);
    assert.ok(codes.length >= 1);
    await applyActionCode(client,codes.at(-1).oobCode);
    await signOut(client);
    const verified=(await signInWithEmailAndPassword(client,email,pw)).user;
    assert.equal(verified.emailVerified,true);
    const keylessToken = await mappedToken(verified);
    assert.equal((await verifyKeyless(keylessToken)).uid,verified.uid);
    // Real SDK profile update using the actual verified emulator account.
    const readCurrent = async () => {
      const token = await verifyKeyless(await mappedToken(client.currentUser));
      return { id:token.uid, email:token.email, verified:true, provider:'firebase', signInProvider:'password', displayName:token.name || null };
    };
    const saved = await saveVerifiedDisplayName(client, readCurrent, verified.uid, 'Local test name');
    assert.equal(saved.displayName,'Local test name');
    assert.equal((await admin.getUser(verified.uid)).displayName,'Local test name');

    const session=await login(verified);
    assert.equal(session.statusCode,200);
    assert.equal(session.body.user.id,verified.uid);
    const cookie=session.headers['set-cookie'].split(';')[0];
    assert.ok(cookie.startsWith(SESSION_COOKIE+'='));
    assert.equal((await me(cookie)).body.authenticated,true);
    // Revoke by disabling the emulator user; no live account is touched.
    await admin.updateUser(verified.uid,{disabled:true});
    await assert.rejects(() => verifyKeyless(keylessToken));
    assert.equal((await me(cookie)).body.authenticated,false);
    await admin.updateUser(verified.uid,{disabled:false});
    await signOut(client);
    await sendPasswordResetEmail(client,email);
    const resets=await getCodes('PASSWORD_RESET',email);
    assert.ok(resets.length>=1);
    const resetCode=resets.at(-1).oobCode;
    assert.equal(await verifyPasswordResetCode(client,resetCode),email);
    await confirmPasswordReset(client,resetCode,'New-test-only-password-24!');
    const updated=(await signInWithEmailAndPassword(client,email,'New-test-only-password-24!')).user;
    assert.equal(updated.uid,verified.uid);
    assert.equal((await login(updated)).statusCode,200);
    await signOut(client);
    const googleEmail='local-google-'+Date.now()+'@example.test';
    const google=(await signInWithCredential(client, GoogleAuthProvider.credential(JSON.stringify({
      sub:'local-google-subject-'+Date.now(),email:googleEmail,email_verified:true,
    })))).user;
    assert.equal(google.emailVerified,true);
    assert.equal((await verifyKeyless(await mappedToken(google))).uid,google.uid);
    const googleSession=await login(google);
    assert.equal(googleSession.statusCode,200);
    assert.equal(googleSession.body.user.signInProvider,'google.com');
    const loggedOut=mockResponse();
    await handler.logout({method:'POST',headers:{origin:safeOrigin,'x-meta-csrf':'1'}},loggedOut);
    assert.equal(loggedOut.statusCode,200);
    assert.match(loggedOut.headers['set-cookie'],/Max-Age=0/);
  } finally {
    await signOut(client).catch(()=>{});
    await deleteApp(app);
    await deleteAdmin(adminApp);
    delete process.env.FIREBASE_AUTH_EMULATOR_HOST;
  }
});
