import Section from './Section.jsx';
import Reveal from './Reveal.jsx';
import ProjectCard from './ProjectCard.jsx';
import { projects } from '../data/projects.js';

export default function Projects() {
  return (
    <Section id="projects" eyebrow="Projects" title="Things I've built">
      <div className="grid projects-grid">
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={i * 100}><ProjectCard project={p} /></Reveal>
        ))}
      </div>
    </Section>
  );
}
