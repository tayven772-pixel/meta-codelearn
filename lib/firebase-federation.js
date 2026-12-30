import { ExternalAccountClient } from 'google-auth-library';
import { getVercelOidcToken } from '@vercel/oidc';

const GCP_FIELDS = [
  'GCP_PROJECT_ID', 'GCP_PROJECT_NUMBER', 'GCP_SERVICE_ACCOUNT_EMAIL',
  'GCP_WORKLOAD_IDENTITY_POOL_ID', 'GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID', 'GCP_AUDIENCE',
];

export function hasFederatedSettings(env = process.env) {
  // Partial configuration is a deployment error, not a reason to silently
  // fall back to a different credential.
  return GCP_FIELDS.some(key => Boolean(env[key]));
}

export function federatedConfig(env = process.env) {
  if (env.VERCEL !== '1' || env.VERCEL_ENV !== 'production' || env.FIREBASE_AUTH_EMULATOR_HOST) return null;
  const projectId = env.GCP_PROJECT_ID?.trim();
  const projectNumber = env.GCP_PROJECT_NUMBER?.trim();
  const serviceEmail = env.GCP_SERVICE_ACCOUNT_EMAIL?.trim();
  const pool = env.GCP_WORKLOAD_IDENTITY_POOL_ID?.trim();
  const provider = env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID?.trim();
  const validId = /^[a-z][a-z0-9-]{4,31}$/;
  const validPool = /^[a-z0-9-]{4,32}$/;
  if (!projectId || !validId.test(projectId) || env.FIREBASE_PROJECT_ID !== projectId ||
      (env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_PROJECT_ID !== projectId) ||
      !projectNumber || !/^\d{6,20}$/.test(projectNumber) ||
      !serviceEmail || !serviceEmail.endsWith(`@${projectId}.iam.gserviceaccount.com`) ||
      !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(serviceEmail) ||
      !pool || !provider || !validPool.test(pool) || !validPool.test(provider)) return null;
  const stsAudience = `//iam.googleapis.com/projects/${projectNumber}/locations/global/workloadIdentityPools/${pool}/providers/${provider}`;
  const oidcAudience = env.GCP_AUDIENCE?.trim() || null;
  if (oidcAudience && oidcAudience !== 'https:' + stsAudience) return null;
  return { projectId, serviceEmail, stsAudience, oidcAudience };
}

export function createFederatedCredential(config, {
  createClient = options => ExternalAccountClient.fromJSON(options),
  getToken = getVercelOidcToken,
  now = Date.now,
} = {}) {
  if (!config) throw new Error('Google workload identity is not configured.');
  const client = createClient({
    type: 'external_account',
    audience: config.stsAudience,
    subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    token_url: 'https://sts.googleapis.com/v1/token',
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${config.serviceEmail}:generateAccessToken`,
    subject_token_supplier: { getSubjectToken: () => config.oidcAudience ? getToken({ audience: config.oidcAudience }) : getToken() },
  });
  if (!client) throw new Error('Google workload identity could not be initialized.');
  client.scopes = ['https://www.googleapis.com/auth/cloud-platform'];
  return {
    async getAccessToken() {
      const { token } = await client.getAccessToken();
      const expiresIn = Math.floor((client.credentials?.expiry_date - now()) / 1000);
      if (typeof token !== 'string' || !token || !Number.isFinite(expiresIn) || expiresIn < 1) {
        throw new Error('Google workload identity produced no valid access token.');
      }
      return { access_token: token, expires_in: expiresIn };
    },
  };
}
