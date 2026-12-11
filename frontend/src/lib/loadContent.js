import { profile } from '../data/profile.js';
import { skillCategories } from '../data/skills.js';
import { projects } from '../data/projects.js';
import { education } from '../data/education.js';
import { certifications, achievements } from '../data/certifications.js';
import { API, withApi } from './api.js';

const lists = { skills: skillCategories, projects, education, certifications, achievements };

// Overlay content saved in the admin panel on top of the defaults in src/data.
// The data modules are updated in place, so no component needs to change.
export function applyContent(data = {}) {
  if (data.profile && typeof data.profile === 'object') {
    Object.assign(profile, data.profile);
    profile.image = withApi(profile.image);
    profile.resume = withApi(profile.resume);
  }
  Object.entries(lists).forEach(([key, target]) => {
    if (!Array.isArray(data[key])) return;
    const next = key === 'projects' ? data[key].map((p) => ({ ...p, image: withApi(p.image) })) : data[key];
    target.splice(0, target.length, ...next);
  });
}

// Never blocks the site for long: if the API is slow or down, the built-in defaults are used.
export async function loadContent(timeoutMs = 3000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API}/api/content`, { signal: ctrl.signal });
    if (res.ok) applyContent(await res.json());
  } catch {
    /* offline or API unavailable: keep defaults */
  } finally {
    clearTimeout(timer);
  }
}
