# Meta CodeLearn authentication on Vercel

This replaces website email/password and Google sign-in with Firebase Authentication. The default mode needs **no private service-account secret**: Firebase's Web SDK manages authentication persistence (IndexedDB/local storage, falling back to memory when storage is blocked) and refreshes short-lived ID tokens. The app sends the token only to its same-origin verification API as a bearer credential. The server verifies the RS256 signature using Google's official cached public signing certificates, exact issuer, audience, subject, expiry, issued/authentication timestamps, provider and verified email. It then calls the official Identity Toolkit `accounts:lookup` endpoint using the same ID token and project's public web API key on **every authenticated request**; the active UID, verified email, provider and disabled/revocation state must match. A missing revocation boundary is legal for never-revoked Google accounts; when present, `validSince` must not postdate the token's original `auth_time`. Unavailable Google verification fails closed. The keyless mode uses no custom auth cookie and no administrative API credentials. Client SDK state alone does not authorize access.

An optional Admin credential mode retains the five-day Firebase-signed, host-only HttpOnly, Secure, SameSite=Lax server session cookie, validated with revocation checks. In both modes the POST sign-in establishment and logout endpoints require the configured request origin and a non-simple same-origin header. Logout clears client SDK state and both providers' respective session cookies. Discord remains independently configured and verified. Browser learning data is scoped to the server-confirmed account, not a persisted account selector; protected routes recheck on Firebase identity/token events and periodically.

The existing VPS auth service is **not** migrated into Vercel. Firebase accounts use new Firebase UIDs; previous VPS accounts, billing/credits, custom profile edits, content administration, account-deletion backend and bot-control data remain unavailable until the legacy data/service has its own migration plan. Existing local learning progress/projects remain in this browser; Account → Copy existing browser work imports supported old unscoped data without deleting originals. New Firebase account data is not cloud-synced course progress.

## Firebase

A free Spark project is sufficient for Firebase Authentication email/password and Google sign-in, subject to the free quotas and provider restrictions. Keep Firebase's default hosted email action links for email verification and password reset. Enable the desired providers and authorize the production Vercel hostname. Configure the Firebase password policy to require at least 10 characters (the existing client form already requires 10). Keep email enumeration protection enabled where available.

## Required Vercel production environment

Build-time **public** web app values from the Firebase Web SDK config:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

Server-only:
- `FIREBASE_PROJECT_ID` (same project as the web app)
- `APP_ORIGIN` (exact HTTPS site origin, no path; e.g. https://discord-bot-ms-08f1.vercel.app)

No Admin credentials are required: use only the public web configuration and two server settings above. For the optional Admin-cookie mode, choose **one** credential option below; incomplete explicit credential configuration fails closed, not silently to another mode. Do not commit, log, paste into chat, or prefix private credentials with VITE_. Configure production environment only.

1. `FIREBASE_SERVICE_ACCOUNT_JSON`: full service-account JSON as one Vercel sensitive/server-side environment variable. The type must be service_account and project_id must match. Alternatively, set `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` separately. A dedicated minimally privileged service account is preferable to a broad default admin key; rotate/revoke keys if leaked.
2. Optional keyless Vercel OIDC / GCP Workload Identity Federation (requires separately setting up and validating the IAM trust): `GCP_PROJECT_ID`, `GCP_PROJECT_NUMBER`, `GCP_SERVICE_ACCOUNT_EMAIL`, `GCP_WORKLOAD_IDENTITY_POOL_ID`, `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID`. The Google project must match Firebase. If the GCP provider requires its default audience instead of Vercel's team audience, set `GCP_AUDIENCE` to the exact https://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/providers/PROVIDER_ID URL. See [Vercel GCP OIDC](https://vercel.com/docs/oidc/gcp). Restrict the GCP pool/service account binding to the actual Vercel production owner/project/environment identity, not the entire pool. Grant only the required Firebase Auth permissions (firebaseauth.users.get and firebaseauth.users.createSession) on the dedicated service account. The code rejects preview environments for federation and incomplete or mismatched configuration. No live WIF configuration has been validated merely by running local tests.

Require `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_SESSION_SECRET` (random 32+ characters) and matching `DISCORD_REDIRECT_URI` if enabling an independent Discord OAuth flow. If unavailable, the UI shows Discord sign-in unavailable.

## Verify a deployment

- `GET /api/auth/session` returns non-secret configured flags and `firebaseMode: "bearer"` (default) or `"cookie"` (Admin); configuration readiness is not proof remote verification works.
- `GET /api/auth/me` without a session must be unauthenticated.
- Register a new test account, confirm Firebase's email verification, then sign in. Unverified Firebase accounts cannot establish a session or access protected routes. Google sign-in can be tested with a verified account and must return the same Firebase session contract.
- Ensure account settings show the correct verified identity and authenticated learning routes work after reload; logout clears SDK state and both providers' distinct browser cookies. In bearer mode also test refresh after ID-token expiry and verify that revoked/disabled/deleted users cannot use a previously issued token. Check password reset and resend verification. Ensure older account data is not misrepresented or erased.

Run all tests using `node --experimental-strip-types --test tests/*.test.mjs`. The keyless verifier tests use a temporary RSA signing key and mocked Google responses; every authenticated request performs an active account lookup, and failures deny access. An opt-in real Auth Emulator integration is available with a locally running Firebase Authentication Emulator on a **demo project**, e.g. `firebase emulators:exec --only auth --project demo-meta-auth 'META_TEST_FIREBASE_EMULATOR=127.0.0.1:9099 node --test --test-force-exit tests/firebase-emulator.test.mjs'`. The server's actual production authentication rejects emulator configuration/unsigned tokens. The test boundary alone adapts emulator tokens for the Admin session case, and RSA-signs their exact claims with a temporary test key for the keyless case. The keyless verifier exercises actual emulator accounts:lookup results (including password and Google accounts and disabled accounts) without creating live accounts or using external secrets. The production server never accepts unsigned emulator tokens.
