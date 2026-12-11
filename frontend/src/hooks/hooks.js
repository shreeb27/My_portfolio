import { useEffect, useRef, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme-v2', theme); } catch { /* storage may be blocked */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1e2821' : '#F7F8F2');
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

export function useTyping(words, { speed = 70, pause = 1500 } = {}) {
  const [text, setText] = useState('');
  const state = useRef({ w: 0, i: 0, del: false });
  useEffect(() => {
    let t;
    const tick = () => {
      const s = state.current;
      const word = words[s.w];
      s.i += s.del ? -1 : 1;
      setText(word.slice(0, s.i));
      let delay = s.del ? speed / 2 : speed;
      if (!s.del && s.i === word.length) { s.del = true; delay = pause; }
      else if (s.del && s.i === 0) { s.del = false; s.w = (s.w + 1) % words.length; delay = 300; }
      t = setTimeout(tick, delay);
    };
    t = setTimeout(tick, 400);
    return () => clearTimeout(t);
  }, [words, speed, pause]);
  return text;
}

export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

export function useScrolled(offset = 12) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > offset);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [offset]);
  return scrolled;
}
