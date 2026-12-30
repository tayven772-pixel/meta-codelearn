import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { createKeylessVerifier, keylessConfig } from '../lib/firebase-keyless.js';
import { createFirebaseHandlers } from '../lib/firebase-auth.js';

const projectId = 'demo-meta-auth';
const apiKey = 'fake-public-api-key';
const origin = 'https://example.test';
const env = { FIREBASE_PROJECT_ID: projectId, VITE_FIREBASE_PROJECT_ID: projectId, VITE_FIREBASE_API_KEY: apiKey, APP_ORIGIN: origin };
const epoch = 1800000000;
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pem = publicKey.export({ type: 'spki', format: 'pem' }).toString();
const claim = { sub: 'user-a', aud: projectId, iss: 'https://securetoken.google.com/' + projectId,
  auth_time: epoch - 100, iat: epoch - 10, exp: epoch + 3590, email: 'a@example.test', email_verified: true,
  firebase: { sign_in_provider: 'password' } };
const account = { localId: 'user-a', email: 'a@example.test', emailVerified: true,
  validSince: String(epoch - 100), providerUserInfo: [{ providerId: 'password' }] };
function signed(overrides = {}, opts = {}) { return jwt.sign({ ...claim, ...overrides }, privateKey, { algorithm: 'RS256', keyid: 'test-key', ...opts }); }
function fixture(accountData = account, lookupStatus = 200) {
  const calls = [];
  const verify = createKeylessVerifier({ config: keylessConfig(env), now: () => epoch * 1000, fetcher: async (url, opts) => {
    calls.push({ url, opts });
    if (url.startsWith('https://www.googleapis.com/robot/v1/metadata/x509/')) return Response.json({ 'test-key': pem }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
    assert.equal(url, 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + apiKey);
    return Response.json({ users: accountData ? [accountData] : [] }, { status: lookupStatus });
  } });
  return { verify, calls };
}
function response() { return { statusCode: 200, headers: {}, setHeader(key, value) { this.headers[key.toLowerCase()] = value; }, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; } }; }

test('public-only configuration, fixed signed token verification and active account lookup for every request', async () => {
  const { verify, calls } = fixture();
  assert.ok(keylessConfig(env));
  assert.equal(keylessConfig({ ...env, FIREBASE_AUTH_EMULATOR_HOST: 'localhost:9099' }), null);
  assert.equal(keylessConfig({ ...env, VITE_FIREBASE_PROJECT_ID: 'other-project' }), null);
  const token = signed();
  assert.equal((await verify(token)).uid, 'user-a');
  assert.equal((await verify(token)).uid, 'user-a');
  assert.equal(calls.length, 3); // one cached public cert, two independent lookups
  assert.equal(JSON.parse(calls[1].opts.body).idToken, token);
  for (const call of calls) { assert.equal(call.opts.redirect, 'error'); assert.ok(call.opts.signal); }
});

test('reject wrong project, issuer, signature, key, expiration, future timestamps, anonymous and unverified claims before lookup', async () => {
  const { verify, calls } = fixture();
  const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const cases = [
    signed({ aud: 'other-project' }), signed({ iss: 'https://evil.test' }), signed({}, { keyid: 'unknown-key' }),
    jwt.sign(claim, other.privateKey, { algorithm:'RS256', keyid:'test-key' }),
    jwt.sign(claim, 'secret', { algorithm:'HS256', keyid:'test-key' }),
    signed({ exp: epoch - 1 }), signed({ iat: epoch + 1 }), signed({ auth_time: epoch + 1 }),
    signed({ email_verified: false }), signed({ sub: '' }), signed({ firebase: { sign_in_provider: 'anonymous' } }),
    signed({ firebase: { sign_in_provider: 'password', tenant: 'other-tenant' } }),
  ];
  for (const token of cases) await assert.rejects(() => verify(token), /Invalid Firebase identity/);
  assert.equal(calls.filter(c => c.url.includes('accounts:lookup')).length, 0);
});

test('reject active-account changes, revoked, disabled, deleted, unverified, or malformed account lookup', async () => {
  for (const accountData of [null, { ...account, localId: 'user-b' }, { ...account, email: 'b@example.test' },
    { ...account, disabled: true }, { ...account, emailVerified: false }, { ...account, validSince: String(epoch - 99) },
    { ...account, validSince: "malformed" }, { ...account, providerUserInfo: [{ providerId: 'google.com' }] }]) {
    await assert.rejects(() => fixture(accountData).verify(signed()), /Invalid Firebase identity/);
  }
  await assert.rejects(() => fixture(account, 400).verify(signed()), /Invalid Firebase identity/);
  await assert.rejects(() => fixture(account, 503).verify(signed()), /verification unavailable/);
});

test('Google provider, freshly refreshed token preserves original auth_time and revocation check', async () => {
  const { verify } = fixture({ ...account, validSince: undefined, providerUserInfo: [{ providerId: 'google.com' }] });
  const tok = signed({ firebase: { sign_in_provider: 'google.com' }, iat: epoch, exp: epoch + 3600 });
  const result = await verify(tok);
  assert.equal(result.firebase.sign_in_provider, 'google.com');
  assert.equal(result.auth_time, claim.auth_time);
});

test('server keyless session requires verified bearer, ignores cookies, and fails closed on invalid explicit Admin credentials', async () => {
  const { verify } = fixture();
  const handlers = createFirebaseHandlers({ env, verifyBearer: verify });
  let res = response();
  await handlers.session({ method:'GET', headers:{} }, res);
  assert.equal(res.body.firebaseMode, 'bearer');
  res = response();
  await handlers.session({ method:'POST', headers:{ origin, 'x-meta-csrf':'1','content-type':'application/json' }, body:{idToken:signed()} }, res);
  assert.equal(res.body.user.id,'user-a');
  assert.equal(res.headers['set-cookie'], undefined);
  res = response();
  await handlers.me({ method:'GET', headers:{authorization:'Bearer '+signed()} },res);
  assert.equal(res.body.authenticated,true);
  assert.match(res.headers.vary, /Authorization/);
  res = response();
  await handlers.me({ method:'GET', headers:{cookie:'__Host-meta_firebase_session=fake'} },res);
  assert.equal(res.body.authenticated,false);
  res = response();
  await createFirebaseHandlers({env:{...env,FIREBASE_SERVICE_ACCOUNT_JSON:'wrong'}}).me({method:'GET',headers:{}},res);
  assert.equal(res.statusCode,503);
});
