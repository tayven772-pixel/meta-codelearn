import test from 'node:test';
import assert from 'node:assert/strict';
import { federatedConfig, createFederatedCredential } from '../lib/firebase-federation.js';
import { firebaseAdminAvailable } from '../lib/firebase-auth.js';
const env = {
  VERCEL:'1', VERCEL_ENV:'production', APP_ORIGIN:'https://meta.example',
  FIREBASE_PROJECT_ID:'meta-codelearn', GCP_PROJECT_ID:'meta-codelearn',
  GCP_PROJECT_NUMBER:'123456789012', GCP_SERVICE_ACCOUNT_EMAIL:'meta-auth@meta-codelearn.iam.gserviceaccount.com',
  GCP_WORKLOAD_IDENTITY_POOL_ID:'vercel', GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID:'production',
};
const stsAudience='//iam.googleapis.com/projects/123456789012/locations/global/workloadIdentityPools/vercel/providers/production';
test('federated Firebase configuration is production-only, project-bound, and fail-closed',()=>{
  assert.equal(firebaseAdminAvailable(env),true);
  assert.equal(federatedConfig(env).stsAudience,stsAudience);
  for(const altered of [
    {VERCEL_ENV:'preview'}, {VERCEL:''}, {GCP_PROJECT_ID:'other-project'},
    {GCP_PROJECT_NUMBER:'1/evil'}, {GCP_SERVICE_ACCOUNT_EMAIL:'someone@other-project.iam.gserviceaccount.com'},
    {GCP_WORKLOAD_IDENTITY_POOL_ID:'evil/path'}, {GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID:''},
    {GCP_AUDIENCE:'https://evil.example'}, {VITE_FIREBASE_PROJECT_ID:'other-project'},
    {FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099'}
  ]) {
    assert.equal(firebaseAdminAvailable({...env,...altered}),false,JSON.stringify(altered));
  }
});
test('federated credential exchanges Vercel OIDC with the exact Google audience and maps the SDK token expiry',async()=>{
  const requests=[];
  const client={credentials:{expiry_date:1800000600000},async getAccessToken(){return {token:'google-access-token'};}};
  const credential=createFederatedCredential(federatedConfig({...env,GCP_AUDIENCE:'https:'+stsAudience}), {
    getToken: async options=>{requests.push(options);return 'oidc-subject';},
    createClient: config=>{
      assert.equal(config.token_url,'https://sts.googleapis.com/v1/token');
      assert.equal(config.audience,stsAudience);
      assert.equal(config.service_account_impersonation_url,'https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/meta-auth@meta-codelearn.iam.gserviceaccount.com:generateAccessToken');
      return Object.assign(client,{subjectToken:config.subject_token_supplier.getSubjectToken});
    },
    now:()=>1800000000000,
  });
  assert.equal(await client.subjectToken(),'oidc-subject');
  assert.deepEqual(requests,[{audience:'https:'+stsAudience}]);
  assert.deepEqual(await credential.getAccessToken(),{access_token:'google-access-token',expires_in:600});
  assert.ok(client.scopes.includes('https://www.googleapis.com/auth/cloud-platform'));
});
test('missing or expired Google access tokens cannot become Firebase Admin credentials',async()=>{
  for(const client of [
    {credentials:{expiry_date:1800000600000},getAccessToken:async()=>({token:null})},
    {credentials:{expiry_date:1800000000000},getAccessToken:async()=>({token:'expired'})},
    {credentials:{},getAccessToken:async()=>({token:'unknown-expiry'})},
  ]) {
    const credential=createFederatedCredential(federatedConfig(env),{createClient:()=>client,now:()=>1800000000000});
    await assert.rejects(credential.getAccessToken());
  }
});
test('single service-account JSON is accepted only for the explicitly selected Firebase project',()=>{
  const key='-----BEGIN PRIVATE KEY-----\nTEST-ONLY\n-----END PRIVATE KEY-----';
  const base={APP_ORIGIN:'https://meta.example',FIREBASE_PROJECT_ID:'meta-codelearn'};
  const account={type:'service_account',project_id:'meta-codelearn',client_email:'meta-auth@meta-codelearn.iam.gserviceaccount.com',private_key:key};
  assert.equal(firebaseAdminAvailable({...base,FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify(account)}),true);
  assert.equal(firebaseAdminAvailable({...base,FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify({...account,project_id:'other-project'})}),false);
  assert.equal(firebaseAdminAvailable({...base,FIREBASE_SERVICE_ACCOUNT_JSON:'not-json',FIREBASE_CLIENT_EMAIL:account.client_email,FIREBASE_PRIVATE_KEY:key}),false);
  assert.equal(firebaseAdminAvailable({...base,FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify({...account,type:'external_account'})}),false);
});
