import { extractYouTubeId } from './videos';

export interface ProjectDetailRecord {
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

function escapeHtml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function getProjectIcon(category: string, title: string): string {
  const hay = `${category} ${title}`.toLowerCase();
  if (hay.includes('academy') || hay.includes('school') || hay.includes('rms') || hay.includes('report')) {
    return 'fa-solid fa-school';
  }
  if (hay.includes('lesson') || hay.includes('teacher') || hay.includes('21st')) {
    return 'fa-solid fa-chalkboard-user';
  }
  if (hay.includes('alumni') || hay.includes('ptr') || hay.includes('community')) {
    return 'fa-solid fa-users';
  }
  if (hay.includes('youtube') || hay.includes('media') || hay.includes('video')) {
    return 'fa-brands fa-youtube';
  }
  return 'fa-solid fa-laptop-code';
}

function buildDomainUiPreviewBody(proj: ProjectDetailRecord, iconClass: string): string {
  const key = `${proj.title} ${proj.live_url} ${proj.category}`.toLowerCase();

  if (key.includes('excelinternationalacademy.ac.rw') || key.includes('official website')) {
    return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-graduation-cap"></i> EIA Kigali</span>
          <span class="ui-screen-links"><em>Academics</em><em>Admissions</em><em>Campus</em></span>
        </div>
        <div class="ui-screen-hero">
          <strong>Cambridge International Education</strong>
          <small>Excel International Academy &bull; Modelling Excellence</small>
        </div>
        <div class="ui-screen-chips">
          <span>Primary &amp; Secondary</span>
          <span>Digital Campus</span>
          <span>Admissions</span>
        </div>
      </div>`;
  }

  if (key.includes('rexcel-eport') || key.includes('report card')) {
    return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-chart-column"></i> EIA Report MIS</span>
          <span class="ui-screen-pill">Cambridge Grading</span>
        </div>
        <div class="ui-screen-kpis">
          <div><small>Reports</small><strong>PDF &amp; Term</strong></div>
          <div><small>Marks</small><strong>Automated</strong></div>
          <div><small>Analytics</small><strong>Class Rank</strong></div>
        </div>
        <div class="ui-screen-bars"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </div>`;
  }

  if (key.includes('rukaramodelschool') || key.includes('rms')) {
    return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-school"></i> RMS MIS Portal</span>
          <span class="ui-screen-pill">Rukara Model School</span>
        </div>
        <div class="ui-screen-kpis">
          <div><small>Module 01</small><strong>Exam Centre</strong></div>
          <div><small>Module 02</small><strong>Digital Library</strong></div>
          <div><small>Module 03</small><strong>CAT &amp; Marks</strong></div>
        </div>
        <div class="ui-screen-chips">
          <span>Student Transcripts</span>
          <span>Report Cards</span>
          <span>Analytics</span>
        </div>
      </div>`;
  }

  if (key.includes('digitallessonplan') || key.includes('lesson plan')) {
    return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-wand-magic-sparkles"></i> AI 5Es Planner</span>
          <span class="ui-screen-pill">REB Aligned</span>
        </div>
        <div class="ui-screen-hero">
          <strong>1-Click Smart Lesson Generator</strong>
          <small>Automated Rwandan Competency-Based 5Es Plans</small>
        </div>
        <div class="ui-screen-chips ui-5es">
          <span>Engage</span><span>Explore</span><span>Explain</span><span>Elaborate</span><span>Evaluate</span>
        </div>
      </div>`;
  }

  if (key.includes('21cta') || key.includes('teacher assistance')) {
    return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-chalkboard-user"></i> 21st CTA Workspace</span>
          <span class="ui-screen-pill">Educator Co-Pilot</span>
        </div>
        <div class="ui-screen-kpis">
          <div><small>Workflow</small><strong>Lesson Aid</strong></div>
          <div><small>Pedagogy</small><strong>STEM Tools</strong></div>
          <div><small>AI Assist</small><strong>Fast Prep</strong></div>
        </div>
        <div class="ui-screen-chips">
          <span>Interactive Prep</span>
          <span>Formative Checks</span>
          <span>21st-Century Skills</span>
        </div>
      </div>`;
  }

  if (key.includes('ptrprogram') || key.includes('alumni')) {
    return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-users"></i> PTR Alumni Rwanda</span>
          <span class="ui-screen-pill">PTRP Network</span>
        </div>
        <div class="ui-screen-hero">
          <strong>Primary Teacher Residency Community</strong>
          <small>Connecting Resident Teachers, Mentors &amp; Model Schools</small>
        </div>
        <div class="ui-screen-chips">
          <span>Alumni Directory</span>
          <span>Mentorship</span>
          <span>Cohorts</span>
        </div>
      </div>`;
  }

  return `
    <div class="ui-screen-shell">
      <div class="ui-screen-nav">
        <span class="ui-screen-brand"><i class="${escapeHtml(iconClass)}"></i> ${escapeHtml(proj.category)}</span>
        <span class="ui-screen-pill">Web App</span>
      </div>
      <div class="ui-screen-hero">
        <strong>${escapeHtml(proj.title)}</strong>
        <small>${escapeHtml(formatDomain(proj.live_url) || proj.category)}</small>
      </div>
    </div>`;
}

export function buildProjectVisualStage(
  proj: ProjectDetailRecord,
  accent: string,
  domainText: string,
  projectIdx?: number
): string {
  const iconClass = getProjectIcon(proj.category, proj.title);

  if (proj.screenshot_url) {
    return `
      <div class="project-preview-media">
        <img src="${escapeHtml(proj.screenshot_url)}" alt="${escapeHtml(proj.title)}" loading="lazy" />
        <div class="project-preview-scrim"><span><i class="fa-solid fa-expand"></i> Inspect Preview</span></div>
      </div>`;
  }

  if (proj.video_url) {
    const ytId = extractYouTubeId(proj.video_url);
    const thumb = ytId
      ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
      : 'assets/images/backgrounds/bg-projects.jpg';
    return `
      <div class="project-preview-media project-video-thumb project-video-thumb-sm">
        <img src="${escapeHtml(thumb)}" alt="${escapeHtml(proj.title)}" loading="lazy" />
        <span class="video-play-chip"><i class="fa-solid fa-play"></i></span>
      </div>`;
  }

  const idxAttr = typeof projectIdx === 'number' ? ` data-project-idx="${projectIdx}"` : '';
  const liveBtn = proj.live_url
    ? `<button type="button" class="chrome-live-btn"${idxAttr} title="Open live interactive site preview"><i class="fa-solid fa-desktop"></i> Live Preview</button>`
    : '<span class="chrome-status"><i class="fa-solid fa-signal"></i> Live</span>';

  return `
    <div class="project-ui-preview" style="--proj-accent: ${accent};">
      <div class="project-preview-chrome">
        <span class="chrome-dots"><i></i><i></i><i></i></span>
        <span class="chrome-url">${escapeHtml(domainText || proj.category)}</span>
        ${liveBtn}
      </div>
      <div class="project-ui-canvas">
        ${buildDomainUiPreviewBody(proj, iconClass)}
      </div>
    </div>`;
}

export class ProjectDetailShowcase {
  private projects: ProjectDetailRecord[] = [];
  private activeIndex = 0;
  private autoLoadLive = false;
  private modal: HTMLElement | null = null;
  private touchStartX = 0;

  setProjects(items: ProjectDetailRecord[]): void {
    this.projects = items;
  }

  open(index: number, openLiveFrame = false): void {
    if (this.projects.length === 0) return;
    this.activeIndex = ((index % this.projects.length) + this.projects.length) % this.projects.length;
    this.autoLoadLive = openLiveFrame;
    this.ensureModal();
    this.render();
    if (!this.modal) return;
    this.modal.style.display = 'flex';
    window.setTimeout(() => this.modal?.classList.add('active'), 10);
    document.body.style.overflow = 'hidden';
  }

  close(): void {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    this.modal.querySelectorAll<HTMLIFrameElement>('iframe').forEach((f) => {
      f.src = '';
    });
    window.setTimeout(() => {
      if (this.modal) this.modal.style.display = 'none';
    }, 240);
    document.body.style.overflow = '';
  }

  shift(dir: number): void {
    if (this.projects.length === 0) return;
    this.activeIndex = (this.activeIndex + dir + this.projects.length) % this.projects.length;
    this.autoLoadLive = false;
    this.render();
  }

  private ensureModal(): void {
    if (this.modal) return;

    const modal = document.createElement('div');
    modal.id = 'project-detail-modal';
    modal.className = 'modal project-detail-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'pdm-title');
    modal.innerHTML = `
      <div class="modal-content pdm-shell">
        <div class="modal-header pdm-header">
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <span id="pdm-category" class="project-category-pill"></span>
            <h3 id="pdm-title" style="margin:0;color:#ffffff;font-size:1.25rem;"></h3>
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <button type="button" id="pdm-prev" class="pdm-nav-btn" aria-label="Previous project" title="Previous project"><i class="fa-solid fa-chevron-left"></i></button>
            <span id="pdm-counter" class="pdm-counter"></span>
            <button type="button" id="pdm-next" class="pdm-nav-btn" aria-label="Next project" title="Next project"><i class="fa-solid fa-chevron-right"></i></button>
            <button type="button" id="pdm-close" class="modal-close" aria-label="Close project details">&times;</button>
          </div>
        </div>
        <div id="pdm-body" class="pdm-body"></div>
      </div>`;

    document.body.appendChild(modal);
    this.modal = modal;

    modal.querySelector('#pdm-close')?.addEventListener('click', () => this.close());
    modal.querySelector('#pdm-prev')?.addEventListener('click', () => this.shift(-1));
    modal.querySelector('#pdm-next')?.addEventListener('click', () => this.shift(1));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.close();
    });

    modal.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        this.touchStartX = e.changedTouches[0]?.screenX ?? 0;
      },
      { passive: true }
    );
    modal.addEventListener(
      'touchend',
      (e: TouchEvent) => {
        const endX = e.changedTouches[0]?.screenX ?? 0;
        const delta = endX - this.touchStartX;
        if (Math.abs(delta) > 55) {
          this.shift(delta < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (!this.modal || !this.modal.classList.contains('active')) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowRight') this.shift(1);
      if (e.key === 'ArrowLeft') this.shift(-1);
    });
  }

  private render(): void {
    if (!this.modal) return;
    const p = this.projects[this.activeIndex];
    if (!p) return;

    const titleEl = this.modal.querySelector('#pdm-title');
    const catEl = this.modal.querySelector('#pdm-category');
    const counterEl = this.modal.querySelector('#pdm-counter');
    const bodyEl = this.modal.querySelector('#pdm-body');
    if (titleEl) titleEl.textContent = p.title;
    if (catEl) catEl.textContent = p.category || 'Project';
    if (counterEl) counterEl.textContent = `${this.activeIndex + 1} / ${this.projects.length}`;

    if (!bodyEl) return;

    const domain = p.live_url ? formatDomain(p.live_url) : '';
    const icon = getProjectIcon(p.category, p.title);
    const techs = (p.technologies || [])
      .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
      .join('');

    let mediaMarkup = '';
    if (p.screenshot_url) {
      mediaMarkup = `
        <div class="pdm-media-frame">
          <img src="${escapeHtml(p.screenshot_url)}" alt="${escapeHtml(p.title)} screenshot" class="pdm-screenshot" />
          ${domain ? `<div class="pdm-media-caption"><i class="fa-solid fa-globe"></i> ${escapeHtml(domain)}</div>` : ''}
        </div>`;
    } else if (p.video_url) {
      mediaMarkup = `
        <div class="pdm-media-frame pdm-video-frame">
          <iframe src="${escapeHtml(p.video_url)}" title="${escapeHtml(p.title)}" allowfullscreen loading="lazy"></iframe>
        </div>`;
    } else if (this.autoLoadLive && p.live_url) {
      mediaMarkup = `
        <div id="pdm-stage-wrap" class="pdm-preview-banner">
          <div class="pdm-browser-dots" style="justify-content:space-between;">
            <span style="display:flex;align-items:center;gap:0.4rem;"><i></i><i></i><i></i> Live Preview: ${escapeHtml(domain)}</span>
            <a href="${escapeHtml(p.live_url)}" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7;font-size:0.76rem;font-weight:700;">Open Full Tab <i class="fa-solid fa-arrow-up-right-from-square"></i></a>
          </div>
          <div class="pdm-live-iframe-wrap">
            <iframe src="${escapeHtml(p.live_url)}" title="${escapeHtml(p.title)} Live Preview" loading="lazy"></iframe>
          </div>
        </div>`;
    } else {
      mediaMarkup = `
        <div id="pdm-stage-wrap" class="pdm-preview-banner">
          <div class="pdm-browser-dots"><span></span><span></span><span></span><small>${escapeHtml(domain || p.category)}</small></div>
          <div class="pdm-banner-ui">${buildDomainUiPreviewBody(p, icon)}</div>
          ${
            p.live_url
              ? `<div style="padding:0.75rem 1.25rem;display:flex;justify-content:flex-end;gap:0.75rem;border-top:1px solid rgba(255,255,255,0.08);">
                   <button type="button" id="pdm-live-toggle" class="btn btn-outline" style="font-size:0.78rem;padding:0.45rem 0.95rem;"><i class="fa-solid fa-desktop"></i> Load Live Preview</button>
                 </div>`
              : ''
          }
        </div>`;
    }

    const links: string[] = [];
    if (p.live_url) {
      links.push(
        `<a href="${escapeHtml(p.live_url)}" target="_blank" rel="noopener noreferrer" class="btn"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Live Demo</a>`
      );
    }
    if (p.github_url) {
      links.push(
        `<a href="${escapeHtml(p.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline"><i class="fa-brands fa-github"></i> Source / Profile</a>`
      );
    }
    if (p.document_url) {
      links.push(
        `<a href="${escapeHtml(p.document_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline"><i class="fa-solid fa-file-pdf"></i> Supporting Document</a>`
      );
    }

    const extraShots = Array.isArray(p.screenshots)
      ? p.screenshots.filter((s) => s && s !== p.screenshot_url)
      : [];
    const extraShotsHtml =
      extraShots.length > 0
        ? `<div class="pdm-section" style="margin-bottom:1.1rem;">
             <h4><i class="fa-solid fa-images"></i> Additional Screenshots (${extraShots.length})</h4>
             <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:0.7rem;">
               ${extraShots
                 .map(
                   (src, idx) => `<a href="${escapeHtml(src)}" target="_blank" rel="noopener noreferrer" style="display:block;border-radius:10px;overflow:hidden;border:1px solid rgba(148,163,184,0.22);">
                     <img src="${escapeHtml(src)}" alt="${escapeHtml(p.title)} screenshot ${idx + 2}" style="width:100%;height:125px;object-fit:cover;display:block;" loading="lazy" />
                   </a>`
                 )
                 .join('')}
             </div>
           </div>`
        : '';

    bodyEl.innerHTML = `
      ${mediaMarkup}
      ${extraShotsHtml}
      <div class="pdm-details-grid">
        <div class="pdm-section">
          <h4><i class="fa-solid fa-circle-info"></i> Project Overview</h4>
          <p>${escapeHtml(p.description)}</p>
        </div>
        <div class="pdm-section">
          <h4><i class="fa-solid fa-layer-group"></i> Category &amp; Live Deployment</h4>
          <p><strong>Classification:</strong> ${escapeHtml(p.category || 'Portfolio Innovation')}</p>
          ${domain ? `<p><strong>Hosted Endpoint:</strong> <a href="${escapeHtml(p.live_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(domain)}</a></p>` : ''}
          ${p.is_featured ? '<p><span class="featured-badge"><i class="fa-solid fa-star"></i> Flagship Featured Project</span></p>' : ''}
        </div>
      </div>
      ${techs ? `<div class="pdm-section" style="margin-top:1.1rem;"><h4><i class="fa-solid fa-microchip"></i> Technologies &amp; Stack</h4><div class="tech-tags">${techs}</div></div>` : ''}
      ${links.length > 0 ? `<div class="pdm-actions">${links.join('')}</div>` : ''}`;

    const shot = bodyEl.querySelector<HTMLImageElement>('.pdm-screenshot');
    shot?.addEventListener('click', () => shot.classList.toggle('zoomed'));

    const liveToggle = bodyEl.querySelector<HTMLButtonElement>('#pdm-live-toggle');
    liveToggle?.addEventListener('click', () => {
      const stage = bodyEl.querySelector<HTMLElement>('#pdm-stage-wrap');
      if (!stage || !p.live_url) return;
      stage.innerHTML = `
        <div class="pdm-browser-dots" style="justify-content:space-between;">
          <span style="display:flex;align-items:center;gap:0.4rem;"><i></i><i></i><i></i> Live Preview: ${escapeHtml(domain)}</span>
          <a href="${escapeHtml(p.live_url)}" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7;font-size:0.76rem;font-weight:700;">Open Full Tab <i class="fa-solid fa-arrow-up-right-from-square"></i></a>
        </div>
        <div class="pdm-live-iframe-wrap">
          <iframe src="${escapeHtml(p.live_url)}" title="${escapeHtml(p.title)} Live Preview" loading="lazy"></iframe>
        </div>`;
    });
  }
}
