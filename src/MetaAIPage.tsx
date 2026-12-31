import { ACCOUNT_SCOPE_EVENT, currentAccountScope } from './auth-session';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, Bot, CircleAlert, LoaderCircle, LockKeyhole, Send, Sparkles } from 'lucide-react';
import './meta-ai.css';

type ChatMessage = { role: 'user' | 'assistant'; content: string };
type Project = { id: string; name: string; type?: string; files?: Record<string, string> };
type Access = 'checking' | 'allowed' | 'signed-out' | 'denied' | 'unavailable';

function loadProjects(scope: string): Project[] {
  try {
    if (scope === 'guest') return [];
    const value = JSON.parse(localStorage.getItem(`meta-projects-v2:${scope}`) || '[]');
    return Array.isArray(value) ? value.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string') : [];
  } catch { return []; }
}

function accessFailure(status: number): Access {
  if (status === 401) return 'signed-out';
  if (status === 403) return 'denied';
  return 'unavailable';
}

export default function MetaAIPage() {
  const [access, setAccess] = useState<Access>('checking');
  const [connection, setConnection] = useState<{ enabled: boolean; provider: string; model: string } | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const approvedScope = useRef<string | null>(null);
  const generation = useRef(0);
  const statusAbort = useRef<AbortController | null>(null);
  const chatAbort = useRef<AbortController | null>(null);
  const selectedProject = useMemo(() => projects.find(project => project.id === projectId), [projects, projectId]);
  const ready = access === 'allowed' && connection?.enabled === true && approvedScope.current === currentAccountScope();

  function clearPrivateState() {
    approvedScope.current = null;
    setBusy(false);
    setError('');
    setConnection(null);
    setProjects([]);
    setProjectId('');
    setMessages([]);
    setInput('');
  }

  function invalidateAndRecheck() {
    // Invalidate the authorization synchronously, before any stale promise or
    // submit handler can access the previously approved account's project data.
    ++generation.current;
    statusAbort.current?.abort();
    chatAbort.current?.abort();
    chatAbort.current = null;
    clearPrivateState();
    setAccess('checking');
    setAttempt(value => value + 1);
  }

  useEffect(() => {
    window.addEventListener(ACCOUNT_SCOPE_EVENT, invalidateAndRecheck);
    return () => {
      window.removeEventListener(ACCOUNT_SCOPE_EVENT, invalidateAndRecheck);
      ++generation.current;
      approvedScope.current = null;
      statusAbort.current?.abort();
      chatAbort.current?.abort();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const scope = currentAccountScope();
    if (scope === 'guest') {
      clearPrivateState();
      setAccess('signed-out');
      return;
    }
    const request = ++generation.current;
    const abort = new AbortController();
    statusAbort.current = abort;
    const isCurrent = () => active && !abort.signal.aborted &&
      request === generation.current && scope === currentAccountScope();
    fetch('/api/auth/admin/ai/status', { credentials: 'same-origin', cache: 'no-store', signal: abort.signal })
      .then(async response => {
        if (!isCurrent()) return;
        if (!response.ok) {
          clearPrivateState();
          setAccess(accessFailure(response.status));
          return;
        }
        const data = await response.json().catch(() => null);
        if (!isCurrent()) return;
        // A 2xx HTML/error fallback is not an authorization grant.
        if (!data || typeof data.enabled !== 'boolean') {
          clearPrivateState();
          setAccess('unavailable');
          return;
        }
        approvedScope.current = scope;
        setConnection({
          enabled: data.enabled,
          model: typeof data.model === 'string' ? data.model : '',
          provider: typeof data.provider === 'string' ? data.provider : '',
        });
        setAccess('allowed');
        setProjects(data.enabled ? loadProjects(scope) : []);
      })
      .catch(() => {
        if (isCurrent()) { clearPrivateState(); setAccess('unavailable'); }
      });
    return () => { active = false; abort.abort(); };
  }, [attempt]);

  useEffect(() => {
    if (messages.length || busy) bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy]);

  function retry() { invalidateAndRecheck(); }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const prompt = input.trim();
    const scope = currentAccountScope();
    if (!prompt || busy || !ready || scope === 'guest' || approvedScope.current !== scope || chatAbort.current) return;
    const request = generation.current;
    const abort = new AbortController();
    chatAbort.current = abort;
    const isCurrent = () => !abort.signal.aborted && request === generation.current &&
      approvedScope.current === scope && currentAccountScope() === scope;
    setInput('');
    setError('');
    const context = selectedProject ? [
      'Project context (read-only; do not assume you can edit the actual project):',
      'Name: ' + selectedProject.name,
      'Type: ' + String(selectedProject.type || 'unspecified'),
      'Files:',
      ...Object.entries(selectedProject.files || {}).slice(0, 30).map(([name, content]) => '\n--- ' + name + ' ---\n' + String(content).slice(0, 12000)),
    ].join('\n').slice(0, Math.max(0, 12000 - prompt.length - 2)) : '';
    // Match the legacy endpoint's 24-message and 12,000-character limits.
    const next = [...messages, { role: 'user' as const, content: prompt }];
    const requestMessages = [...messages.slice(-22).map(message => ({ ...message, content: message.content.slice(0, 12000) })),
      { role: 'user', content: context ? prompt + '\n\n' + context : prompt }];
    setMessages(next);
    setBusy(true);
    try {
      const response = await fetch('/api/auth/admin/ai/chat', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: abort.signal,
        headers: { 'content-type': 'application/json', 'X-Meta-CSRF': '1' },
        body: JSON.stringify({ messages: requestMessages }),
      });
      if (!isCurrent()) return;
      if (response.status === 401 || response.status === 403 || response.status >= 500) {
        clearPrivateState();
        setAccess(accessFailure(response.status));
        return;
      }
      const data = await response.json().catch(() => null);
      if (!isCurrent()) return;
      if (!response.ok || typeof data?.answer !== 'string' || !data.answer.trim()) {
        throw new Error(response.status === 429 ? 'Too many requests. Wait a moment and try again.' : 'The AI service could not answer this request. Please try again.');
      }
      setMessages(current => [...current, { role: 'assistant', content: data.answer }]);
    } catch (err) {
      if (!isCurrent()) return;
      setError(err instanceof Error && err.message !== 'Failed to fetch' ? err.message : 'The AI service could not be reached. Please try again.');
      setInput(prompt);
      setMessages(messages);
    } finally {
      if (chatAbort.current === abort) chatAbort.current = null;
      if (isCurrent()) setBusy(false);
    }
  }

  const statusTitle = access === 'checking' ? 'Checking availability'
    : access === 'signed-out' ? 'Sign in required'
    : access === 'denied' ? 'Access restricted'
    : 'Meta AI is temporarily unavailable';
  const statusDetail = access === 'checking' ? 'Verifying service availability and account access.'
    : access === 'signed-out' ? 'Sign in again to verify your access.'
    : access === 'denied' ? 'This feature is restricted to authorized accounts.'
    : 'The AI service is not connected right now. Your projects and learning progress are unaffected.';

  return <main className="meta-ai-page page-container">
    <Link href="/projects" className="meta-ai-back"><ArrowLeft size={17} aria-hidden="true" /> Back to projects</Link>
    <section className="meta-ai-hero">
      <span className="meta-ai-icon"><Bot size={30} strokeWidth={1.8} aria-hidden="true" /></span>
      <div>
        <p className="section-kicker">Project workspace</p>
        <h1>Meta AI</h1>
        <p>Ask questions, explore code and get help with your projects.</p>
      </div>
    </section>

    {!ready && <section className="meta-ai-surface meta-ai-status" aria-live="polite">
      <span className="meta-ai-status-icon">{access === 'checking' ? <LoaderCircle className="meta-ai-spinner" aria-hidden="true" /> : access === 'denied' || access === 'signed-out' ? <LockKeyhole aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}</span>
      <h2>{statusTitle}</h2>
      <p>{statusDetail}</p>
      {access === 'signed-out' ? <Link href="/sign-in?next=%2Fai" className="button-primary">Sign in</Link> : access !== 'checking' && access !== 'denied' && <button type="button" className="button-primary" onClick={retry}>Check again</button>}
      {access !== 'checking' && <Link href="/projects" className="meta-ai-back">Return to projects <ArrowLeft size={15} aria-hidden="true" /></Link>}
    </section>}

    {ready && <section className="meta-ai-surface meta-ai-chat">
      <div className="meta-ai-connection" role="status"><Sparkles size={16} aria-hidden="true" /> Connected{connection.provider ? ' to ' + connection.provider : ''}{connection.model ? ' · ' + connection.model : ''}</div>
      <label className="meta-ai-project-label" htmlFor="meta-ai-project">Project context <span>Optional</span></label>
      <select id="meta-ai-project" className="meta-ai-field" value={projectId} onChange={event => setProjectId(event.target.value)} disabled={busy}>
        <option value="">Chat without a project</option>
        {projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
      </select>
      {selectedProject && <p className="meta-ai-note">The configured model provider will receive up to the supported amount of the selected project's locally saved files when you send a message. It will not modify the project automatically.</p>}
      <div className="meta-ai-log" role="log" aria-live="polite" aria-label="AI conversation">
        {!messages.length && <div className="meta-ai-empty"><Bot size={36} strokeWidth={1.6} aria-hidden="true" /><h2>What are you building?</h2><p>Ask for coding help, debugging advice, or an explanation of your project.</p></div>}
        {messages.map((message, index) => <div key={index} className={`meta-ai-message meta-ai-message-${message.role}`}><strong>{message.role === 'user' ? 'You' : 'Meta AI'}</strong><div>{message.content}</div></div>)}
        {busy && <p className="meta-ai-thinking"><LoaderCircle size={16} className="meta-ai-spinner" aria-hidden="true" /> Meta AI is thinking…</p>}
        <div ref={bottomRef} />
      </div>
      {error && <p role="alert" className="meta-ai-error">{error}</p>}
      <form className="meta-ai-compose" onSubmit={sendMessage}>
        <textarea aria-label="Message Meta AI" className="meta-ai-field" value={input} onChange={event => setInput(event.target.value)} maxLength={8000} rows={3} placeholder="Ask Meta AI to explain, debug, or help build something…" disabled={busy} />
        <button type="submit" className="button-primary" disabled={busy || !input.trim()} aria-label="Send message"><Send size={17} aria-hidden="true" /> Send</button>
      </form>
      <p className="meta-ai-note">Conversation history stays in this page session. Never include API keys, passwords or other sensitive information in a message or selected project.</p>
    </section>}
  </main>;
}
