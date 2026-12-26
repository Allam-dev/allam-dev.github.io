import { icons } from './icons';

export function initNav(): void {
  const nav = document.getElementById('site-nav');
  const toggleBtn = document.getElementById('menu-toggle');
  const menuIcon = document.getElementById('menu-icon');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav .nav-link'));

  if (!nav || !toggleBtn || !menuIcon) return;

  const setOpen = (open: boolean): void => {
    nav.classList.toggle('open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    menuIcon.innerHTML = open ? icons.close : icons.menu;
  };

  setOpen(false);

  toggleBtn.addEventListener('click', () => {
    setOpen(!nav.classList.contains('open'));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Node | null;
    if (nav.classList.contains('open') && target && !nav.contains(target) && !toggleBtn.contains(target)) {
      setOpen(false);
    }
  });

  // Highlight active section while scrolling
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter((el): el is HTMLElement => el !== null);

  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
}
