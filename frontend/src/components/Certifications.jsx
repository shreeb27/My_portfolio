import { FiAward, FiExternalLink, FiStar } from 'react-icons/fi';
import Section from './Section.jsx';
import Reveal from './Reveal.jsx';
import { certifications, achievements } from '../data/certifications.js';

function Item({ icon: Icon, title, sub, link }) {
  const body = (
    <>
      <span className="icon-box"><Icon /></span>
      <div><h3>{title}</h3>{sub && <p className="muted">{sub}</p>}</div>
      {link && <FiExternalLink className="ext" aria-hidden="true" />}
    </>
  );
  return link
    ? <a className="card cert" href={link} target="_blank" rel="noreferrer">{body}</a>
    : <div className="card cert">{body}</div>;
}

export default function Certifications() {
  return (
    <Section id="certifications" eyebrow="Certifications & achievements" title="Continuous learning">
      <div className="grid cert-grid">
        {certifications.map((c, i) => (
          <Reveal key={c.title} delay={i * 80}>
            <Item icon={FiAward} title={c.title} sub={[c.issuer, c.year].filter(Boolean).join(' · ') || 'Certification'} link={c.link} />
          </Reveal>
        ))}
        {achievements.map((a, i) => (
          <Reveal key={a.title} delay={i * 80}>
            <Item icon={FiStar} title={a.title} sub={[a.description, a.year].filter(Boolean).join(' · ')} link={a.link} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
