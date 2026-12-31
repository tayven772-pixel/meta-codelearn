import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { getFirestore, collection, doc, query, where, onSnapshot, setDoc, updateDoc, deleteDoc, serverTimestamp, type Firestore } from 'firebase/firestore';
import { onIdTokenChanged, type User } from 'firebase/auth';
import { careersAuthClient, firebaseWebConfigured } from './firebase-client';
import { discoverCareersOwner } from './lib/careersOwner';
import './careers.css';

type Opening = { id: string; title: string; description: string; terms: string; open: boolean };
type Status = 'submitted' | 'reviewing' | 'accepted' | 'declined';
type Application = { id: string; openingId: string; openingTitle: string; contactEmail: string; message: string; status: Status };
const statuses: Status[] = ['submitted','reviewing','accepted','declined'];
const initial = { title: '', description: '', terms: '', open: true };
const unavailable = 'Careers is temporarily unavailable. Please try again later.';
const statusText = (status: Status) => status.charAt(0).toUpperCase() + status.slice(1);

export default function CareersPage() {
  const [db, setDb] = useState<Firestore | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [owner, setOwner] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const generation = useRef(0);
  const [readyGeneration, setReadyGeneration] = useState(0);
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [openingError, setOpeningError] = useState('');
  const [applicationError, setApplicationError] = useState('');
  const [openingReady, setOpeningReady] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [editing, setEditing] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    if (!firebaseWebConfigured()) { setOpeningError(unavailable); setAuthReady(true); return; }
    try {
      const auth = careersAuthClient();
      const firestore = getFirestore(auth.app);
      setDb(firestore);
      const stop = onIdTokenChanged(auth, async account => {
        const request = ++generation.current;
        const isCurrent = () => live && request === generation.current && auth.currentUser === account;
        // Clear private data immediately: old listeners and requests may still resolve.
        setUser(null); setOwner(false); setOpenings([]); setApplications([]);
        setSelected(''); setMessage(''); setConsent(false); setDraft(initial); setEditing('');
        setBusy(false); setNotice(''); setFailed(false); setAuthReady(false);
        setOpeningReady(false); setAppReady(false);
        try {
          if (!account?.emailVerified || !account.email) return;
          const token = await account.getIdTokenResult();
          if (!isCurrent() || token.claims.email_verified !== true) return;
          const canManage = await discoverCareersOwner(firestore, isCurrent);
          if (!isCurrent()) return;
          setUser(account);
          setOwner(canManage);
        } catch { /* Fail closed on token failure. */ }
        finally {
          if (isCurrent()) { setReadyGeneration(request); setAuthReady(true); }
        }
      });
      return () => { live = false; ++generation.current; stop(); };
    } catch { setOpeningError(unavailable); setAuthReady(true); }
  }, []);
  useEffect(() => {
    setOpenings([]); setOpeningReady(false); setOpeningError('');
    if (!db) { if(authReady) setOpeningError(unavailable); return; }
    if (!authReady || readyGeneration !== generation.current) return;
    let active = true;
    const isCurrent = () => active && generation.current === readyGeneration
      && (!owner || careersAuthClient().currentUser === user);
    const ref = collection(db,'careerOpenings');
    const stop = onSnapshot(owner ? ref : query(ref,where('open','==',true)), {includeMetadataChanges:true}, snapshot => {
      if (!isCurrent() || snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
      setOpenings(snapshot.docs.map(item => ({ ...item.data(), id:item.id }) as Opening).sort((a,b)=>a.title.localeCompare(b.title)));
      setOpeningReady(true);
    }, () => { if(isCurrent()) { setOpenings([]); setOpeningError(unavailable); setOpeningReady(true); } });
    return () => { active = false; stop(); };
  }, [db,user,owner,authReady,readyGeneration]);
  useEffect(() => {
    setApplications([]); setApplicationError(''); setAppReady(false);
    // No application query until the verified account and server owner probe settle.
    if (!db || !user || !authReady || readyGeneration !== generation.current) return;
    let active = true;
    const isCurrent = () => active && generation.current === readyGeneration
      && careersAuthClient().currentUser === user;
    const ref = collection(db,'careerApplications');
    const stop = onSnapshot(owner ? ref : query(ref,where('applicantUid','==',user.uid)), {includeMetadataChanges:true}, snapshot => {
      if (!isCurrent() || snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
      setApplications(snapshot.docs.map(item => ({ ...item.data(), id:item.id }) as Application));
      setAppReady(true);
    }, () => { if(isCurrent()) { setApplications([]); setApplicationError('Applications could not be loaded.'); setAppReady(true); } });
    return () => { active = false; stop(); };
  }, [db,user,owner,authReady,readyGeneration]);

  async function perform(action: (isCurrent: () => boolean) => Promise<void>, success: string) {
    if (busy || !authReady || readyGeneration !== generation.current) return;
    const request = generation.current;
    const isCurrent = () => request === generation.current && careersAuthClient().currentUser === user;
    if (!isCurrent()) return;
    setBusy(true); setNotice(''); setFailed(false);
    try { await action(isCurrent); if(isCurrent()) setNotice(success); }
    catch { if(isCurrent()) { setFailed(true); setNotice('The change could not be saved. Check your account and connection, then try again.'); } }
    finally { if(isCurrent()) setBusy(false); }
  }
  async function apply(event: FormEvent) {
    event.preventDefault();
    const opening = openings.find(item => item.id === selected && item.open);
    if (!db || !user || !opening || !consent || message.trim().length < 10) return;
    await perform(async isCurrent => {
      await setDoc(doc(db,'careerApplications',opening.id+'_'+user.uid),{
        openingId:opening.id, openingTitle:opening.title, applicantUid:user.uid, contactEmail:user.email,
        message:message.trim(), consent:true, status:'submitted', createdAt:serverTimestamp(), updatedAt:serverTimestamp(),
      });
      if(isCurrent()) { setSelected(''); setMessage(''); setConsent(false); }
    },'Application submitted privately.');
  }
  async function saveOpening(event: FormEvent) {
    event.preventDefault();
    if (!db || !owner || !draft.title.trim() || !draft.description.trim() || !draft.terms.trim()) return;
    await perform(async isCurrent => {
      const data = { title:draft.title.trim(), description:draft.description.trim(), terms:draft.terms.trim(), open:draft.open, updatedAt:serverTimestamp() };
      if(editing) await updateDoc(doc(db,'careerOpenings',editing),data);
      else await setDoc(doc(collection(db,'careerOpenings')),{...data,createdAt:serverTimestamp()});
      if(isCurrent()) { setEditing('');setDraft(initial); }
    }, editing ? 'Opening updated.' : 'Opening created.');
  }
  const open = openings.filter(item=>item.open);
  const selectedOpening = open.find(item=>item.id===selected);
  return <main className="workspace-page careers-page">
    <header className="workspace-head"><div><p className="section-kicker">Meta Code · Careers</p><h1>Build with us.</h1><p>Explore current openings, check their terms, and apply directly to Meta Code.</p></div></header>
    {notice && <p className={failed?'careers-error':'careers-notice'} role={failed?'alert':'status'}>{notice}</p>}
    <section aria-labelledby="career-openings-heading"><h2 id="career-openings-heading">Current openings</h2>
      {openingError ? <p role="alert" className="careers-error">{openingError}</p> : !openingReady ? <p role="status">Loading openings…</p> : !open.length ? <div className="careers-card"><h3>No openings right now</h3><p>Check back here when Meta Code lists a new opportunity.</p></div> : <div className="careers-grid">{open.map(item=><article className="careers-card" key={item.id}><h3>{item.title}</h3><p className="careers-terms">{item.terms}</p><p className="careers-description">{item.description}</p>
        {!authReady ? <p>Checking your account…</p> : user ? <button className="button-primary" disabled={busy || !appReady || !!applicationError || applications.some(a=>a.openingId===item.id && a.id===item.id+'_'+user.uid)} onClick={()=>{setSelected(item.id);setMessage('');setConsent(false);}}>{applications.some(a=>a.id===item.id+'_'+user.uid)?'Already applied':'Apply privately'}</button> : <Link className="button-primary" href="/sign-in">Sign in with verified email to apply</Link>}
      </article>)}</div>}
    </section>
    {selectedOpening && user && <form className="careers-card careers-form" onSubmit={apply}><h2>Apply: {selectedOpening.title}</h2><p>Your verified account email ({user.email}) and the message below are visible to the hiring owner, not the public. Do not include sensitive information, identification documents, or passwords.</p>
      <label>Your relevant experience and interest<textarea required minLength={10} maxLength={3000} rows={6} value={message} onChange={e=>setMessage(e.target.value)}/></label>
      <label className="careers-check"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/> I agree that Meta Code may store my application and contact email to review this opening. I can delete my application from this page. <Link href="/privacy">Privacy policy</Link></label>
      <div className="careers-actions"><button className="button-primary" disabled={busy||!consent}>Submit application</button><button type="button" className="button-ghost" onClick={()=>{setSelected('');setMessage('');setConsent(false);}}>Cancel</button></div>
    </form>}
    {user && <section aria-labelledby="my-applications-heading"><h2 id="my-applications-heading">My applications</h2>
      {applicationError ? <p role="alert" className="careers-error">{applicationError}</p> : !appReady ? <p>Loading applications…</p> : !applications.some(a=>a.id===a.openingId+'_'+user.uid)? <p>You have not applied to any openings.</p> : applications.filter(a=>a.id===a.openingId+'_'+user.uid).map(a=><article className="careers-card careers-row" key={a.id}><div><h3>{a.openingTitle}</h3><p>Status: <strong>{statusText(a.status)}</strong></p><p>An accepted status is a review outcome, not an employment contract.</p></div><button className="button-ghost" disabled={busy} onClick={()=>{if(db&&window.confirm('Delete your application and withdraw it from review?')) void perform(()=>deleteDoc(doc(db,'careerApplications',a.id)),'Application deleted.');}}>Withdraw &amp; delete</button></article>)}
    </section>}
    {owner && db && <section className="careers-owner" aria-labelledby="careers-owner-heading"><h2 id="careers-owner-heading">Hiring dashboard</h2><p>Owner only. Listings appear publicly when open. Application records are private.</p>
      <form className="careers-card careers-form" onSubmit={saveOpening}><h3>{editing?'Edit opening':'Create opening'}</h3>
        <label>Role title<input required maxLength={100} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
        <label>Actual role and requirements<textarea required rows={5} maxLength={4000} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
        <label>Engagement and compensation terms<textarea required rows={3} maxLength={500} placeholder="State the actual arrangement and compensation, including if unpaid." value={draft.terms} onChange={e=>setDraft({...draft,terms:e.target.value})}/></label>
        <label className="careers-check"><input type="checkbox" checked={draft.open} onChange={e=>setDraft({...draft,open:e.target.checked})}/> Open for applications</label>
        <div className="careers-actions"><button className="button-primary" disabled={busy}>{editing?'Save opening':'Create opening'}</button>{editing&&<button className="button-ghost" type="button" onClick={()=>{setEditing('');setDraft(initial);}}>Cancel edit</button>}</div>
      </form>
      <h3>Manage openings</h3>{openings.map(item=><article className="careers-card careers-row" key={item.id}><div><h3>{item.title}</h3><p>{item.open?'Open':'Closed'}</p></div><div className="careers-actions"><button className="button-ghost" onClick={()=>{setEditing(item.id);setDraft({title:item.title,description:item.description,terms:item.terms,open:item.open});}}>Edit</button><button className="button-ghost" disabled={busy} onClick={()=>void perform(()=>updateDoc(doc(db,'careerOpenings',item.id),{open:!item.open,updatedAt:serverTimestamp()}),item.open?'Opening closed.':'Opening reopened.')}>{item.open?'Close':'Reopen'}</button></div></article>)}
      <h3>Private applications</h3>{applicationError ? <p role="alert">{applicationError}</p> : !appReady ? <p>Loading applications…</p> : !applications.length ? <p>No applications yet.</p> : applications.map(a=><article className="careers-card" key={a.id}><h3>{a.openingTitle}</h3><p>{a.contactEmail}</p><p className="careers-description">{a.message}</p><label>Review status <select value={a.status} disabled={busy} onChange={e=>{const status=e.target.value as Status;void perform(()=>updateDoc(doc(db,'careerApplications',a.id),{status,updatedAt:serverTimestamp()}),'Review status saved.');}}>{statuses.map(s=><option value={s} key={s}>{statusText(s)}</option>)}</select></label><button className="button-ghost" disabled={busy} onClick={()=>{if(window.confirm('Permanently delete this application?'))void perform(()=>deleteDoc(doc(db,'careerApplications',a.id)),'Application deleted.');}}>Delete application</button></article>)}
    </section>}
  </main>;
}
