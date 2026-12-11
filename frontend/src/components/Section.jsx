import Reveal from './Reveal.jsx';

export default function Section({ id, eyebrow, title, children, alt = false }) {
  return (
    <section id={id} className={`section ${alt ? 'section-alt' : ''}`}>
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
