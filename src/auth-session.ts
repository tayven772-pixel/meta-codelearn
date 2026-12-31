export type FirebaseUser = {
  id: string;
  email: string;
  verified: true;
  displayName: string | null;
  profilePicture: string | null;
  provider: 'firebase';
  signInProvider: 'password' | 'google.com';
};

export type DiscordUser = {
  id: string;
  username: string;
  displayName: string;
  avatar: string | null;
  avatarUrl: string | null;
};

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function optionalString(value: unknown): string | null {
  return typeof value === 'string' && value ? value : null;
}

export function firebaseUser(response: unknown): FirebaseUser | null {
  const envelope = object(response);
  const user = object(envelope?.user);
  if (envelope?.authenticated !== true || !user || user.provider !== 'firebase' || user.verified !== true ||
      typeof user.id !== 'string' || !user.id || typeof user.email !== 'string' || !user.email ||
      (user.signInProvider !== 'password' && user.signInProvider !== 'google.com')) return null;
  return {
    id: user.id, email: user.email, verified: true, provider: 'firebase', signInProvider: user.signInProvider,
    displayName: optionalString(user.displayName), profilePicture: optionalString(user.profilePicture),
  };
}

export function discordUser(response: unknown): DiscordUser | null {
  const envelope = object(response);
  const user = object(envelope?.user);
  if (envelope?.authenticated !== true || envelope.provider !== 'discord' || !user ||
      typeof user.id !== 'string' || !user.id || typeof user.username !== 'string' || !user.username) return null;
  return {
    id: user.id, username: user.username, displayName: optionalString(user.displayName) || user.username,
    avatar: optionalString(user.avatar), avatarUrl: optionalString(user.avatarUrl),
  };
}

export function safeDestination(value: string | null, origin: string): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(value)) return '/user-portal';
  try {
    const target = new URL(value, origin);
    return target.origin === origin && !target.pathname.startsWith('//') ? target.pathname + target.search + target.hash : '/user-portal';
  } catch {
    return '/user-portal';
  }
}

export async function logoutServerSessions(): Promise<void> {
  const responses = await Promise.all(['/api/auth/logout', '/api/auth/discord/logout'].map(url =>
    fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'X-Meta-CSRF': '1' } })));
  const results = await Promise.all(responses.map(async response => response.ok && (await response.json().catch(() => ({}))).ok === true));
  if (results.some(result => !result)) throw new Error('One or more sign-out requests failed.');
}

// Account scope is set only from the current server-verified response, never
// from a stale or user-editable localStorage account selector.
let accountScope = 'guest';
let confirmedGuestScope = false;
export const ACCOUNT_SCOPE_EVENT = 'meta-account-scope-change';
export function currentAccountScope() { return accountScope; }
export function isConfirmedGuestScope() { return confirmedGuestScope; }
export function setAccountScope(scope: string | null, confirmedSignedOut = false) {
  const next = scope || 'guest';
  confirmedGuestScope = next === 'guest' && confirmedSignedOut;
  if (next === accountScope) return;
  accountScope = next;
  window.dispatchEvent(new CustomEvent(ACCOUNT_SCOPE_EVENT));
}
