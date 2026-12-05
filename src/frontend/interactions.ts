const HERO_ROLE_PHRASES = [
  'ICT Educator.',
  'IT Manager.',
  'Full-Stack Developer.',
  'Educational Technology Innovator.',
  'STEM Teacher.',
  'Digital Transformation Enthusiast.'
];

export function showToast(
  message: string,
  variant: 'success' | 'error' | 'info' = 'info'
): void {
  const existing = document.getElementById('portfolio-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'portfolio-toast';
  toast.className = `portfolio-toast toast-${variant}`;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  const iconClass =
    variant === 'success'
      ? 'fa-solid fa-circle-check'
      : variant === 'error'
      ? 'fa-solid fa-circle-exclamation'
      : 'fa-solid fa-sparkles';

  toast.innerHTML = `<i class="${iconClass}"></i><span></span>`;
  const span = toast.querySelector('span');
  if (span) span.textContent = message;

  document.body.appendChild(toast);
  window.requestAnimationFrame(() => toast.classList.add('visible'));

  window.setTimeout(() => {
    toast.classList.remove('visible');
    window.setTimeout(() => toast.remove(), 320);
  }, 3600);
}

export function initScrollProgressBar(): void {
  if (document.getElementById('scroll-progress-bar')) return;

  const bar = document.createElement('div');
  bar.id = 'scroll-progress-bar';
  bar.className = 'scroll-progress-bar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  const update = (): void => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollHeight) * 100)) : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

export function initTypingRoles(): void {
  const target = document.getElementById('hero-typing-role');
  if (!target) return;

  const reducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.body.classList.contains('no-animations');

  if (reducedMotion) {
    target.textContent = HERO_ROLE_PHRASES[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = HERO_ROLE_PHRASES[0].length;
  let deleting = false;
  target.textContent = HERO_ROLE_PHRASES[0];

  const tick = (): void => {
    if (document.body.classList.contains('no-animations')) {
      target.textContent = HERO_ROLE_PHRASES[0];
      return;
    }

    const currentPhrase = HERO_ROLE_PHRASES[phraseIndex];

    if (!deleting) {
      if (charIndex < currentPhrase.length) {
        charIndex += 1;
        target.textContent = currentPhrase.slice(0, charIndex);
        window.setTimeout(tick, 55);
      } else {
        deleting = true;
        window.setTimeout(tick, 1800);
      }
    } else if (charIndex > 0) {
      charIndex -= 1;
      target.textContent = currentPhrase.slice(0, charIndex);
      window.setTimeout(tick, 32);
    } else {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % HERO_ROLE_PHRASES.length;
      window.setTimeout(tick, 260);
    }
  };

  window.setTimeout(() => {
    deleting = true;
    tick();
  }, 2100);
}

export function initSubtleParallax(): void {
  const reducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.body.classList.contains('no-animations');
  if (reducedMotion) return;

  let ticking = false;
  const onScroll = (): void => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const offset = Math.min(48, window.scrollY * 0.045);
      document.documentElement.style.setProperty('--bg-parallax-y', `${offset.toFixed(1)}px`);
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

export function initCopyButtons(): void {
  document.addEventListener('click', async (event) => {
    const trigger = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-copy]');
    if (!trigger) return;
    const text = trigger.getAttribute('data-copy');
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied to clipboard: ${text}`, 'success');
    } catch {
      showToast('Unable to copy automatically — please copy manually.', 'error');
    }
  });
}

export function initExpandableBio(): void {
  document.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-bio-toggle]');
    if (!btn) return;
    const targetId = btn.getAttribute('data-bio-toggle');
    if (!targetId) return;

    const panel = document.getElementById(targetId);
    if (!panel) return;

    const expanded = panel.classList.toggle('expanded');
    btn.setAttribute('aria-expanded', String(expanded));
    btn.innerHTML = expanded
      ? '<i class="fa-solid fa-chevron-up"></i> Show Less Biography'
      : '<i class="fa-solid fa-chevron-down"></i> Read Full Biography &amp; Philosophy';
  });
}

export function initBackToTop(): void {
  if (document.querySelector('.back-to-top')) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.title = 'Back to top';
  btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  document.body.appendChild(btn);

  const toggleVisibility = (): void => {
    btn.classList.toggle('visible', window.scrollY > 360);
  };

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

export function initScrollReveal(root: ParentNode = document): void {
  const targets = root.querySelectorAll<HTMLElement>(
    '.card, .timeline-item, .impact-stat, .bible-card, .project-card, .g-item'
  );
  if (targets.length === 0) return;

  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.body.classList.contains('no-animations');

  if (reduced) {
    targets.forEach((el) => {
      el.classList.remove('reveal');
      el.classList.add('in-view');
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
  );

  targets.forEach((el, idx) => {
    if (el.classList.contains('in-view')) return;
    el.style.transitionDelay = `${Math.min((idx % 6) * 55, 275)}ms`;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      el.classList.add('in-view');
    } else {
      el.classList.add('reveal');
      observer.observe(el);
    }
  });
}

export function animateCounterElement(el: HTMLElement, targetText?: string): void {
  const raw = (targetText ?? el.textContent ?? '').trim();
  const match = raw.match(/^(\d+)(\+|%)?$/);
  if (!match) {
    el.textContent = raw;
    return;
  }

  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.body.classList.contains('no-animations');
  if (reduced) {
    el.textContent = raw;
    return;
  }

  const targetNum = parseInt(match[1], 10);
  const suffix = match[2] || '';
  const duration = 900;
  const start = performance.now();

  const step = (now: number): void => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${Math.round(targetNum * eased)}${suffix}`;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.textContent = raw;
    }
  };

  window.requestAnimationFrame(step);
}

export function initAnimatedCounters(): void {
  const stats = document.querySelectorAll<HTMLElement>('.impact-stat-value');
  if (stats.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounterElement(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.35 }
  );

  stats.forEach((el) => observer.observe(el));
}
