const STORAGE_KEY = 'character-counter:theme';
const LOGO_BY_THEME = {
  dark: '/assets/images/logo-dark-theme.svg',
  light: '/assets/images/logo-light-theme.svg',
};
const ICON_BY_THEME = {
  dark: '/assets/images/icon-sun.svg',   // dark mode shows sun (switch-to-light)
  light: '/assets/images/icon-moon.svg', // light mode shows moon
};

function resolveInitialTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

export function initTheme({ toggleEl, logoEl, iconEl }) {
  let current = resolveInitialTheme();
  apply(current);

  toggleEl.addEventListener('click', () => {
    current = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, current);
    apply(current);
  });

  function apply(theme) {
    document.documentElement.dataset.theme = theme;
    if (logoEl) logoEl.src = LOGO_BY_THEME[theme];
    if (iconEl) iconEl.src = ICON_BY_THEME[theme];
    const next = theme === 'dark' ? 'light' : 'dark';
    toggleEl.setAttribute('aria-label', `Switch to ${next} theme`);
    toggleEl.setAttribute('aria-pressed', String(theme === 'light'));
  }
}
