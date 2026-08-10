/* ─────────────────────────────────────────────────────────────────────────────
   THEME & GAME MODE CONTROLLER (theme.js)
   Nordic Light/Dark Theme Switcher & 3D Flight Mode Launcher
   ───────────────────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
    initThemeSwitcher();
    init3DGameLauncher();
});

function initThemeSwitcher() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const themeIcon = document.getElementById('theme-icon');
    const htmlEl = document.documentElement;

    // Load saved theme preference or system preference
    const savedTheme = localStorage.getItem('nord_theme_mode');
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

    if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
        setTheme('light');
    } else {
        setTheme('dark');
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = htmlEl.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }

    function setTheme(mode) {
        htmlEl.setAttribute('data-theme', mode);
        localStorage.setItem('nord_theme_mode', mode);

        if (themeIcon) {
            if (mode === 'light') {
                themeIcon.className = 'fa-solid fa-moon';
                themeBtn.setAttribute('title', 'Switch to Dark Mode');
            } else {
                themeIcon.className = 'fa-solid fa-sun';
                themeBtn.setAttribute('title', 'Switch to Light Mode');
            }
        }
    }
}

function init3DGameLauncher() {
    const btnLaunch3D = document.getElementById('btn-launch-3d');
    const btnExit3D = document.getElementById('btn-exit-3d');
    const gameContainer = document.getElementById('game-mode-container');

    if (btnLaunch3D && gameContainer) {
        btnLaunch3D.addEventListener('click', (e) => {
            e.preventDefault();
            gameContainer.classList.add('active');
            document.body.classList.add('game-mode-active');

            if (window.startSpaceGame) {
                window.startSpaceGame();
            }
            if (window.showToast) {
                window.showToast('🚀 3D Spaceflight Game Mode Engaged!');
            }
        });
    }

    if (btnExit3D && gameContainer) {
        btnExit3D.addEventListener('click', (e) => {
            e.preventDefault();
            gameContainer.classList.remove('active');
            document.body.classList.remove('game-mode-active');

            if (window.stopSpaceGame) {
                window.stopSpaceGame();
            }
            if (window.showToast) {
                window.showToast('Returned to Standard Portfolio Mode 📄');
            }
        });
    }
}
