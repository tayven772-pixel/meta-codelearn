// Run with local Firestore emulator and @firebase/rules-unit-testing installed.
// Never run against a real Firebase project.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { discoverCareersOwner } from '../src/lib/careersOwner.ts';
import { doc, collection, query, where, setDoc, updateDoc, getDoc, getDocs, deleteDoc, serverTimestamp, disableNetwork, enableNetwork } from 'firebase/firestore';

const host = process.env.FIRESTORE_EMULATOR_HOST;
test('careers Firestore isolation, validation and review lifecycle', { skip: !host }, async () => {
  assert.match(host,/^(?:127\.0\.0\.1|localhost):\d+$/);
  const { initializeTestEnvironment, assertFails, assertSucceeds } = await import('@firebase/rules-unit-testing');
  const source = readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');
  const defaultEnv = await initializeTestEnvironment({projectId:'demo-meta-careers',firestore:{rules:source}});
  try {
    const db = defaultEnv.authenticatedContext('owner',{email:'owner@example.test',email_verified:true}).firestore();
    await assertFails(setDoc(doc(db,'careerOpenings','abcdefghijklmnopqrst'),{title:'Test',description:'Test',terms:'Test',open:true,createdAt:serverTimestamp(),updatedAt:serverTimestamp()}));
  } finally { await defaultEnv.cleanup(); }
  const marker = "function careersOwnerUid() { return ''; }";
  assert.ok(source.includes(marker), 'Repository rules have a fail-closed owner UID placeholder');
  const env = await initializeTestEnvironment({projectId:'demo-meta-careers',firestore:{rules:source.replace(marker,"function careersOwnerUid() { return 'owner'; }")}});
  const owner = env.authenticatedContext('owner',{email:'owner@example.test',email_verified:true}).firestore();
  const one = env.authenticatedContext('one',{email:'one@example.test',email_verified:true}).firestore();
  const two = env.authenticatedContext('two',{email:'two@example.test',email_verified:true}).firestore();
  const unverified = env.authenticatedContext('owner',{email:'unverified@example.test',email_verified:false}).firestore();
  const fakeOwner = env.authenticatedContext('impostor',{email:'impostor@example.test',email_verified:true,careersOwner:true}).firestore();
  const guest = env.unauthenticatedContext().firestore();
  const openingId = 'abcdefghijklmnopqrst';
  const opening = db => doc(db,'careerOpenings',openingId);
  const application = (db,uid='one') => doc(db,'careerApplications',openingId+'_'+uid);
  const valid = (uid='one') => ({openingId,openingTitle:'Test role',applicantUid:uid,contactEmail:uid+'@example.test',message:'Illustrative test application only',consent:true,status:'submitted',createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
  const listing = {title:'Test role',description:'Test description',terms:'Test terms',open:true,createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
  try {
    await env.clearFirestore();
    // Empty collection cannot accidentally confer owner capability.
    assert.equal(await discoverCareersOwner(owner,()=>true),true);
    for (const db of [one,two,unverified,fakeOwner,guest]) assert.equal(await discoverCareersOwner(db,()=>true),false);
    await assertFails(setDoc(opening(guest),listing));
    await assertFails(setDoc(opening(one),listing));
    await assertFails(setDoc(opening(unverified),listing));
    await assertFails(setDoc(opening(fakeOwner),listing));
    await assertSucceeds(setDoc(opening(owner),listing));
    // Even with only public data, an unrestricted query is owner-only.
    assert.equal(await discoverCareersOwner(owner,()=>true),true);
    assert.equal(await discoverCareersOwner(one,()=>true),false);
    // Owner had a server-approved query cached; offline must not authorize it.
    await disableNetwork(owner);
    assert.equal(await discoverCareersOwner(owner,()=>true),false);
    await enableNetwork(owner);
    await assertSucceeds(getDocs(query(collection(guest,'careerOpenings'),where('open','==',true))));
    await assertFails(getDocs(collection(guest,'careerOpenings')));
    await assertFails(setDoc(application(guest),valid()));
    await assertFails(setDoc(application(one,'two'),valid('two')));
    await assertFails(setDoc(application(one),{...valid(),consent:false}));
    await assertFails(setDoc(application(one),{...valid(),status:'accepted'}));
    await assertFails(setDoc(application(one),{...valid(),contactEmail:'spoof@example.test'}));
    await assertSucceeds(setDoc(application(one),valid()));
    await assertFails(setDoc(application(one),valid()));
    await assertSucceeds(getDoc(application(one)));
    await assertFails(getDoc(application(two)));
    await assertFails(getDoc(application(guest)));
    await assertFails(getDocs(collection(one,'careerApplications')));
    await assertSucceeds(getDocs(query(collection(one,'careerApplications'),where('applicantUid','==','one'))));
    await assertSucceeds(getDocs(collection(owner,'careerApplications')));
    await assertFails(updateDoc(application(one),{status:'accepted',updatedAt:serverTimestamp()}));
    await assertFails(updateDoc(application(owner),{status:'accepted',contactEmail:'changed@example.test',updatedAt:serverTimestamp()}));
    await assertSucceeds(updateDoc(application(owner),{status:'accepted',updatedAt:serverTimestamp()}));
    assert.equal((await getDoc(application(one))).data().status,'accepted');
    await assertSucceeds(updateDoc(opening(owner),{open:false,updatedAt:serverTimestamp()}));
    await assertFails(getDoc(opening(guest)));
    assert.equal(await discoverCareersOwner(owner,()=>true),true);
    assert.equal(await discoverCareersOwner(one,()=>true),false);
    await assertFails(setDoc(application(two,'two'),valid('two')));
    await assertFails(deleteDoc(application(two)));
    await assertSucceeds(deleteDoc(application(one)));
    await assertFails(deleteDoc(opening(owner)));
  } finally { await env.cleanup(); }
});
