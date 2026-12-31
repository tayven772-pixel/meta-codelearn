import { appOrigin, methodNotAllowed, noStore, readUniqueCookie, sameOriginMutation } from './auth-http.js';
import { createKeylessVerifier, keylessConfig } from './firebase-keyless.js';
import { discordConfigured } from './discord-session-routes.js';
import { createFederatedCredential, federatedConfig, hasFederatedSettings } from './firebase-federation.js';

export const SESSION_COOKIE = '__Host-meta_firebase_session';
const SESSION_SECONDS = 5 * 24 * 60 * 60;
const APP_NAME = 'meta-firebase-server';
const PROVIDERS = new Set(['password', 'google.com']);
const TOKEN_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

function serviceConfig(env) {
  const projectId = env.FIREBASE_PROJECT_ID?.trim();
  if (!projectId || (env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_PROJECT_ID !== projectId)) return null;
  let clientEmail = env.FIREBASE_CLIENT_EMAIL?.trim();
  let privateKey = env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      const account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
      if (!account || account.type !== 'service_account' || account.project_id !== projectId ||
          typeof account.client_email !== 'string' || typeof account.private_key !== 'string') return null;
      clientEmail = account.client_email.trim();
      privateKey = account.private_key.trim();
    } catch { return null; }
  }
  if (!clientEmail || !privateKey || !privateKey.startsWith('-----BEGIN PRIVATE KEY-----') ||
      !privateKey.endsWith('-----END PRIVATE KEY-----')) return null;
  return { projectId, clientEmail, privateKey };
}

export function firebaseAdminAvailable(env = process.env) {
  if (env.FIREBASE_AUTH_EMULATOR_HOST || !appOrigin(env)) return false;
  return Boolean(hasFederatedSettings(env) ? federatedConfig(env) : serviceConfig(env));
}

export async function firebaseAuth(env = process.env) {
  if (!firebaseAdminAvailable(env) || process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error('Firebase authentication is not configured.');
  const federation = hasFederatedSettings(env) ? federatedConfig(env) : null;
  const projectId = federation?.projectId || serviceConfig(env)?.projectId;
  if (!projectId) throw new Error('Firebase project is not configured.');
  // The bearer path never uses Firebase Admin. Avoid loading its optional
  // CommonJS/ESM dependencies during serverless initialization or Discord status.
  const [{ cert, getApps, initializeApp }, { getAuth: adminGetAuth }] = await Promise.all([
    import('firebase-admin/app'), import('firebase-admin/auth'),
  ]);
  const existing = getApps().find(app => app.name === APP_NAME);
  if (existing && existing.options.projectId !== projectId) throw new Error('Firebase project mismatch.');
  return adminGetAuth(existing || initializeApp({
    credential: federation ? createFederatedCredential(federation) : cert(serviceConfig(env)),
    projectId,
  }, APP_NAME));
}

function setSessionCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie', `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`);
}

function verifiedIdentity(token) {
  return Boolean(token && typeof token.uid === 'string' && token.uid &&
    typeof token.email === 'string' && token.email && token.email_verified === true &&
    PROVIDERS.has(token.firebase?.sign_in_provider));
}

function pictureUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

function credentialUnavailable(error) {
  return typeof error?.code === 'string' && /^(?:app\/|auth\/(?:internal-error|network-request-failed|invalid-credential|insufficient-permission))/.test(error.code);
}

function publicUser(token) {
  return {
    id: token.uid,
    email: token.email,
    verified: true,
    displayName: typeof token.name === 'string' ? token.name : null,
    profilePicture: pictureUrl(token.picture),
    provider: 'firebase',
    signInProvider: token.firebase.sign_in_provider,
  };
}

export function createFirebaseHandlers({ env = process.env, getAuth = () => firebaseAuth(env), isConfigured = () => firebaseAdminAvailable(env), now = Date.now, keyless = keylessConfig(env), verifyBearer = keyless && createKeylessVerifier({ config: keyless, now }) } = {}) {
  const hasAdminSettings = () => Boolean(env.FIREBASE_SERVICE_ACCOUNT_JSON || env.FIREBASE_CLIENT_EMAIL || env.FIREBASE_PRIVATE_KEY || hasFederatedSettings(env));
  const mode = () => isConfigured() ? 'cookie' : (!hasAdminSettings() && keyless && verifyBearer ? 'bearer' : null);
  const unavailable = res => res.status(503).json({ authenticated: false, code: 'auth-unavailable', error: 'Email and Google sign-in are not available yet. Please try again later.' });
  async function verifiedRequest(req) {
    const current = mode();
    if (current === 'bearer') {
      const authorization = req.headers.authorization;
      if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) return null;
      const token = await verifyBearer(authorization.slice(7));
      return verifiedIdentity(token) ? publicUser(token) : null;
    }
    if (current !== 'cookie') return null;
    const cookie = readUniqueCookie(req, SESSION_COOKIE);
    if (!cookie || cookie.length > 3800 || !TOKEN_PATTERN.test(cookie)) return null;
    const auth = await getAuth();
    const token = await auth.verifySessionCookie(cookie, true);
    return verifiedIdentity(token) ? publicUser(token) : null;
  }
  return {
    verifiedRequest,
    async session(req, res) {
      noStore(res);
      if (req.method === 'GET') return res.status(200).json({ firebaseConfigured: Boolean(mode()), ...(mode() ? { firebaseMode: mode() } : {}), discordConfigured: discordConfigured(env) });
      if (req.method !== 'POST') return methodNotAllowed(res, ['GET', 'POST']);
      if (!sameOriginMutation(req, env)) return res.status(403).json({ error: 'Sign-in request was rejected. Please reload this page and try again.' });
      if (!mode()) return unavailable(res);
      if (!/^application\/json(?:\s*;.*)?$/i.test(String(req.headers['content-type'] || ''))) {
        return res.status(415).json({ error: 'Expected a JSON sign-in request.' });
      }
      const idToken = req.body?.idToken;
      if (typeof idToken !== 'string' || idToken.length > 12000 || !TOKEN_PATTERN.test(idToken)) {
        return res.status(400).json({ error: 'Invalid sign-in token.' });
      }
      if (mode() === 'bearer') {
        try {
          const token = await verifyBearer(idToken);
          if (!verifiedIdentity(token)) throw new Error('Invalid identity.');
          return res.status(200).json({ authenticated: true, user: publicUser(token) });
        } catch (error) {
          return credentialUnavailable(error) ? unavailable(res) : res.status(401).json({ error: 'Could not verify your sign-in. Please sign in again.' });
        }
      }
      let auth;
      try { auth = await getAuth(); } catch { return unavailable(res); }
      let token;
      try { token = await auth.verifyIdToken(idToken, true); }
      catch (error) { return credentialUnavailable(error) ? unavailable(res) : res.status(401).json({ error: 'Could not verify your sign-in. Please sign in again.' }); }
      if (!verifiedIdentity(token)) return res.status(403).json({ code: 'email-not-verified', error: 'A verified email or Google account is required. Verify your email and sign in again.' });
      const age = Math.floor(now() / 1000) - token.auth_time;
      if (typeof token.auth_time !== 'number' || !Number.isFinite(age) || age < -30 || age > 300) {
        return res.status(401).json({ error: 'A recent sign-in is required. Please sign in again.' });
      }
      try {
        const cookie = await auth.createSessionCookie(idToken, { expiresIn: SESSION_SECONDS * 1000 });
        if (typeof cookie !== 'string' || cookie.length > 3800 || !TOKEN_PATTERN.test(cookie)) return unavailable(res);
        setSessionCookie(res, cookie, SESSION_SECONDS);
        return res.status(200).json({ authenticated: true, user: publicUser(token) });
      } catch { return unavailable(res); }
    },

    async me(req, res) {
      noStore(res);
      if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
      if (!mode()) return unavailable(res);
      if (mode() === 'bearer') {
        res.setHeader('Vary', 'Authorization, Origin');
        const authorization = req.headers.authorization;
        if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) return res.status(200).json({ authenticated: false });
        try {
          const token = await verifyBearer(authorization.slice(7));
          if (!verifiedIdentity(token)) throw new Error('Invalid identity.');
          return res.status(200).json({ authenticated: true, user: publicUser(token) });
        } catch (error) {
          return credentialUnavailable(error) ? unavailable(res) : res.status(200).json({ authenticated: false });
        }
      }
      const cookie = readUniqueCookie(req, SESSION_COOKIE);
      const signedOut = () => res.status(200).json({ authenticated: false });
      if (!cookie) return signedOut();
      let auth;
      try { auth = await getAuth(); } catch { return unavailable(res); }
      try {
        if (cookie.length > 3800 || !TOKEN_PATTERN.test(cookie)) throw new Error('Invalid session.');
        const token = await auth.verifySessionCookie(cookie, true);
        if (!verifiedIdentity(token)) throw new Error('Unverified session.');
        return res.status(200).json({ authenticated: true, user: publicUser(token) });
      } catch (error) {
        // A temporary service error must not claim a signed-in account.
        // Keep valid sessions on transient network faults, but clear invalid credentials.
        if (credentialUnavailable(error)) {
          return unavailable(res);
        }
        setSessionCookie(res, '', 0);
        return signedOut();
      }
    },

    logout(req, res) {
      noStore(res);
      if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
      if (!sameOriginMutation(req, env)) return res.status(403).json({ error: 'Sign-out request was rejected. Please reload and try again.' });
      // Ends this browser session; other devices remain signed in.
      setSessionCookie(res, '', 0);
      return res.status(200).json({ ok: true });
    },
  };
}

export const firebaseHandlers = createFirebaseHandlers();
