import Section from './Section.jsx';
import Reveal from './Reveal.jsx';
import { education } from '../data/education.js';

export default function Education() {
  return (
    <Section id="education" eyebrow="Education" title="Academic journey" alt>
      <ol className="timeline">
        {education.map((e, i) => (
          <Reveal as="li" key={e.title} delay={i * 100} className={`t-item ${e.current ? 'current' : ''}`}>
            <span className="t-dot" />
            <div className="card">
              <span className="period">{e.period}</span>
              <h3>{e.title}</h3>
              <p className="muted">{e.place}</p>
              <span className="tag">{e.current ? e.detail : `Score: ${e.detail}`}</span>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
