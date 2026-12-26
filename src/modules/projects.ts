import type { ProjectItem } from '../types/project';
import { icons } from './icons';

function createProjectLink(href: string, label: string, iconSvg: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'project-link';
  link.innerHTML = `${iconSvg}<span></span>`;
  const textSpan = link.querySelector('span');
  if (textSpan) textSpan.textContent = label;
  return link;
}

function buildProjectCard(project: ProjectItem): HTMLElement {
  const article = document.createElement('article');
  article.className = 'project-card';

  const thumb = document.createElement('div');
  thumb.className = 'project-thumb';

  const img = document.createElement('img');
  img.src = project.image;
  img.alt = `${project.name} preview`;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.width = 1200;
  img.height = 675;
  thumb.appendChild(img);

  const body = document.createElement('div');
  body.className = 'project-body';

  const meta = document.createElement('div');
  meta.className = 'project-meta';

  const category = document.createElement('span');
  category.className = 'project-category';
  category.textContent = project.category;

  const platform = document.createElement('span');
  platform.className = 'project-platform';
  platform.textContent = project.platform;

  meta.append(category, platform);

  const title = document.createElement('h3');
  title.className = 'project-title';
  title.textContent = project.name;

  const summary = document.createElement('p');
  summary.className = 'project-summary';
  summary.textContent = project.summary;

  const highlights = document.createElement('ul');
  highlights.className = 'project-highlights';
  project.highlights.forEach((point) => {
    const li = document.createElement('li');
    li.textContent = point;
    highlights.appendChild(li);
  });

  const actions = document.createElement('div');
  actions.className = 'project-actions';

  if (project.links.googlePlay) {
    actions.appendChild(createProjectLink(project.links.googlePlay, 'Google Play', icons.smartphone));
  }
  if (project.links.appStore) {
    actions.appendChild(createProjectLink(project.links.appStore, 'App Store', icons.smartphone));
  }
  if (project.links.website) {
    actions.appendChild(createProjectLink(project.links.website, 'Live Website', icons.globe));
  }
  if (project.links.video) {
    actions.appendChild(createProjectLink(project.links.video, 'Demo Video', icons.play));
  }

  body.append(meta, title, summary, highlights);
  if (actions.childElementCount > 0) {
    body.appendChild(actions);
  }

  article.append(thumb, body);
  return article;
}

export function renderProjects(projects: ProjectItem[]): void {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const fragment = document.createDocumentFragment();
  projects.forEach((project) => {
    fragment.appendChild(buildProjectCard(project));
  });
  grid.replaceChildren(fragment);
}
