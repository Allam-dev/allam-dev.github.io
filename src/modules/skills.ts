import type { SkillGroup } from '../types/project';

export function renderSkills(groups: SkillGroup[]): void {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;

  const fragment = document.createDocumentFragment();

  groups.forEach((group) => {
    const card = document.createElement('div');
    card.className = 'skill-group';

    const title = document.createElement('h3');
    title.className = 'skill-group-title';
    title.textContent = group.title;

    const desc = document.createElement('p');
    desc.className = 'skill-group-desc';
    desc.textContent = group.description;

    const tags = document.createElement('div');
    tags.className = 'skill-tags';

    group.items.forEach((item) => {
      const tag = document.createElement('span');
      tag.className = 'skill-tag';
      tag.textContent = item;
      tags.appendChild(tag);
    });

    card.append(title, desc, tags);
    fragment.appendChild(card);
  });

  grid.replaceChildren(fragment);
}
