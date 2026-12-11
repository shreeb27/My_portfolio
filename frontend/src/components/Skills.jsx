import Section from './Section.jsx';
import Reveal from './Reveal.jsx';
import { skillCategories } from '../data/skills.js';
import { getIcon } from './iconMap.js';

export default function Skills() {
  return (
    <Section id="skills" eyebrow="Technical skills" title="Tools and technologies I work with" alt>
      <div className="grid skills-grid">
        {skillCategories.map((cat, i) => {
          const CatIcon = getIcon(cat.icon);
          return (
            <Reveal key={cat.title} delay={i * 80} className="card skill-card">
              <div className="skill-head"><span className="icon-box"><CatIcon /></span><h3>{cat.title}</h3></div>
              <ul className="skill-list">
                {cat.items.map((item) => {
                  const Icon = getIcon(item.icon);
                  return <li key={item.name}><Icon aria-hidden="true" /> {item.name}</li>;
                })}
              </ul>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
