import { profile } from '../data/profile.js';
import { skillCategories } from '../data/skills.js';
import { projects } from '../data/projects.js';
import { education } from '../data/education.js';
import { certifications, achievements } from '../data/certifications.js';

// Describes the admin form for each section.
// Field types: text | textarea | lines (one item per line) | pairs ("a | b" per line) | image | file | checkbox
export const SECTIONS = [
  {
    key: 'profile', label: 'Profile & Links', kind: 'object', defaults: profile,
    fields: [
      { key: 'name', label: 'Full name' },
      { key: 'title', label: 'Job title' },
      { key: 'roles', label: 'Typing-effect roles', type: 'lines', help: 'One role per line.' },
      { key: 'intro', label: 'Hero introduction', type: 'textarea' },
      { key: 'about', label: 'About me paragraphs', type: 'lines', rows: 8, help: 'One paragraph per line.' },
      { key: 'highlights', label: 'About stats', type: 'pairs', keys: ['label', 'value'], help: 'Format:  Label | Value   (e.g. Projects built | 2)' },
      { key: 'softSkills', label: 'Soft skills', type: 'lines' },
      { key: 'languages', label: 'Languages known', type: 'lines' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'github', label: 'GitHub URL' },
      { key: 'linkedin', label: 'LinkedIn URL' },
      { key: 'image', label: 'Profile photo', type: 'image' },
      { key: 'resume', label: 'Resume (PDF)', type: 'file' },
    ],
  },
  {
    key: 'skills', label: 'Skills', kind: 'list', defaults: skillCategories, itemLabel: 'title',
    blank: { title: '', icon: 'code', items: [] },
    fields: [
      { key: 'title', label: 'Category name' },
      { key: 'icon', label: 'Category icon key', help: 'code, layout, server, database or tools' },
      { key: 'items', label: 'Skills', type: 'pairs', keys: ['name', 'icon'], rows: 5, help: 'Format:  Name | icon   (icons: python, c, html, css, fastapi, mysql, git, github, opencv, react, flask, javascript)' },
    ],
  },
  {
    key: 'projects', label: 'Projects', kind: 'list', defaults: projects, itemLabel: 'title', idFrom: 'title',
    blank: { id: '', title: '', description: '', features: [], tech: [], image: '', github: '', demo: '' },
    fields: [
      { key: 'title', label: 'Project title' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'features', label: 'Key features', type: 'lines', help: 'One feature per line.' },
      { key: 'tech', label: 'Technologies', type: 'lines', help: 'One technology per line.' },
      { key: 'image', label: 'Screenshot', type: 'image' },
      { key: 'github', label: 'GitHub link' },
      { key: 'demo', label: 'Live demo link' },
    ],
  },
  {
    key: 'education', label: 'Education', kind: 'list', defaults: education, itemLabel: 'title',
    blank: { title: '', place: '', period: '', detail: '', current: false },
    fields: [
      { key: 'title', label: 'Qualification' },
      { key: 'place', label: 'Institution' },
      { key: 'period', label: 'Period', help: 'e.g. 2024 – 2027' },
      { key: 'detail', label: 'Score / status', help: 'e.g. 90.5% or Currently pursuing' },
      { key: 'current', label: 'Currently studying here', type: 'checkbox' },
    ],
  },
  {
    key: 'certifications', label: 'Certifications', kind: 'list', defaults: certifications, itemLabel: 'title',
    blank: { title: '', issuer: '', year: '', link: '' },
    fields: [
      { key: 'title', label: 'Certification' },
      { key: 'issuer', label: 'Issuer' },
      { key: 'year', label: 'Year' },
      { key: 'link', label: 'Certificate link (optional)' },
    ],
  },
  {
    key: 'achievements', label: 'Achievements', kind: 'list', defaults: achievements, itemLabel: 'title',
    blank: { title: '', description: '', year: '', link: '' },
    fields: [
      { key: 'title', label: 'Achievement / workshop' },
      { key: 'description', label: 'Short description' },
      { key: 'year', label: 'Year' },
      { key: 'link', label: 'Link (optional)' },
    ],
  },
];
