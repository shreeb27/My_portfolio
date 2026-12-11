import { FiArrowUp } from 'react-icons/fi';
import { useScrolled } from '../hooks/hooks.js';

export default function BackToTop() {
  const show = useScrolled(500);
  return (
    <button className={`to-top ${show ? 'show' : ''}`} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <FiArrowUp />
    </button>
  );
}
