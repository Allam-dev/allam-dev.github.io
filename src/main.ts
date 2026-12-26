import projectsData from './data/projects.json';
import { skillGroups } from './data/profile';
import type { ProjectItem } from './types/project';
import { initTheme } from './modules/theme';
import { initNav } from './modules/nav';
import { renderProjects } from './modules/projects';
import { renderSkills } from './modules/skills';
import { initContactForm, renderContactChannels, renderHeroSocials } from './modules/contact';

function updateFooterYear(): void {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

initTheme();
initNav();
renderHeroSocials();
renderProjects(projectsData as ProjectItem[]);
renderSkills(skillGroups);
renderContactChannels();
initContactForm();
updateFooterYear();
