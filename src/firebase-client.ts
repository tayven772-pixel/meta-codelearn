import { getApps, initializeApp } from 'firebase/app';
import {
  applyActionCode, browserPopupRedirectResolver, createUserWithEmailAndPassword, getAuth,
  GoogleAuthProvider, inMemoryPersistence, initializeAuth, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, signOut, type Auth, type User,
} from 'firebase/auth';
import { firebaseUser } from './auth-session';

const webConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const APP_NAME = 'meta-firebase-web';

export function firebaseWebConfigured() {
  return Object.values(webConfig).every(value => typeof value === 'string' && value.trim());
}

export class AuthFlowError extends Error {
  constructor(message: string, readonly code = 'auth-flow-error') { super(message); }
}

function authClient(): Auth {
  if (!firebaseWebConfigured()) throw new AuthFlowError('Email and Google sign-in are not configured yet.');
  const existing = getApps().find(app => app.name === APP_NAME);
  if (existing) return getAuth(existing);
  // Firebase credentials are exchanged for a server-issued HttpOnly cookie.
  // Never persist Firebase ID or refresh tokens to browser storage.
  return initializeAuth(initializeApp(webConfig, APP_NAME), {
    persistence: inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });
}

function codeOf(error: unknown): string {
  return error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
}

export function authErrorMessage(error: unknown): string {
  if (error instanceof AuthFlowError) return error.message;
  switch (codeOf(error)) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/user-disabled':
      return 'Could not sign in with those credentials. Check your email and password or reset your password.';
    case 'auth/email-already-in-use':
    case 'auth/account-exists-with-different-credential':
      return 'Could not create or connect this sign-in. Use your existing sign-in method or reset your password.';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Choose a stronger password of at least 10 characters.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait before trying again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. You can try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Allow pop-ups for this site or use email sign-in.';
    case 'auth/unauthorized-domain':
    case 'auth/operation-not-allowed':
    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
    case 'auth/app-not-authorized':
      return 'This sign-in method is not configured for the current site yet.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'This verification link has expired or was already used. Sign in to request a new link if needed.';
    case 'auth/network-request-failed':
      return 'Could not reach the sign-in service. Check your connection and try again.';
    default:
      return 'Sign-in could not be completed. Please try again.';
  }
}

export async function checkAuthOptions() {
  const response = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) throw new AuthFlowError('Sign-in is temporarily unavailable.');
  const data = await response.json();
  return {
    firebase: data.firebaseConfigured === true && firebaseWebConfigured(),
    discord: data.discordConfigured === true,
  };
}

async function startServerSession(user: User) {
  if (!user.emailVerified) throw new AuthFlowError('Verify your email before signing in. Check your inbox or resend the verification email.', 'email-not-verified');
  const idToken = await user.getIdToken(true);
  const response = await fetch('/api/auth/session', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Meta-CSRF': '1' },
    body: JSON.stringify({ idToken }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !firebaseUser(body)) {
    if (body.code === 'email-not-verified') throw new AuthFlowError('Verify your email before signing in.', 'email-not-verified');
    throw new AuthFlowError('Could not establish a secure Meta session. Please try again.');
  }
}

function actionSettings() {
  // Firebase's hosted email action handler verifies the code/reset before
  // returning to this fixed, authorized site URL. No arbitrary redirect input.
  return { url: new URL('/sign-in', window.location.origin).href, handleCodeInApp: false };
}

export async function signInEmail(email: string, password: string) {
  const auth = authClient();
  try {
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
    await startServerSession(user);
  } finally {
    await signOut(auth).catch(() => undefined);
  }
}

export async function registerEmail(email: string, password: string) {
  if (password.length < 10) throw new AuthFlowError('Choose a password of at least 10 characters.');
  const auth = authClient();
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    try {
      await sendEmailVerification(user, actionSettings());
    } catch {
      throw new AuthFlowError('Your account was created, but we could not send its verification email. Sign in with your password to resend it.', 'verification-send-failed');
    }
  } finally {
    await signOut(auth).catch(() => undefined);
  }
}

export async function resendEmailVerification(email: string, password: string) {
  const auth = authClient();
  try {
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (user.emailVerified) return false;
    await sendEmailVerification(user, actionSettings());
    return true;
  } finally {
    await signOut(auth).catch(() => undefined);
  }
}

export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(authClient(), email.trim(), actionSettings());
  } catch (error) {
    // Never disclose whether an email has an account. The console should also
    // keep Firebase's email enumeration protection enabled.
    if (codeOf(error) !== 'auth/user-not-found') throw error;
  }
}

export async function signInGoogle() {
  const auth = authClient();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const { user } = await signInWithPopup(auth, provider);
    await startServerSession(user);
  } finally {
    await signOut(auth).catch(() => undefined);
  }
}

export async function verifyEmailAction(code: string) {
  await applyActionCode(authClient(), code);
}
