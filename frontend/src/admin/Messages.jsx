import { useEffect, useState } from 'react';
import { FiMail, FiTrash2 } from 'react-icons/fi';
import { request } from './adminApi.js';

export default function Messages() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/api/admin/messages').then(setItems).catch((e) => setError(e.message));
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this message permanently?')) return;
    try {
      await request(`/api/admin/messages/${id}`, { method: 'DELETE' });
      setItems((list) => list.filter((m) => m.id !== id));
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="editor">
      <div className="editor-bar"><h2>Messages</h2></div>
      {error && <p className="status error">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items?.length === 0 && <p className="muted">No messages yet.</p>}
      {items?.map((m) => (
        <article className="card msg" key={m.id}>
          <header>
            <h3>{m.subject}</h3>
            <time className="muted">{new Date(m.created_at.endsWith('Z') || m.created_at.includes('+') ? m.created_at : `${m.created_at}Z`).toLocaleString()}</time>
          </header>
          <p className="muted">From {m.name} · <a href={`mailto:${m.email}`}>{m.email}</a></p>
          <p className="msg-body">{m.message}</p>
          <div className="btn-row">
            <a className="btn btn-primary btn-sm" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}><FiMail /> Reply</a>
            <button className="btn btn-ghost btn-sm danger" onClick={() => remove(m.id)}><FiTrash2 /> Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
