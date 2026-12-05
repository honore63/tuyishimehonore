import { mergeCmsGalleryItems } from './gallery';
import { animateCounterElement, initScrollReveal } from './interactions';
import { ProjectDetailShowcase, buildProjectVisualStage } from './projectsModal';
import { extractYouTubeId, initCompactVideoFacades } from './videos';

interface CmsProfile {
  full_name: string;
  headline: string;
  subtitle: string;
  intro: string;
  bio_paragraphs: string[];
  current_title: string;
  current_organization: string;
  current_period: string;
  email: string;
  phone: string;
  location: string;
  github_url: string;
  linkedin_url: string;
  twitter_url: string;
  youtube_ict_url: string;
  youtube_ministry_url: string;
  whatsapp_channel_url: string;
  profile_image_url: string;
  hero_image_url: string;
  cv_file_url: string;
  footer_about: string;
}

interface CmsExperience {
  id: number;
  organization: string;
  job_title: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  location: string;
  summary: string;
  responsibilities: string[];
  achievements: string[];
  logo_url: string;
  image_url: string;
  accent_color: string;
}

interface CmsEducation {
  id: number;
  institution: string;
  degree_title: string;
  period: string;
  status: string;
  description: string;
  highlights: string[];
  certificate_url: string;
  accent_color: string;
}

interface CmsSkill {
  id: number;
  category: string;
  name: string;
  proficiency: number;
  icon: string;
}

interface CmsProject {
  id: number;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  live_url: string;
  github_url: string;
  screenshot_url: string;
  screenshots?: string[];
  video_url: string;
  document_url: string;
  is_featured: boolean;
}

interface CmsCertificate {
  id: number;
  title: string;
  issuer: string;
  category: string;
  issue_period: string;
  description: string;
  file_url: string;
  accent_color: string;
}

interface CmsPublication {
  id: number;
  title: string;
  category: string;
  summary: string;
  body: string;
  external_url: string;
  video_url: string;
  published_date: string;
}

interface CmsMediaItem {
  id: number;
  title: string;
  category: string;
  mime_type: string;
  file_url: string;
  caption?: string;
  album?: string;
  is_featured?: boolean;
}

interface CmsPageSetting {
  slug: string;
  title: string;
  nav_label: string;
  meta_description: string;
  hero_title: string;
  hero_subtitle: string;
  background_image: string;
  overlay_opacity: number;
  is_visible: boolean;
}

interface CmsAppearance {
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  glassBlurPx: number;
  animationsEnabled: boolean;
  showImpactStrip: boolean;
  showPillars: boolean;
  showQuotes: boolean;
  showMilestoneCard: boolean;
  footerCopyright: string;
}

interface CmsContactSettings {
  availabilityText: string;
  heroTitle: string;
  heroSubtitle: string;
  introText: string;
  organizationName: string;
  roleTitle: string;
  locationText: string;
  showContactForm: boolean;
}

interface PublicPortfolioPayload {
  profile: CmsProfile;
  experiences: CmsExperience[];
  education: CmsEducation[];
  skills: CmsSkill[];
  projects: CmsProject[];
  certificates: CmsCertificate[];
  publications: CmsPublication[];
  media?: CmsMediaItem[];
  pages: CmsPageSetting[];
  appearance: CmsAppearance;
  contactSettings?: CmsContactSettings;
}

const projectShowcase = new ProjectDetailShowcase();

function escapeHtml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getApiBaseCandidates(): string[] {
  const bases = [''];
  if (
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port !== '3000'
  ) {
    bases.push('http://localhost:3000');
  }
  return bases;
}

async function fetchPortfolioData(): Promise<PublicPortfolioPayload | null> {
  const qs = window.location.search.includes('preview=draft') ? '?preview=draft' : '';
  for (const base of getApiBaseCandidates()) {
    try {
      const res = await fetch(`${base}/api/portfolio${qs}`, {
        cache: 'no-store',
        credentials: qs ? 'include' : 'same-origin'
      });
      if (res.ok) {
        return (await res.json()) as PublicPortfolioPayload;
      }
    } catch {
      // Try next endpoint
    }
  }
  return null;
}

function trackVisitor(): void {
  const path = window.location.pathname || '/';
  const payload = JSON.stringify({ pagePath: path, referrer: document.referrer || '' });

  for (const base of getApiBaseCandidates()) {
    fetch(`${base}/api/portfolio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true
    }).catch(() => {});
    break;
  }
}

function formatDomainLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function getOrgInitials(org: string): string {
  const words = org
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'HT';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function describeSkillLevel(proficiency: number): string {
  if (proficiency >= 90) return 'Core Mastery';
  if (proficiency >= 80) return 'Advanced Practice';
  return 'Proficient';
}

function applyAppearanceAndPage(data: PublicPortfolioPayload): void {
  const a = data.appearance;
  const root = document.documentElement;

  if (a.primaryColor) root.style.setProperty('--green-dark', a.primaryColor);
  if (a.accentColor) root.style.setProperty('--green-medium', a.accentColor);
  if (typeof a.glassBlurPx === 'number') {
    root.style.setProperty('--glass-blur', `${a.glassBlurPx}px`);
  }

  const userCustomFont = localStorage.getItem('honore-font-type');
  if (!userCustomFont && a.fontFamily) {
    document.body.style.fontFamily = `'${a.fontFamily}', system-ui, sans-serif`;
  }

  document.body.classList.toggle('no-animations', a.animationsEnabled === false);

  const impactStrip = document.querySelector<HTMLElement>('.impact-strip');
  if (impactStrip) impactStrip.style.display = a.showImpactStrip === false ? 'none' : '';

  const pillarsGrid = document.querySelector<HTMLElement>('.pillars-grid');
  if (pillarsGrid) pillarsGrid.style.display = a.showPillars === false ? 'none' : '';

  const quoteBox = document.getElementById('hero-quote-container');
  if (quoteBox) quoteBox.style.display = a.showQuotes === false ? 'none' : '';

  const milestoneSection = document.getElementById('cms-milestone-section');
  if (milestoneSection) {
    milestoneSection.style.display = a.showMilestoneCard === false ? 'none' : '';
  }

  const footerCopy = document.getElementById('cms-footer-copyright');
  if (footerCopy && a.footerCopyright) {
    footerCopy.innerHTML = `${escapeHtml(a.footerCopyright)} &bull; <a href="admin.html" style="color: #6ee7b7; text-decoration: underline;">Admin Portal</a>`;
  }

  const pageSlug = document.body.getAttribute('data-page') || 'index';
  const currentPage = data.pages.find((p) => p.slug === pageSlug);
  if (currentPage) {
    if (currentPage.title) document.title = currentPage.title;
    if (currentPage.meta_description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = currentPage.meta_description;
    }
    if (currentPage.background_image) {
      const bg = currentPage.background_image.trim();
      const resolvedBg =
        bg.startsWith('http') || bg.startsWith('data:') || bg.startsWith('/')
          ? bg
          : `/${bg}`;
      document.body.style.setProperty('--page-bg-image', `url('${resolvedBg}')`);
    }
    if (typeof currentPage.overlay_opacity === 'number') {
      document.body.style.setProperty('--page-overlay-opacity', String(currentPage.overlay_opacity));
    }

    const pageTitleEl = document.querySelector<HTMLElement>('main .section-title');
    if (pageSlug !== 'index' && pageTitleEl && currentPage.hero_title) {
      pageTitleEl.textContent = currentPage.hero_title;
    }
    const pageSubEl = document.querySelector<HTMLElement>('main .section-subtitle');
    if (pageSlug !== 'index' && pageSubEl && currentPage.hero_subtitle) {
      pageSubEl.textContent = currentPage.hero_subtitle;
    }
  }

  const navMap = new Map(data.pages.map((p) => [p.slug === 'index' ? 'index.html' : `${p.slug}.html`, p]));
  document.querySelectorAll<HTMLAnchorElement>('.nav-links a').forEach((link) => {
    const href = link.getAttribute('href') || '';
    const pg = navMap.get(href);
    if (pg) {
      link.textContent = pg.nav_label;
      link.style.display = pg.is_visible ? '' : 'none';
    }
  });
}

function hydrateProfileAndContact(profile: CmsProfile): void {
  if (!profile) return;

  const setText = (id: string, val: string): void => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };

  setText('cms-hero-name', profile.full_name);
  setText('cms-hero-headline', profile.headline);
  setText('cms-hero-intro', profile.intro);
  setText('cms-hero-subtitle', profile.subtitle);
  setText('cms-hero-current-title', profile.current_title);
  setText('cms-hero-current-org', `${profile.current_organization} • ${profile.current_period}`);
  setText('cms-hero-badge', `${profile.current_title} • ${profile.current_organization}`);

  const portrait = document.getElementById('cms-hero-portrait') as HTMLImageElement | null;
  if (portrait && profile.profile_image_url) {
    portrait.src = profile.profile_image_url;
  }

  const cvHeroBtn = document.getElementById('cms-hero-cv-download') as HTMLAnchorElement | null;
  if (cvHeroBtn && profile.cv_file_url) {
    cvHeroBtn.href = profile.cv_file_url;
  }

  const bioContainer = document.getElementById('cms-bio-paragraphs');
  if (bioContainer && Array.isArray(profile.bio_paragraphs) && profile.bio_paragraphs.length > 0) {
    const existingQuotes = Array.from(bioContainer.querySelectorAll('.ministry-quote, .profile-cta'));
    const firstParagraphs = profile.bio_paragraphs.slice(0, 2);
    const extraParagraphs = profile.bio_paragraphs.slice(2);

    const leadHtml = firstParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    const extraHtml =
      extraParagraphs.length > 0
        ? `<div id="cms-bio-expandable" class="bio-expandable">${extraParagraphs
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('')}</div>
           <button type="button" class="bio-toggle-btn" data-bio-toggle="cms-bio-expandable" aria-expanded="false">
             <i class="fa-solid fa-chevron-down"></i> Read Full Biography &amp; Philosophy
           </button>`
        : '';

    bioContainer.innerHTML = `${leadHtml}${extraHtml}`;
    existingQuotes.forEach((node) => bioContainer.appendChild(node));
  }

  // Contact links & location across contact.html and footer
  if (profile.email) {
    document.querySelectorAll<HTMLAnchorElement>('[data-cms-email]').forEach((a) => {
      a.href = `mailto:${profile.email}`;
      if (a.dataset.cmsLabel !== 'preserve') a.textContent = profile.email;
    });
    document.querySelectorAll<HTMLElement>('[data-copy-email]').forEach((btn) => {
      btn.setAttribute('data-copy', profile.email);
    });
  }
  if (profile.phone) {
    const cleanPhone = profile.phone.replace(/\s+/g, '');
    document.querySelectorAll<HTMLAnchorElement>('[data-cms-phone]').forEach((a) => {
      a.href = `tel:${cleanPhone}`;
      if (a.dataset.cmsLabel !== 'preserve') a.textContent = profile.phone;
    });
    document.querySelectorAll<HTMLElement>('[data-copy-phone]').forEach((btn) => {
      btn.setAttribute('data-copy', profile.phone);
    });
  }
  if (profile.location) {
    setText('cms-contact-location', profile.location);
  }

  document.querySelectorAll<HTMLElement>('.brand-desc').forEach((el) => {
    if (profile.footer_about) el.textContent = profile.footer_about;
  });
}

function hydrateContactPageSettings(settings?: CmsContactSettings): void {
  if (!settings) return;
  const setText = (id: string, val: string): void => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };
  setText('contact-hero-title', settings.heroTitle);
  setText('contact-hero-sub', settings.heroSubtitle);
  setText('cms-contact-intro', settings.introText);
  setText('cms-contact-role', settings.roleTitle);
  setText('cms-contact-org', settings.organizationName);
  setText('cms-contact-location', settings.locationText);
  setText('cms-contact-availability', settings.availabilityText);

  const formPanel = document.getElementById('contact-form-panel');
  if (formPanel && settings.showContactForm === false) {
    const form = document.getElementById('contact-form');
    if (form) {
      form.innerHTML =
        '<p class="contact-availability-box" style="margin:0;">Direct form submissions are currently paused. Please reach out directly via email or phone shown on the left.</p>';
    }
  }
}

function hydrateDynamicStats(data: PublicPortfolioPayload): void {
  const yearsCount = Math.max(4, new Date().getFullYear() - 2022);

  const updates: Array<[string, string]> = [
    ['cms-stat-projects', `${data.projects.length}`],
    ['cms-stat-years', `${yearsCount}+`],
    ['cms-stat-skills', `${data.skills.length}`],
    ['cms-stat-certs', `${data.certificates.length}`],
    ['cms-stat-experiences', `${data.experiences.length}`],
    ['cms-hub-exp', `${data.experiences.length}`],
    ['cms-hub-edu', `${data.education.length}`],
    ['cms-hub-skills', `${data.skills.length}`],
    ['cms-hub-certs', `${data.certificates.length}`],
    ['cms-hub-pubs', `${data.publications.length}`]
  ];

  updates.forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = val;
    animateCounterElement(el, val);
  });
}

function hydrateExperiences(experiences: CmsExperience[]): void {
  const rolesContainer = document.getElementById('cms-roles-list');
  if (rolesContainer && experiences.length > 0) {
    rolesContainer.classList.add('exp-timeline');
    rolesContainer.innerHTML = experiences
      .map((exp, idx) => {
        const periodLabel = exp.is_current
          ? `${escapeHtml(exp.start_date)} – Present`
          : `${escapeHtml(exp.start_date)} – ${escapeHtml(exp.end_date)}`;
        const isFirstCurrent = exp.is_current && idx === 0;
        const accent = escapeHtml(exp.accent_color || '#10b981');
        const initials = getOrgInitials(exp.organization);
        const logoHtml = exp.logo_url
          ? `<img src="${escapeHtml(exp.logo_url)}" alt="${escapeHtml(exp.organization)} logo" class="exp-org-logo-img" />`
          : `<span class="exp-org-initials" style="border-color:${accent};color:${accent};">${escapeHtml(initials)}</span>`;

        const responsibilities = (exp.responsibilities || [])
          .map(
            (r) =>
              `<li><i class="fa-solid fa-check-double" style="color: ${accent};"></i><span>${escapeHtml(r)}</span></li>`
          )
          .join('');
        const achievements = (exp.achievements || [])
          .map(
            (a) =>
              `<li><i class="fa-solid fa-award" style="color: #fbbf24;"></i><span>${escapeHtml(a)}</span></li>`
          )
          .join('');

        const detailsId = `exp-details-${exp.id || idx}`;
        const expandedByDefault = idx < 2;

        return `
        <article class="exp-timeline-item ${isFirstCurrent ? 'is-current-primary' : ''}">
          <div class="exp-timeline-node ${exp.is_current ? 'active-node' : ''}" style="--node-accent: ${accent};">
            <span></span>
          </div>
          <div class="role-item card exp-timeline-card ${isFirstCurrent ? 'exp-card-featured' : ''}" style="border-left: 5px solid ${accent} !important;">
            <div class="exp-card-header">
              <div class="exp-org-row">
                ${logoHtml}
                <div>
                  <h3>${escapeHtml(exp.job_title)}</h3>
                  <p class="exp-org-name" style="color: ${accent} !important;">
                    ${escapeHtml(exp.organization)}${exp.location ? ` &bull; ${escapeHtml(exp.location)}` : ''}
                  </p>
                </div>
              </div>
              <div class="exp-badges-col">
                <span class="exp-period-pill ${exp.is_current ? 'current' : ''}">
                  ${exp.is_current ? '<span class="live-dot"></span> ' : ''}${periodLabel}
                </span>
              </div>
            </div>
            <p class="exp-summary">${escapeHtml(exp.summary)}</p>
            ${
              responsibilities || achievements
                ? `<button type="button" class="exp-expand-btn" data-exp-toggle="${detailsId}" aria-expanded="${expandedByDefault}">
                     <i class="fa-solid ${expandedByDefault ? 'fa-chevron-up' : 'fa-chevron-down'}"></i>
                     <span>${expandedByDefault ? 'Hide Key Responsibilities &amp; Impact' : 'View Key Responsibilities &amp; Impact'}</span>
                   </button>
                   <div id="${detailsId}" class="exp-details-panel ${expandedByDefault ? 'open' : ''}">
                     ${responsibilities ? `<ul class="exp-list">${responsibilities}</ul>` : ''}
                     ${achievements ? `<ul class="exp-list exp-achievements">${achievements}</ul>` : ''}
                     ${exp.image_url ? `<img src="${escapeHtml(exp.image_url)}" alt="${escapeHtml(exp.organization)}" class="exp-photo" loading="lazy" />` : ''}
                   </div>`
                : ''
            }
          </div>
        </article>`;
      })
      .join('');

    rolesContainer.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-exp-toggle]');
      if (!btn) return;
      const targetId = btn.getAttribute('data-exp-toggle');
      if (!targetId) return;
      const panel = document.getElementById(targetId);
      if (!panel) return;
      const open = panel.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.innerHTML = `<i class="fa-solid ${open ? 'fa-chevron-up' : 'fa-chevron-down'}"></i>
        <span>${open ? 'Hide Key Responsibilities &amp; Impact' : 'View Key Responsibilities &amp; Impact'}</span>`;
    });

    initScrollReveal(rolesContainer);
  }

  const cvRoles = document.getElementById('cms-cv-roles-list');
  if (cvRoles && experiences.length > 0) {
    cvRoles.innerHTML = experiences
      .map(
        (exp) => `
      <div class="role-item" style="margin-bottom:1.25rem;padding:1.4rem;">
        <h4 style="margin-bottom:0.35rem;">${escapeHtml(exp.job_title)}</h4>
        <div class="role-meta" style="color:#6ee7b7;font-weight:700;font-size:0.86rem;margin-bottom:0.5rem;">
          ${escapeHtml(exp.organization)} | ${escapeHtml(exp.start_date)} – ${
          exp.is_current ? 'Present' : escapeHtml(exp.end_date)
        }
        </div>
        <p style="margin-bottom:0;">${escapeHtml(exp.summary)}</p>
      </div>`
      )
      .join('');
  }
}

function renderProjectCardMarkup(proj: CmsProject, masterIdx: number): string {
  const accentPalette = ['#10b981', '#0ea5e9', '#6366f1', '#f97316', '#06b6d4', '#d97706'];
  const accent = accentPalette[masterIdx % accentPalette.length];
  const domainText = proj.live_url ? formatDomainLabel(proj.live_url) : '';
  const isVideoProject = Boolean(proj.video_url) || proj.category.toLowerCase().includes('media');
  const techs = (proj.technologies || [])
    .slice(0, 4)
    .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
    .join('');
  const visualPreview = buildProjectVisualStage(proj, accent, domainText, masterIdx);

  return `
  <article class="card project-card ${isVideoProject ? 'project-card-video-compact' : ''}" data-project-idx="${masterIdx}" style="border-top-color: ${accent} !important;">
    ${visualPreview}
    <div class="project-card-body">
      <div class="project-card-top">
        <span class="project-category-pill">${escapeHtml(proj.category || 'Project')}</span>
        ${proj.is_featured ? '<span class="featured-badge" style="margin-bottom:0;"><i class="fa-solid fa-star"></i> Featured</span>' : ''}
      </div>
      <h3>${escapeHtml(proj.title)}</h3>
      ${domainText ? `<div class="project-domain"><i class="fa-solid fa-globe"></i> ${escapeHtml(domainText)}</div>` : ''}
      <p>${escapeHtml(proj.description)}</p>
      ${techs ? `<div class="tech-tags">${techs}</div>` : ''}
      <div class="project-card-actions">
        <button type="button" class="btn btn-outline project-detail-btn" data-project-idx="${masterIdx}">
          <i class="fa-solid fa-magnifying-glass-chart"></i> ${isVideoProject ? 'Watch' : 'Preview'}
        </button>
        ${proj.live_url ? `<a href="${escapeHtml(proj.live_url)}" target="_blank" rel="noopener noreferrer" class="btn"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Live</a>` : ''}
        ${proj.github_url ? `<a href="${escapeHtml(proj.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline"><i class="fa-brands fa-github"></i> GitHub</a>` : ''}
      </div>
    </div>
  </article>`;
}

function hydrateHomeProjects(projects: CmsProject[]): void {
  const homeGrid = document.getElementById('cms-home-projects-grid');
  if (!homeGrid || projects.length === 0) return;

  projectShowcase.setProjects(projects);
  const featuredSlice = projects.slice(0, 6);
  homeGrid.innerHTML = featuredSlice
    .map((proj) => renderProjectCardMarkup(proj, projects.indexOf(proj)))
    .join('');

  homeGrid.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('a')) return;
    const card = target.closest<HTMLElement>('[data-project-idx]');
    if (!card) return;
    const idx = Number(card.getAttribute('data-project-idx') || '0');
    projectShowcase.open(idx);
  });

  initScrollReveal(homeGrid);
}

function hydrateProjects(projects: CmsProject[]): void {
  const grid = document.getElementById('cms-projects-grid');
  const filterBar = document.getElementById('cms-project-filters');
  const searchInput = document.getElementById('cms-project-search') as HTMLInputElement | null;
  const countEl = document.getElementById('cms-project-count');
  if (!grid || projects.length === 0) return;

  projectShowcase.setProjects(projects);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category || 'Project')))];
  let activeCategory = 'All';
  let searchQuery = '';

  const renderGrid = (): void => {
    const q = searchQuery.trim().toLowerCase();
    const visible = projects.filter((p) => {
      const catOk = activeCategory === 'All' || (p.category || 'Project') === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const haystack = `${p.title} ${p.category} ${p.description} ${(p.technologies || []).join(' ')} ${p.live_url}`.toLowerCase();
      return haystack.includes(q);
    });

    if (countEl) {
      countEl.textContent = `Showing ${visible.length} of ${projects.length} project${projects.length === 1 ? '' : 's'}`;
    }

    if (visible.length === 0) {
      grid.innerHTML = `
        <div class="card empty-filter-state" style="grid-column: 1 / -1; text-align:center; padding:3rem 1.5rem;">
          <i class="fa-solid fa-magnifying-glass" style="font-size:2rem;color:#6ee7b7;margin-bottom:0.8rem;"></i>
          <h3>No matching projects found</h3>
          <p>Try clearing your search filter or choosing another category.</p>
          <button type="button" id="reset-project-filters" class="btn btn-outline" style="width:fit-content;margin:0 auto;">Show All Projects</button>
        </div>`;
      grid.querySelector('#reset-project-filters')?.addEventListener('click', () => {
        activeCategory = 'All';
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        filterBar?.querySelectorAll('.filter-pill').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-cat') === 'All');
        });
        renderGrid();
      });
      return;
    }

    grid.innerHTML = visible
      .map((proj) => renderProjectCardMarkup(proj, projects.indexOf(proj)))
      .join('');

    initScrollReveal(grid);
  };

  grid.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a')) return;
    const liveBtn = target?.closest<HTMLElement>('.chrome-live-btn');
    if (liveBtn) {
      const idx = parseInt(liveBtn.dataset.projectIdx || '', 10);
      if (!Number.isNaN(idx)) projectShowcase.open(idx, true);
      return;
    }
    const btn = target?.closest<HTMLElement>('.project-detail-btn, .project-preview-media, .project-ui-preview');
    const card = target?.closest<HTMLElement>('[data-project-idx]');
    const triggerEl = btn?.closest<HTMLElement>('[data-project-idx]') ?? card;
    if (!triggerEl) return;
    const idx = parseInt(triggerEl.dataset.projectIdx || '', 10);
    if (!Number.isNaN(idx)) {
      projectShowcase.open(idx, false);
    }
  });

  if (filterBar) {
    filterBar.innerHTML = categories
      .map(
        (cat) =>
          `<button type="button" class="filter-pill ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join('');

    filterBar.addEventListener('click', (event) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('.filter-pill');
      if (!target) return;
      activeCategory = target.dataset.cat || 'All';
      filterBar.querySelectorAll('.filter-pill').forEach((b) => {
        b.classList.toggle('active', b === target);
      });
      renderGrid();
    });
  }

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderGrid();
  });

  renderGrid();
}

function hydrateSkills(skills: CmsSkill[]): void {
  const container = document.getElementById('cms-skills-dashboard');
  const filterBar = document.getElementById('cms-skills-filters');
  if (!container || skills.length === 0) return;

  const categories = ['All', ...Array.from(new Set(skills.map((s) => s.category || 'General')))];
  let activeCategory = 'All';

  const renderSkills = (): void => {
    const visible =
      activeCategory === 'All'
        ? skills
        : skills.filter((s) => (s.category || 'General') === activeCategory);

    container.innerHTML = visible
      .map((s) => {
        const tier = describeSkillLevel(s.proficiency);
        return `
        <div class="skill-bar-card">
          <div class="skill-card-meta">
            <span class="skill-cat-tag">${escapeHtml(s.category)}</span>
            <span class="skill-tier-badge">${escapeHtml(tier)}</span>
          </div>
          <div class="skill-bar-head">
            <span><i class="${escapeHtml(s.icon || 'fa-solid fa-code')}" style="color:#6ee7b7;margin-right:0.35rem;"></i> ${escapeHtml(s.name)}</span>
            <span style="color:#6ee7b7;">${s.proficiency}%</span>
          </div>
          <div class="skill-bar-track">
            <div class="skill-bar-fill" style="width: ${Math.min(100, Math.max(10, s.proficiency))}%;"></div>
          </div>
        </div>`;
      })
      .join('');

    initScrollReveal(container);
  };

  if (filterBar) {
    filterBar.innerHTML = categories
      .map(
        (cat) =>
          `<button type="button" class="filter-pill ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join('');

    filterBar.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('.filter-pill');
      if (!btn) return;
      activeCategory = btn.dataset.cat || 'All';
      filterBar.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderSkills();
    });
  }

  renderSkills();
}

function hydrateEducation(education: CmsEducation[]): void {
  const timeline = document.getElementById('cms-education-timeline');
  if (!timeline || education.length === 0) return;

  timeline.innerHTML = education
    .map((edu) => {
      const certBtn = edu.certificate_url
        ? `<div style="display:flex;gap:0.8rem;flex-wrap:wrap;margin-top:1.2rem;">
            <button type="button" class="btn btn-view preview-btn" data-file="${escapeHtml(edu.certificate_url)}" data-title="${escapeHtml(edu.degree_title)}"><i class="fa-solid fa-eye"></i> Preview Certificate</button>
            <a href="${escapeHtml(edu.certificate_url)}" download class="btn btn-download"><i class="fa-solid fa-download"></i> Download</a>
          </div>`
        : '';
      const highlights = (edu.highlights || [])
        .map((h) => `<span class="skill-pill">${escapeHtml(h)}</span>`)
        .join('');

      return `
      <div class="timeline-item">
        <div class="timeline-content" style="border-left: 5px solid ${escapeHtml(edu.accent_color || '#0ea5e9')};">
          <div class="timeline-date">${escapeHtml(edu.period)} &bull; ${escapeHtml(edu.status)}</div>
          <h3>${escapeHtml(edu.institution)}</h3>
          <p><strong>${escapeHtml(edu.degree_title)}</strong></p>
          <p>${escapeHtml(edu.description)}</p>
          ${highlights ? `<div class="skills-pills">${highlights}</div>` : ''}
          ${certBtn}
        </div>
      </div>`;
    })
    .join('');

  initScrollReveal(timeline);
}

function hydrateCertificates(certificates: CmsCertificate[]): void {
  const grid = document.getElementById('cms-certificates-grid');
  const filterBar = document.getElementById('cms-cert-filters');
  if (!grid || certificates.length === 0) return;

  const categories = ['All', ...Array.from(new Set(certificates.map((c) => c.category || 'Certificate')))];
  let activeCategory = 'All';

  const renderCerts = (): void => {
    const visible =
      activeCategory === 'All'
        ? certificates
        : certificates.filter((c) => (c.category || 'Certificate') === activeCategory);

    grid.innerHTML = visible
      .map(
        (cert) => `
      <div class="card doc-card" style="border-top: 4px solid ${escapeHtml(cert.accent_color || '#10b981')};">
        <div>
          <span class="badge" style="margin-bottom:0.65rem;">${escapeHtml(cert.category)}${cert.issue_period ? ` • ${escapeHtml(cert.issue_period)}` : ''}</span>
          <h3>${escapeHtml(cert.title)}</h3>
          <p style="font-weight:700;color:#6ee7b7 !important;margin-bottom:0.5rem;">${escapeHtml(cert.issuer)}</p>
          <p>${escapeHtml(cert.description)}</p>
        </div>
        ${
          cert.file_url
            ? `<div class="doc-card-actions">
                <button type="button" class="btn btn-view preview-btn" data-file="${escapeHtml(cert.file_url)}" data-title="${escapeHtml(cert.title)}"><i class="fa-solid fa-eye"></i> Preview</button>
                <a class="btn btn-download" href="${escapeHtml(cert.file_url)}" download><i class="fa-solid fa-download"></i> Download</a>
              </div>`
            : ''
        }
      </div>`
      )
      .join('');

    initScrollReveal(grid);
  };

  if (filterBar) {
    filterBar.innerHTML = categories
      .map(
        (cat) =>
          `<button type="button" class="filter-pill ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join('');

    filterBar.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('.filter-pill');
      if (!btn) return;
      activeCategory = btn.dataset.cat || 'All';
      filterBar.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderCerts();
    });
  }

  renderCerts();
}

function hydratePublications(publications: CmsPublication[]): void {
  const grid = document.getElementById('cms-publications-grid');
  if (!grid || publications.length === 0) return;

  const existingTitles = new Set(
    Array.from(grid.querySelectorAll('h4, h3')).map((h) => h.textContent?.trim().toLowerCase() || '')
  );

  publications.forEach((pub) => {
    if (existingTitles.has(pub.title.trim().toLowerCase())) return;
    const card = document.createElement('div');
    card.className = 'card video-card-compact';
    const ytId = extractYouTubeId(pub.video_url || pub.external_url || '');
    const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '';
    const mediaHtml = pub.video_url
      ? `<div class="video-facade compact-thumb" data-video-embed="${escapeHtml(pub.video_url)}" data-video-title="${escapeHtml(pub.title)}">
           ${thumb ? `<img src="${escapeHtml(thumb)}" alt="${escapeHtml(pub.title)}" loading="lazy" />` : ''}
           <span class="video-play-chip"><i class="fa-solid fa-play"></i></span>
         </div>`
      : '';

    card.innerHTML = `
      ${mediaHtml}
      <div class="video-compact-body">
        <span class="video-compact-cat">${escapeHtml(pub.category)}${pub.published_date ? ` • ${escapeHtml(pub.published_date)}` : ''}</span>
        <h4>${escapeHtml(pub.title)}</h4>
        <p>${escapeHtml(pub.summary)}</p>
        ${
          pub.external_url
            ? `<a href="${escapeHtml(pub.external_url)}" target="_blank" rel="noopener noreferrer" class="video-compact-link"><i class="fa-solid fa-arrow-up-right-from-square"></i> Watch / Read</a>`
            : ''
        }
      </div>`;
    grid.prepend(card);
  });

  initCompactVideoFacades(grid);
}

export async function initCmsHydration(): Promise<void> {
  trackVisitor();
  const data = await fetchPortfolioData();
  if (!data) return;

  applyAppearanceAndPage(data);
  hydrateProfileAndContact(data.profile);
  hydrateContactPageSettings(data.contactSettings);
  hydrateDynamicStats(data);
  hydrateExperiences(data.experiences);
  hydrateEducation(data.education);
  hydrateSkills(data.skills);
  hydrateHomeProjects(data.projects);
  hydrateProjects(data.projects);
  hydrateCertificates(data.certificates);
  hydratePublications(data.publications);
  if (Array.isArray(data.media) && data.media.length > 0) {
    mergeCmsGalleryItems(data.media);
  }
}
