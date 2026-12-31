// Exercise the legacy mail API without contacting SMTP, and keep provider
// upgrades compatible with the browser/server SDK entry points we actually use.
import test from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, terminate } from 'firebase/firestore';
import { initializeApp as initializeAdmin, deleteApp as deleteAdmin } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';

test('updated SMTP composer preserves ordinary verification-message behavior without sending email', async () => {
  const transport = nodemailer.createTransport({ streamTransport:true,buffer:true,disableFileAccess:true,disableUrlAccess:true });
  const result = await transport.sendMail({
    from:'Meta CodeLearn <sender@example.invalid>',
    to:{address:'learner@example.invalid',name:''},
    subject:'Verify your Meta CodeLearn email',
    text:'Verify at https://example.invalid/verify-email?token=fixture-token',
    html:'<p>Verify at <a href="https://example.invalid/verify-email?token=fixture-token">this link</a>.</p>',
  });
  assert.deepEqual(result.envelope.to,['learner@example.invalid']);
  assert.equal(result.envelope.from,'sender@example.invalid');
  assert.match(result.message.toString(),/Verify your Meta CodeLearn email/);
  assert.match(result.message.toString(),/fixture-token/);
  transport.close();
});

test('updated client and Admin SDK entry points can initialize and clean up without live requests', async () => {
  const client = initializeApp({projectId:'demo-meta-compat',apiKey:'fixture-key',authDomain:'demo-meta-compat.firebaseapp.com'},'dependency-compat');
  const admin = initializeAdmin({projectId:'demo-meta-compat'},'dependency-compat');
  let db;
  try {
    assert.equal(getAuth(client).app.name,'dependency-compat');
    db = getFirestore(client);
    assert.equal(db.app.name,'dependency-compat');
    assert.equal(getAdminAuth(admin).app.name,'dependency-compat');
  } finally {
    if(db)await terminate(db);
    await deleteApp(client);
    await deleteAdmin(admin);
  }
});
