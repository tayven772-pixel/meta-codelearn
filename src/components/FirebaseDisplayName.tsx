import { useEffect, useState, type FormEvent } from 'react';
import { getEditableFirebaseProfile, updateFirebaseDisplayName, FIREBASE_AUTH_EVENT } from '../firebase-client';
import type { FirebaseUser } from '../auth-session';

export default function FirebaseDisplayName() {
  const [profile, setProfile] = useState<FirebaseUser | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let generation = 0;
    const refresh = async () => {
      const request = ++generation;
      setProfile(null);
      setLoading(true);
      try {
        const verified = await getEditableFirebaseProfile();
        if (!active || request !== generation) return;
        setProfile(verified);
        setDisplayName(verified?.displayName || '');
      } catch {
        if (!active || request !== generation) return;
        setProfile(null);
      } finally { if (active && request === generation) setLoading(false); }
    };
    const onAuthChange = (event: Event) => {
      if ((event as CustomEvent<{ identityChanged: boolean }>).detail?.identityChanged) {
        setMessage('');
        void refresh();
      }
    };
    window.addEventListener(FIREBASE_AUTH_EVENT, onAuthChange);
    void refresh();
    return () => { active = false; window.removeEventListener(FIREBASE_AUTH_EVENT, onAuthChange); };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || busy) return;
    setMessage('');
    setFailed(false);
    setBusy(true);
    try {
      const result = await updateFirebaseDisplayName(profile.id, displayName);
      setProfile(result);
      setDisplayName(result.displayName || '');
      setMessage('Display name saved.');
    } catch (err) {
      setFailed(true);
      setMessage(err instanceof Error && !('code' in err) ? err.message : 'Could not save your display name. Check your connection and try again.');
    } finally { setBusy(false); }
  }

  if (loading) return <p role="status">Checking profile availability…</p>;
  if (!profile) return <p role="status">Display name editing requires an active, persistent Firebase browser session for a verified email or Google account. Legacy profile fields are unavailable.</p>;
  return <form onSubmit={save} className="firebase-display-name-form">
    <label htmlFor="firebase-display-name" className="settings-row" style={{ display: 'block' }}>
      <span>Display name</span>
      <input id="firebase-display-name" className="profile-input" value={displayName} onChange={event => setDisplayName(event.target.value)} maxLength={80} autoComplete="nickname" required disabled={busy} style={{ display: 'block', width: '100%', marginTop: 8 }} />
    </label>
    <p className="settings-note">This is shown on your Firebase profile. It does not change your email, username or profile image.</p>
    <button type="submit" className="button-primary" disabled={busy || !displayName.trim() || displayName.trim() === (profile.displayName || '')}>{busy ? 'Saving…' : 'Save display name'}</button>
    {message && <p role={failed ? 'alert' : 'status'}>{message}</p>}
  </form>;
}
