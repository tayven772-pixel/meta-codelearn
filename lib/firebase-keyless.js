import jwt from 'jsonwebtoken';
import { appOrigin } from './auth-http.js';

const CERT_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const LOOKUP_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup';
const providers = new Set(['password', 'google.com']);
const tokenPattern = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const invalid = () => Object.assign(new Error('Invalid Firebase identity.'), { code: 'auth/invalid-id-token' });
const unavailable = () => Object.assign(new Error('Firebase verification unavailable.'), { code: 'auth/network-request-failed' });

export function keylessConfig(env) {
  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  const apiKey = env.VITE_FIREBASE_API_KEY?.trim();
  if (env.FIREBASE_AUTH_EMULATOR_HOST || !appOrigin(env) ||
      !projectId || !/^[a-z][a-z0-9-]{4,29}$/.test(projectId) ||
      projectId !== env.VITE_FIREBASE_PROJECT_ID || !apiKey ||
      !/^[A-Za-z0-9_-]{10,120}$/.test(apiKey)) return null;
  return { projectId, apiKey };
}

// All network destinations are fixed official Google HTTPS endpoints. Fetch is
// injectable for offline tests only, never selected by user input.
export function createKeylessVerifier({ config, fetcher = fetch, now = Date.now }) {
  let cache = null;
  let pending = null;
  async function certificates() {
    if (cache && now() < cache.expires) return cache.keys;
    if (pending) return pending;
    pending = (async () => {
      try {
        const res = await fetcher(CERT_URL, { redirect: 'error', signal: AbortSignal.timeout(5000) });
        if (!res.ok) throw unavailable();
        const keys = await res.json();
        if (!keys || typeof keys !== 'object' || Array.isArray(keys)) throw unavailable();
        const maxAge = Number(res.headers.get('cache-control')?.match(/(?:^|,)\s*max-age=(\d+)/i)?.[1] || 0);
        cache = { keys, expires: now() + Math.min(maxAge, 3600) * 1000 };
        return keys;
      } catch { throw unavailable(); }
      finally { pending = null; }
    })();
    return pending;
  }

  async function lookup(idToken) {
    try {
      const url = new URL(LOOKUP_URL);
      url.searchParams.set('key', config.apiKey);
      const res = await fetcher(url.href, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000),
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }),
      });
      if (res.status === 400 || res.status === 401) throw invalid();
      if (!res.ok) throw unavailable();
      const data = await res.json();
      if (!Array.isArray(data?.users) || data.users.length !== 1) throw invalid();
      return data.users[0];
    } catch (error) {
      if (error?.code === 'auth/invalid-id-token') throw error;
      throw unavailable();
    }
  }

  return async function verify(idToken) {
    if (typeof idToken !== 'string' || idToken.length > 12000 || !tokenPattern.test(idToken)) throw invalid();
    const parsed = jwt.decode(idToken, { complete: true });
    if (!parsed || parsed.header.alg !== 'RS256' ||
        typeof parsed.header.kid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(parsed.header.kid)) throw invalid();
    const keys = await certificates();
    const key = Object.hasOwn(keys, parsed.header.kid) && keys[parsed.header.kid];
    if (typeof key !== 'string') throw invalid();
    const seconds = Math.floor(now() / 1000);
    let claims;
    try {
      claims = jwt.verify(idToken, key, {
        algorithms: ['RS256'], audience: config.projectId,
        issuer: 'https://securetoken.google.com/' + config.projectId,
        clockTimestamp: seconds,
      });
    } catch { throw invalid(); }
    if (!claims || typeof claims !== 'object' || claims.aud !== config.projectId ||
        typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128 ||
        !Number.isSafeInteger(claims.iat) || claims.iat > seconds ||
        !Number.isSafeInteger(claims.exp) || claims.exp <= seconds ||
        !Number.isSafeInteger(claims.auth_time) || claims.auth_time <= 0 ||
        claims.auth_time > claims.iat || claims.exp <= claims.iat || claims.exp - claims.iat > 3600 ||
        claims.email_verified !== true || typeof claims.email !== 'string' || !claims.email ||
        !providers.has(claims.firebase?.sign_in_provider) || claims.firebase?.tenant) throw invalid();
    const user = await lookup(idToken);
    // Lookup verifies the currently active account and catches changed emails,
    // disabled/deleted/revoked accounts even before the signed JWT expires.
    // Google accounts without a revocation boundary omit validSince;
    // when set it is the earliest acceptable auth_time, as in Firebase Admin.
    const validSince = user?.validSince;
    if (!user || user.localId !== claims.sub || user.email !== claims.email ||
        user.emailVerified !== true || (user.disabled !== undefined && user.disabled !== false) ||
        !Array.isArray(user.providerUserInfo) ||
        !user.providerUserInfo.some(p => p?.providerId === claims.firebase.sign_in_provider) ||
        (validSince !== undefined && (!/^\d+$/.test(String(validSince)) || !Number.isSafeInteger(Number(validSince)) ||
        claims.auth_time < Number(validSince)))) throw invalid();
    return { ...claims, uid: claims.sub };
  };
}
