import { useState } from 'react';
import { FiArrowDown, FiArrowUp, FiPlus, FiRotateCcw, FiSave, FiTrash2 } from 'react-icons/fi';
import { Field } from './fields.jsx';
import { request } from './adminApi.js';

const uid = () => Math.random().toString(36).slice(2, 10);
const clone = (v) => JSON.parse(JSON.stringify(v));
// Removes editor-only keys (those starting with "_") before saving.
const clean = (v) => {
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('_')).map(([k, x]) => [k, clean(x)]));
  return v;
};
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const withUids = (list) => list.map((item) => ({ ...item, _uid: uid() }));

export default function SectionEditor({ section, stored, onSaved }) {
  const isList = section.kind === 'list';
  const start = clone(stored ?? section.defaults);
  const [data, setData] = useState(isList ? withUids(start) : start);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const setValue = (key, value) => setData((d) => ({ ...d, [key]: value }));
  const setItem = (i, key, value) => setData((d) => d.map((it, n) => (n === i ? { ...it, [key]: value } : it)));
  const move = (i, dir) => setData((d) => {
    const j = i + dir;
    if (j < 0 || j >= d.length) return d;
    const copy = [...d];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    return copy;
  });
  const remove = (i) => { if (window.confirm('Delete this item?')) setData((d) => d.filter((_, n) => n !== i)); };
  const add = () => setData((d) => [...d, { ...clone(section.blank), _uid: uid(), _new: true }]);

  const save = async () => {
    setBusy(true); setMsg(null);
    try {
      let payload = clean(data);
      if (section.idFrom) {
        const seen = new Set();
        payload = payload.map((p, i) => {
          let id = p.id || slug(p[section.idFrom]) || `item-${i + 1}`;
          while (seen.has(id)) id = `${id}-${i + 1}`;
          seen.add(id);
          return { ...p, id };
        });
      }
      await request(`/api/admin/content/${section.key}`, { method: 'PUT', body: payload });
      onSaved(section.key, payload);
      setMsg({ ok: true, text: 'Saved. Reload your portfolio to see the changes.' });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!window.confirm('Discard your saved changes for this section and restore the built-in defaults?')) return;
    setBusy(true); setMsg(null);
    try {
      await request(`/api/admin/content/${section.key}`, { method: 'DELETE' });
      onSaved(section.key, undefined);
      const fresh = clone(section.defaults);
      setData(isList ? withUids(fresh) : fresh);
      setMsg({ ok: true, text: 'Restored defaults.' });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="editor">
      <div className="editor-bar">
        <h2>{section.label}</h2>
        <div className="btn-row">
          {isList && <button className="btn btn-ghost btn-sm" onClick={add}><FiPlus /> Add</button>}
          <button className="btn btn-ghost btn-sm" onClick={reset} disabled={busy}><FiRotateCcw /> Reset to defaults</button>
          <button className="btn btn-primary btn-sm" onClick={save} disabled={busy}><FiSave /> {busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>
      {msg && <p className={`status ${msg.ok ? 'success' : 'error'}`} role="status">{msg.text}</p>}

      {!isList && (
        <div className="card form-grid">
          {section.fields.map((f) => <Field key={f.key} field={f} value={data[f.key]} onChange={(v) => setValue(f.key, v)} />)}
        </div>
      )}

      {isList && data.length === 0 && <p className="muted">Nothing here yet. Click “Add” to create the first item.</p>}
      {isList && data.map((item, i) => (
        <details className="card item" key={item._uid} open={!!item._new}>
          <summary>{item[section.itemLabel] || 'New item'}</summary>
          <div className="form-grid">
            {section.fields.map((f) => <Field key={f.key} field={f} value={item[f.key]} onChange={(v) => setItem(i, f.key, v)} />)}
          </div>
          <div className="btn-row item-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} disabled={i === 0}><FiArrowUp /> Up</button>
            <button className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} disabled={i === data.length - 1}><FiArrowDown /> Down</button>
            <button className="btn btn-ghost btn-sm danger" onClick={() => remove(i)}><FiTrash2 /> Delete</button>
          </div>
        </details>
      ))}
    </div>
  );
}
