/**
 * ARQUIVO JAVASCRIPT PÚBLICO
 * Responsável por funcionalidades interativas do site:
 * - Animação de splash screen na primeira visita
 * - Alternância de tema claro/escuro com persistência em localStorage
 * - Abertura/fechamento do menu de navegação mobile
 * - Toggle da barra lateral do admin
 * - Confirmação de ações destrutivas (deletar, etc)
 * - Auto-hide de mensagens flash após 5 segundos
 */

// ===== SPLASH SCREEN (Tela de Abertura) =====
// Seleciona o elemento da splash screen que é mostrado na primeira visita.
const introSplash = document.querySelector('[data-intro-splash]');

if (introSplash) {
  // Função para remover a splash screen do DOM.
  const removeIntroSplash = () => introSplash.remove();

  // Se o usuário já viu a splash (marcada em sessionStorage), remove imediatamente.
  if (document.documentElement.classList.contains('intro-seen')) {
    removeIntroSplash();
  } else {
    // Marca que o usuário viu a splash nesta sessão.
    try {
      sessionStorage.setItem('manvielleIntroSeen', 'true');
    } catch (error) {}

    // Remove a splash após 1.5 segundos de animação.
    window.setTimeout(removeIntroSplash, 1500);
  }
}

// ===== ALTERNÂNCIA DE TEMA (Claro/Escuro) =====
// Seleciona os botões e labels de tema.
const themeToggle = document.querySelector('[data-theme-toggle]');
const themeLabel = document.querySelector('[data-theme-label]');

if (themeToggle) {
  /**
   * Sincroniza o estado do toggle com o tema atual.
   * Atualiza o atributo aria-pressed e o texto do label.
   */
  const syncThemeToggle = () => {
    const isDark = document.documentElement.classList.contains('theme-dark');

    // Define aria-pressed para acessibilidade.
    themeToggle.setAttribute('aria-pressed', String(isDark));

    // Atualiza o texto do label.
    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Claro' : 'Escuro';
    }
  };

  // Sincroniza estado inicial.
  syncThemeToggle();

  // Listener para mudança de tema.
  themeToggle.addEventListener('click', () => {
    // Alterna a classe de tema escuro no elemento raiz.
    const isDark = !document.documentElement.classList.contains('theme-dark');

    document.documentElement.classList.toggle('theme-dark', isDark);

    // Persiste a escolha do tema em localStorage.
    try {
      localStorage.setItem('manvielleTheme', isDark ? 'dark' : 'light');
    } catch (error) {}

    // Sincroniza o estado do toggle.
    syncThemeToggle();
  });
}

// ===== MENU DE NAVEGAÇÃO MOBILE =====
// Seleciona elementos do menu mobile.
const publicToggle = document.querySelector('[data-nav-toggle]');
const publicMenu = document.querySelector('[data-nav-menu]');
const publicBackdrop = document.querySelector('[data-nav-backdrop]');

if (publicToggle && publicMenu) {
  const setPublicMenuState = (isOpen) => {
    // Alterna a classe is-open no menu e toggle.
    publicMenu.classList.toggle('is-open', isOpen);
    publicToggle.classList.toggle('is-open', isOpen);
    
    // Atualiza aria-expanded para acessibilidade.
    publicToggle.setAttribute('aria-expanded', String(isOpen));
    
    // Adiciona/remove classe no body para evitar scroll quando menu está aberto.
    document.body.classList.toggle('menu-open', isOpen);
  };

  // Listener: clicar no toggle abre/fecha o menu.
  publicToggle.addEventListener('click', () => {
    setPublicMenuState(!publicMenu.classList.contains('is-open'));
  });

  // Listener: clicar em um link do menu fecha o menu.
  publicMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setPublicMenuState(false));
  });

  // Listener: clicar no backdrop (fundo escuro) fecha o menu.
  if (publicBackdrop) {
    publicBackdrop.addEventListener('click', () => setPublicMenuState(false));
  }

  // Listener: pressionar Escape fecha o menu.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setPublicMenuState(false);
    }
  });
}

// ===== BARRA LATERAL DO ADMIN =====
// Seleciona elementos da sidebar do painel administrativo.
const adminToggle = document.querySelector('[data-admin-toggle]');
const adminSidebar = document.querySelector('[data-admin-sidebar]');

if (adminToggle && adminSidebar) {
  // Listener: clicar no toggle abre/fecha a sidebar.
  adminToggle.addEventListener('click', () => {
    adminSidebar.classList.toggle('is-open');
  });
}

// ===== CONFIRMAÇÃO DE AÇÕES DESTRUTIVAS =====
// Seleciona todos os formulários que requerem confirmação.
document.querySelectorAll('[data-confirm]').forEach((form) => {
  // Listener: ao submeter o formulário, pede confirmação ao usuário.
  form.addEventListener('submit', (event) => {
    // Obtém a mensagem de confirmação customizada ou usa padrão.
    const message = form.getAttribute('data-confirm') || 'Confirmar ação?';

    // Se o usuário não confirmar, cancela a submissão.
    if (!window.confirm(message)) {
      event.preventDefault();
    }
  });
});

// ===== AUTO-HIDE DE MENSAGENS FLASH =====
// Remove visibilidade das mensagens flash após 5 segundos.
window.setTimeout(() => {
  document.querySelectorAll('.flash').forEach((flash) => {
    // Adiciona a classe is-hiding que desaparece com CSS transition.
    flash.classList.add('is-hiding');
  });
}, 5000);

const revealElements = document.querySelectorAll(
  '.section, .item-card, .service-card, .values-grid article, .feature-list div, .stat-card, .admin-section'
);

document.documentElement.classList.add('js-reveal-enabled');

const revealElement = (element) => {
  element.classList.add('reveal-in');
};

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealElement(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.04
  });

  revealElements.forEach((element) => {
    element.classList.add('reveal-ready');
    observer.observe(element);
  });

  window.setTimeout(() => {
    revealElements.forEach((element) => {
      if (!element.classList.contains('reveal-in')) {
        revealElement(element);
        observer.unobserve(element);
      }
    });
  }, 1400);
} else {
  revealElements.forEach((element) => {
    revealElement(element);
  });
}
