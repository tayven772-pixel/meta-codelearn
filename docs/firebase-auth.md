# Meta CodeLearn authentication on Vercel

This replaces website email/password and Google sign-in with Firebase Authentication. The learning app receives a verified identity from the server; Firebase's client SDK uses in-memory persistence only, exchanges a freshly signed-in verified user's ID token for a five-day Firebase Admin session cookie, then clears client Auth state. The server verifies each session cookie (including account revocation) against the configured Firebase project. The cookie is host-only, HttpOnly, Secure, SameSite=Lax. Session creation and logout require the configured request origin and a non-simple same-origin header. Discord retains separate server-verified cookies and routes.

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

Choose **one** Admin credential option. Do not commit, log, paste into chat, or prefix credentials with VITE_. Configure production environment only.

1. `FIREBASE_SERVICE_ACCOUNT_JSON`: full service-account JSON as one Vercel sensitive/server-side environment variable. The type must be service_account and project_id must match. Alternatively, set `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` separately. A dedicated minimally privileged service account is preferable to a broad default admin key; rotate/revoke keys if leaked.
2. Optional keyless Vercel OIDC / GCP Workload Identity Federation (requires separately setting up and validating the IAM trust): `GCP_PROJECT_ID`, `GCP_PROJECT_NUMBER`, `GCP_SERVICE_ACCOUNT_EMAIL`, `GCP_WORKLOAD_IDENTITY_POOL_ID`, `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID`. The Google project must match Firebase. If the GCP provider requires its default audience instead of Vercel's team audience, set `GCP_AUDIENCE` to the exact https://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/providers/PROVIDER_ID URL. See [Vercel GCP OIDC](https://vercel.com/docs/oidc/gcp). Restrict the GCP pool/service account binding to the actual Vercel production owner/project/environment identity, not the entire pool. Grant only the required Firebase Auth permissions (firebaseauth.users.get and firebaseauth.users.createSession) on the dedicated service account. The code rejects preview environments for federation and incomplete or mismatched configuration. No live WIF configuration has been validated merely by running local tests.

Require `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_SESSION_SECRET` (random 32+ characters) and matching `DISCORD_REDIRECT_URI` if enabling an independent Discord OAuth flow. If unavailable, the UI shows Discord sign-in unavailable.

## Verify a deployment

- `GET /api/auth/session` returns non-secret configured flags, not a proof that remote credentials have been verified.
- `GET /api/auth/me` without a session must be unauthenticated.
- Register a new test account, confirm Firebase's email verification, then sign in. Unverified Firebase accounts do not get cookies. Google sign-in can be tested with a verified account and must return the same Firebase session contract.
- Ensure account settings show the correct verified identity and authenticated learning routes work after reload; logout clears both providers' distinct browser cookies. Check password reset and resend verification. Ensure older account data is not misrepresented or erased.

Run all tests using `node --test tests/*.test.mjs`. An opt-in real Auth Emulator integration is available with a locally running Firebase Authentication Emulator on a **demo project**, e.g. `firebase emulators:exec --only auth --project demo-meta-auth 'META_TEST_FIREBASE_EMULATOR=127.0.0.1:9099 node --test --test-force-exit tests/firebase-emulator.test.mjs'`. The server's actual production authentication rejects emulator configuration/unsigned tokens. The test boundary alone adapts emulator tokens so it can exercise the real SDK's sign-up, verification, reset, signed-session semantics and revocation without creating live accounts or using external secrets.
