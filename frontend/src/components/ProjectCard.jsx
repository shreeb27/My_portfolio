import { FiExternalLink, FiGithub, FiCheck } from 'react-icons/fi';
import { profile } from '../data/profile.js';

export default function ProjectCard({ project }) {
  const { title, description, features, tech, image, github, demo } = project;
  return (
    <article className="card project-card">
      <div className="shot">
        {image ? (
          <img src={image} alt={`${title} screenshot`} loading="lazy" />
        ) : (
          <div className="shot-ph" aria-hidden="true">
            <div className="shot-bar"><i /><i /><i /></div>
            <span>{title}</span>
          </div>
        )}
      </div>
      <div className="project-body">
        <h3>{title}</h3>
        <p className="muted">{description}</p>
        <ul className="features">
          {features.map((f) => <li key={f}><FiCheck aria-hidden="true" /> {f}</li>)}
        </ul>
        <div className="tags">{tech.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
        <div className="btn-row">
          <a className="btn btn-sm btn-ghost" href={github || profile.github} target="_blank" rel="noreferrer"><FiGithub /> {github ? 'Code' : 'GitHub'}</a>
          {demo ? (
            <a className="btn btn-sm btn-primary" href={demo} target="_blank" rel="noreferrer"><FiExternalLink /> Live Demo</a>
          ) : (
            <button className="btn btn-sm btn-ghost" disabled title="Demo link not added yet"><FiExternalLink /> Demo coming soon</button>
          )}
        </div>
      </div>
    </article>
  );
}
