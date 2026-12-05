function normalizePageSlug(pathname: string): string {
  const segment = pathname.split('/').filter(Boolean).pop() ?? '';
  if (!segment) return 'index.html';
  return segment.endsWith('.html') ? segment : `${segment}.html`;
}

export function highlightActiveNavLink(): void {
  const currentPage = normalizePageSlug(window.location.pathname);
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.nav-links a');

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href) return;
    if (normalizePageSlug(href) === currentPage) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

export function initMobileMenu(): void {
  const navToggle = document.querySelector<HTMLElement>('.nav-toggle');
  const navLinks = document.querySelector<HTMLElement>('.nav-links');

  if (!navToggle || !navLinks) return;

  const closeMenu = (): void => {
    navToggle.classList.remove('active');
    navLinks.classList.remove('active');
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  navToggle.setAttribute('role', 'button');
  navToggle.setAttribute('tabindex', '0');
  navToggle.setAttribute('aria-expanded', 'false');

  const toggleMenu = (): void => {
    const isOpen = navLinks.classList.toggle('active');
    navToggle.classList.toggle('active', isOpen);
    document.body.classList.toggle('nav-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  };

  navToggle.addEventListener('click', toggleMenu);
  navToggle.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleMenu();
    }
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && navLinks.classList.contains('active')) {
      closeMenu();
    }
  });
}

export function initNavScroll(): void {
  const nav = document.querySelector<HTMLElement>('.nav');
  if (!nav) return;

  const handleScroll = (): void => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}
