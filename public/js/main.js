const introSplash = document.querySelector('[data-intro-splash]');

if (introSplash) {
  const removeIntroSplash = () => introSplash.remove();

  if (document.documentElement.classList.contains('intro-seen')) {
    removeIntroSplash();
  } else {
    try {
      sessionStorage.setItem('manvielleIntroSeen', 'true');
    } catch (error) {}

    window.setTimeout(removeIntroSplash, 1500);
  }
}

const themeToggle = document.querySelector('[data-theme-toggle]');
const themeLabel = document.querySelector('[data-theme-label]');

if (themeToggle) {
  const syncThemeToggle = () => {
    const isDark = document.documentElement.classList.contains('theme-dark');

    themeToggle.setAttribute('aria-pressed', String(isDark));

    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Claro' : 'Escuro';
    }
  };

  syncThemeToggle();

  themeToggle.addEventListener('click', () => {
    const isDark = !document.documentElement.classList.contains('theme-dark');

    document.documentElement.classList.toggle('theme-dark', isDark);

    try {
      localStorage.setItem('manvielleTheme', isDark ? 'dark' : 'light');
    } catch (error) {}

    syncThemeToggle();
  });
}

const publicToggle = document.querySelector('[data-nav-toggle]');
const publicMenu = document.querySelector('[data-nav-menu]');
const publicBackdrop = document.querySelector('[data-nav-backdrop]');

if (publicToggle && publicMenu) {
  const setPublicMenuState = (isOpen) => {
    publicMenu.classList.toggle('is-open', isOpen);
    publicToggle.classList.toggle('is-open', isOpen);
    publicToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('menu-open', isOpen);
  };

  publicToggle.addEventListener('click', () => {
    setPublicMenuState(!publicMenu.classList.contains('is-open'));
  });

  publicMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setPublicMenuState(false));
  });

  if (publicBackdrop) {
    publicBackdrop.addEventListener('click', () => setPublicMenuState(false));
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setPublicMenuState(false);
    }
  });
}

const adminToggle = document.querySelector('[data-admin-toggle]');
const adminSidebar = document.querySelector('[data-admin-sidebar]');

if (adminToggle && adminSidebar) {
  adminToggle.addEventListener('click', () => {
    adminSidebar.classList.toggle('is-open');
  });
}

document.querySelectorAll('[data-confirm]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    const message = form.getAttribute('data-confirm') || 'Confirmar ação?';

    if (!window.confirm(message)) {
      event.preventDefault();
    }
  });
});

window.setTimeout(() => {
  document.querySelectorAll('.flash').forEach((flash) => {
    flash.classList.add('is-hiding');
  });
}, 5000);

const revealElements = document.querySelectorAll(
  '.section, .item-card, .service-card, .values-grid article, .feature-list div, .stat-card, .admin-section'
);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-in');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach((element) => {
    element.classList.add('reveal-ready');
    observer.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add('reveal-in');
  });
}
