import Section from './Section.jsx';
import Reveal from './Reveal.jsx';
import { profile } from '../data/profile.js';

export default function About() {
  return (
    <Section id="about" eyebrow="About me" title="Building real-world applications, one problem at a time">
      <div className="about-grid">
        <Reveal className="about-text">
          {profile.about.map((p) => <p key={p}>{p}</p>)}
        </Reveal>
        <Reveal delay={120} className="about-side">
          <div className="stat-row">
            {profile.highlights.map((h) => (
              <div className="stat" key={h.label}><strong>{h.value}</strong><span>{h.label}</span></div>
            ))}
          </div>
          <div className="card">
            <h3>Soft skills</h3>
            <div className="tags">{profile.softSkills.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
            <h3>Languages</h3>
            <div className="tags">{profile.languages.map((s) => <span className="tag" key={s}>{s}</span>)}</div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
