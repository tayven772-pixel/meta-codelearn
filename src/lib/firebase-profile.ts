import { updateProfile, type Auth, type User } from 'firebase/auth';
import type { FirebaseUser } from '../auth-session';

export function displayNameValue(raw: string): string {
  const value = raw.trim();
  if (!value || Array.from(value).length > 80 || /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(value)) {
    throw new Error('Enter a display name between 1 and 80 characters, without control characters.');
  }
  return value;
}

type ReadVerified = () => Promise<FirebaseUser | null>;
type WriteProfile = (user: User, profile: { displayName: string }) => Promise<void>;

function matches(user: User | null, verified: FirebaseUser | null): user is User {
  return Boolean(user && verified && verified.verified === true && verified.provider === 'firebase' &&
    user.uid === verified.id && user.email === verified.email && user.emailVerified);
}

export async function editableFirebaseProfile(auth: Auth, readVerified: ReadVerified): Promise<FirebaseUser | null> {
  await auth.authStateReady();
  const sdk = auth.currentUser;
  if (!sdk) return null;
  const verified = await readVerified();
  return auth.currentUser === sdk && matches(sdk, verified) ? verified : null;
}

export async function saveVerifiedDisplayName(
  auth: Auth, readVerified: ReadVerified, expectedUid: string, rawName: string,
  writeProfile: WriteProfile = updateProfile,
): Promise<FirebaseUser> {
  const name = displayNameValue(rawName);
  // Both the currently persisted SDK identity and the independent server
  // response must agree with the exact account shown in the form. Never
  // use a caller-supplied email or localStorage selector as authorization.
  await auth.authStateReady();
  const sdk = auth.currentUser;
  const verified = await readVerified();
  if (auth.currentUser !== sdk || !matches(sdk, verified) || sdk.uid !== expectedUid) {
    throw new Error('Your account changed or could not be verified. Sign in again to edit your display name.');
  }
  await writeProfile(sdk, { displayName: name });
  // Force issuance of new Firebase claims before refreshing app identity.
  await sdk.getIdToken(true);
  if (auth.currentUser !== sdk) throw new Error('Your account changed. Sign in again to confirm your saved profile.');
  const refreshed = await readVerified();
  if (auth.currentUser !== sdk || !matches(sdk, refreshed) || refreshed?.id !== expectedUid || refreshed.displayName !== name) {
    throw new Error('Could not confirm your saved display name. Refresh the page and check it before retrying.');
  }
  return refreshed;
}
