import { SiPython, SiC, SiHtml5, SiCss, SiFastapi, SiMysql, SiGit, SiGithub, SiOpencv, SiReact, SiFlask, SiJavascript } from 'react-icons/si';
import { FiCode, FiLayout, FiServer, FiDatabase, FiTool } from 'react-icons/fi';

// Add new icons here, then reference the key from data/skills.js
export const iconMap = {
  python: SiPython, c: SiC, html: SiHtml5, css: SiCss, fastapi: SiFastapi, mysql: SiMysql,
  git: SiGit, github: SiGithub, opencv: SiOpencv, react: SiReact, flask: SiFlask, javascript: SiJavascript,
  code: FiCode, layout: FiLayout, server: FiServer, database: FiDatabase, tools: FiTool,
};
export const getIcon = (key) => iconMap[key] || FiCode;
