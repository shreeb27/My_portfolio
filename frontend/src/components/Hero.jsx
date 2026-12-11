import { FiArrowRight, FiDownload, FiGithub, FiLinkedin } from 'react-icons/fi';
import { profile } from '../data/profile.js';
import { useTyping } from '../hooks/hooks.js';

export default function Hero() {
  const typed = useTyping(profile.roles);
  return (
    <section id="home" className="hero">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="pill"><span className="dot" /> Open to entry-level opportunities</span>
          <p className="hello">Hi, I'm</p>
          <h1>{profile.name}</h1>
          <p className="typing" aria-label={profile.title}>
            <span className="grad">{typed}</span><span className="caret" aria-hidden="true" />
          </p>
          <p className="lead">{profile.intro}</p>
          <div className="btn-row">
            <a className="btn btn-primary" href={profile.resume} download="Sripriya_B_Resume.pdf"><FiDownload /> Download Resume</a>
            <a className="btn btn-ghost" href="#projects">View Projects <FiArrowRight /></a>
          </div>
          <div className="socials">
            <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="avatar-ring">
            <img src={profile.image} alt={`Portrait of ${profile.name}`} width="400" height="400" />
          </div>
          <div className="float-chip chip-a">Python</div>
          <div className="float-chip chip-b">MySQL</div>
        </div>
      </div>
    </section>
  );
}
