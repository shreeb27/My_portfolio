import { useId, useRef, useState } from 'react';
import { FiUpload } from 'react-icons/fi';
import { request } from './adminApi.js';
import { withApi } from '../lib/api.js';

const toLines = (text) => text.split('\n').map((s) => s.trim()).filter(Boolean);

// Keeps the raw text locally so you can press Enter freely; reports the cleaned array upward.
function LinesInput({ id, value, rows, onChange }) {
  const [text, setText] = useState((value || []).join('\n'));
  return (
    <textarea id={id} rows={rows || 4} value={text}
      onChange={(e) => { setText(e.target.value); onChange(toLines(e.target.value)); }} />
  );
}

function PairsInput({ id, value, keys, rows, onChange }) {
  const format = (arr) => (arr || []).map((o) => `${o[keys[0]] ?? ''} | ${o[keys[1]] ?? ''}`).join('\n');
  const parse = (t) => toLines(t)
    .map((line) => { const [a, ...rest] = line.split('|'); return { [keys[0]]: a.trim(), [keys[1]]: rest.join('|').trim() }; })
    .filter((o) => o[keys[0]]);
  const [text, setText] = useState(format(value));
  return (
    <textarea id={id} rows={rows || 3} value={text}
      onChange={(e) => { setText(e.target.value); onChange(parse(e.target.value)); }} />
  );
}

function UploadInput({ id, value, accept, isImage, onChange }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file) => {
    if (!file) return;
    setBusy(true); setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const { url } = await request('/api/admin/upload', { method: 'POST', form });
      onChange(url);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="upload">
      {isImage && value && <img className="thumb" src={withApi(value)} alt="Preview" />}
      <div className="upload-row">
        <input id={id} type="text" value={value || ''} placeholder="/uploads/… or https://…" onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => fileRef.current?.click()}>
          <FiUpload /> {busy ? 'Uploading…' : 'Upload'}
        </button>
        <input ref={fileRef} type="file" accept={accept} hidden onChange={(e) => upload(e.target.files[0])} />
      </div>
      {error && <span className="err">{error}</span>}
    </div>
  );
}

export function Field({ field, value, onChange }) {
  const id = useId();
  const { type = 'text', label, help } = field;

  if (type === 'checkbox') {
    return (
      <label className="check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {label}
      </label>
    );
  }
  let input;
  if (type === 'textarea') input = <textarea id={id} rows={field.rows || 4} value={value || ''} onChange={(e) => onChange(e.target.value)} />;
  else if (type === 'lines') input = <LinesInput id={id} value={value} rows={field.rows} onChange={onChange} />;
  else if (type === 'pairs') input = <PairsInput id={id} value={value} keys={field.keys} rows={field.rows} onChange={onChange} />;
  else if (type === 'image') input = <UploadInput id={id} value={value} isImage accept="image/*" onChange={onChange} />;
  else if (type === 'file') input = <UploadInput id={id} value={value} accept="application/pdf" onChange={onChange} />;
  else input = <input id={id} type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} />;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {input}
      {help && <small className="help">{help}</small>}
    </div>
  );
}
