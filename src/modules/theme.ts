import { icons } from './icons';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

function getCurrentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors (private mode, disabled storage).
  }

  const toggleBtn = document.getElementById('theme-toggle');
  const iconEl = document.getElementById('theme-icon');
  if (iconEl) {
    iconEl.innerHTML = theme === 'dark' ? icons.sun : icons.moon;
  }
  if (toggleBtn) {
    toggleBtn.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
    );
  }
}

export function initTheme(): void {
  applyTheme(getCurrentTheme());

  const toggleBtn = document.getElementById('theme-toggle');
  toggleBtn?.addEventListener('click', () => {
    const next: Theme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}
