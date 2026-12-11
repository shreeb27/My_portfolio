import { useState } from 'react';
import { FiMail, FiGithub, FiLinkedin, FiPhone, FiSend } from 'react-icons/fi';
import Section from './Section.jsx';
import Reveal from './Reveal.jsx';
import { profile } from '../data/profile.js';

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const empty = { name: '', email: '', subject: '', message: '', website: '' }; // `website` is a honeypot

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name (at least 2 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (v.subject.trim().length < 3) e.subject = 'Subject must be at least 3 characters.';
  if (v.message.trim().length < 10) e.message = 'Message must be at least 10 characters.';
  else if (v.message.length > 2000) e.message = 'Message must be under 2000 characters.';
  return e;
}

export default function Contact() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  const onChange = (ev) => {
    const { name, value } = ev.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setStatus({ type: 'loading', text: 'Sending…' });
    try {
      const res = await fetch(`${API}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message || 'Something went wrong.');
      }
      setStatus({ type: 'success', text: "Thanks! Your message was sent. I'll get back to you soon." });
      setValues(empty);
    } catch (err) {
      setStatus({ type: 'error', text: `${err.message || 'Could not reach the server.'} You can also email me directly at ${profile.email}.` });
    }
  };

  const field = (name, label, props = {}) => (
    <div className={`field ${errors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {props.as === 'textarea'
        ? <textarea id={name} name={name} rows="5" value={values[name]} onChange={onChange} aria-invalid={!!errors[name]} />
        : <input id={name} name={name} type={props.type || 'text'} value={values[name]} onChange={onChange} aria-invalid={!!errors[name]} autoComplete={props.auto} />}
      {errors[name] && <span className="err" role="alert">{errors[name]}</span>}
    </div>
  );

  return (
    <Section id="contact" eyebrow="Contact" title="Let's work together" alt>
      <div className="contact-grid">
        <Reveal className="contact-info">
          <p className="muted">I'm open to entry-level roles and internships. Send a message and I'll reply as soon as I can.</p>
          <a className="card cert" href={`mailto:${profile.email}`}><span className="icon-box"><FiMail /></span><div><h3>Email</h3><p className="muted">{profile.email}</p></div></a>
          <a className="card cert" href={`tel:${profile.phone.replace(/\s/g, '')}`}><span className="icon-box"><FiPhone /></span><div><h3>Phone</h3><p className="muted">{profile.phone}</p></div></a>
          <a className="card cert" href={profile.github} target="_blank" rel="noreferrer"><span className="icon-box"><FiGithub /></span><div><h3>GitHub</h3><p className="muted">View my code</p></div></a>
          <a className="card cert" href={profile.linkedin} target="_blank" rel="noreferrer"><span className="icon-box"><FiLinkedin /></span><div><h3>LinkedIn</h3><p className="muted">Connect with me</p></div></a>
        </Reveal>
        <Reveal delay={120}>
          <form className="card form" onSubmit={onSubmit} noValidate>
            <div className="form-row">
              {field('name', 'Name', { auto: 'name' })}
              {field('email', 'Email', { type: 'email', auto: 'email' })}
            </div>
            {field('subject', 'Subject')}
            {field('message', 'Message', { as: 'textarea' })}
            <input className="hp" name="website" tabIndex="-1" autoComplete="off" value={values.website} onChange={onChange} aria-hidden="true" />
            <button className="btn btn-primary" type="submit" disabled={status.type === 'loading'}>
              <FiSend /> {status.type === 'loading' ? 'Sending…' : 'Send Message'}
            </button>
            {status.text && <p className={`status ${status.type}`} role="status">{status.text}</p>}
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
