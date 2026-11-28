'use strict';

(() => {
  const script = document.currentScript;
  const root = script?.dataset.siteRoot || './';
  const themeKey = 'cybergec-theme';
  const destinations = [
    ['Home', 'index.html'],
    ['Roadmap', 'roadmap/cgec_roadmap.html'],
    ['Calendar', 'cgec_calendar/cgec_calendar.html'],
    ['Python Course', 'cyber-gec-python-course/cyber-gec-python-course/index.html']
  ];

  function makeGlobalLinks(nav) {
    const links = document.createElement('div');
    links.className = 'site-global-links';
    links.setAttribute('aria-label', 'Site pages');
    const existingPaths = new Set(
      [...nav.querySelectorAll('a[href]')].map(anchor =>
        new URL(anchor.href, window.location.href).pathname
      )
    );
    destinations.forEach(([label, path]) => {
      const link = document.createElement('a');
      link.href = `${root}${path}`;
      const linkPath = new URL(link.href, window.location.href).pathname;
      if (existingPaths.has(linkPath)) return;
      link.textContent = label;
      if (linkPath === window.location.pathname) {
        link.setAttribute('aria-current', 'page');
      }
      links.append(link);
    });
    return links;
  }

  function addThemeToggle(container) {
    if (container.querySelector('.site-theme-toggle, #theme-toggle')) return;
    const button = document.createElement('button');
    button.className = 'site-theme-toggle';
    button.type = 'button';
    button.dataset.siteThemeToggle = '';
    button.setAttribute('aria-pressed', 'false');
    button.textContent = 'Use dark mode';
    container.append(button);
  }

  function setTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    document.querySelectorAll('[data-site-theme-toggle]').forEach(button => {
      button.textContent = isDark ? 'Use light mode' : 'Use dark mode';
      button.setAttribute('aria-pressed', String(isDark));
    });
  }

  document.querySelectorAll('body.site-theme-page nav').forEach(nav => {
    const navRight = nav.querySelector('.nav-right');
    if (!nav.querySelector('.site-global-links')) {
      const links = makeGlobalLinks(nav);
      if (links.childElementCount) nav.insertBefore(links, navRight || null);
    }
    if (navRight) addThemeToggle(navRight);
  });

  const courseTopbar = document.querySelector('.topbar');
  if (courseTopbar && !courseTopbar.querySelector('.site-global-links')) {
    const topbarLinks = document.createElement('nav');
    const links = makeGlobalLinks(topbarLinks);
    if (links.childElementCount) {
      courseTopbar.insertBefore(links, courseTopbar.querySelector('.top-actions'));
    }
  }

  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem(themeKey) || 'light';
  } catch (error) {
    console.warn('Theme preference could not be loaded from browser storage.', error);
  }
  setTheme(savedTheme === 'dark');

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-site-theme-toggle]');
    if (!button) return;
    const isDark = !document.body.classList.contains('dark');
    setTheme(isDark);
    try {
      localStorage.setItem(themeKey, isDark ? 'dark' : 'light');
    } catch (error) {
      console.warn('Theme preference could not be saved to browser storage.', error);
    }
  });
})();
