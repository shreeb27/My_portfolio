import { useEffect, useState } from 'react';
import { FiExternalLink, FiLock, FiLogOut } from 'react-icons/fi';
import { SECTIONS } from './schemas.js';
import SectionEditor from './SectionEditor.jsx';
import Messages from './Messages.jsx';
import { getToken, login, request, setToken } from './adminApi.js';
import './admin.css';

function Login({ onDone }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await login(password); onDone(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <main className="adm-login">
      <form className="card form" onSubmit={submit}>
        <span className="icon-box"><FiLock /></span>
        <h1>Admin login</h1>
        <div className="field">
          <label htmlFor="pw">Password</label>
          <input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        </div>
        {error && <p className="status error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy || !password}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="muted back" href="/">← Back to portfolio</a>
      </form>
    </main>
  );
}

function Panel({ onLogout }) {
  const [stored, setStored] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(SECTIONS[0].key);

  useEffect(() => {
    request('/api/admin/content').then(setStored).catch((e) => setError(e.message));
  }, []);

  const onSaved = (key, value) => setStored((s) => {
    const next = { ...s };
    if (value === undefined) delete next[key]; else next[key] = value;
    return next;
  });

  const section = SECTIONS.find((s) => s.key === tab);
  return (
    <div className="adm">
      <header className="adm-head">
        <div className="container adm-head-inner">
          <strong>Portfolio admin</strong>
          <div className="btn-row">
            <a className="btn btn-ghost btn-sm" href="/" target="_blank" rel="noreferrer"><FiExternalLink /> View site</a>
            <button className="btn btn-ghost btn-sm" onClick={onLogout}><FiLogOut /> Log out</button>
          </div>
        </div>
      </header>
      <div className="container">
        <nav className="adm-tabs" aria-label="Sections">
          {[...SECTIONS, { key: 'messages', label: 'Messages' }].map((s) => (
            <button key={s.key} className={tab === s.key ? 'active' : ''} onClick={() => setTab(s.key)}>{s.label}</button>
          ))}
        </nav>
        {error && <p className="status error">{error}</p>}
        {tab === 'messages' ? <Messages /> : stored && <SectionEditor key={tab} section={section} stored={stored[tab]} onSaved={onSaved} />}
        {!stored && !error && tab !== 'messages' && <p className="muted">Loading…</p>}
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [authed, setAuthed] = useState(!!getToken());

  useEffect(() => {
    document.title = 'Admin | Portfolio';
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.content = 'noindex,nofollow';
    const out = () => setAuthed(false);
    window.addEventListener('admin-logout', out);
    return () => window.removeEventListener('admin-logout', out);
  }, []);

  const logout = () => { setToken(''); setAuthed(false); };
  return authed ? <Panel onLogout={logout} /> : <Login onDone={() => setAuthed(true)} />;
}
