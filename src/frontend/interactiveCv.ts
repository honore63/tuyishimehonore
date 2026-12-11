import type { PublicCvPayload } from '../database/cmsTypes';
import { initScrollReveal } from './interactions';

function esc(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeUrl(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^(https?:|data:|\/)/i.test(s)) return s;
  if (s.startsWith('../')) return '/' + s.slice(3);
  return '/' + s.replace(/^\.\//, '');
}

function getApiBase(): string {
  if (
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port !== '3000'
  ) {
    return 'http://localhost:3000';
  }
  return '';
}

async function fetchCvPayload(): Promise<PublicCvPayload | null> {
  const isDraft = window.location.search.includes('preview=draft');
  const qs = isDraft ? '?preview=draft' : '';
  const base = getApiBase();
  try {
    const res = await fetch(`${base}/api/cv${qs}`, {
      cache: 'no-store',
      credentials: isDraft ? 'include' : 'same-origin'
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as PublicCvPayload;
  } catch (err) {
    console.warn('Unable to load /api/cv:', err);
    return null;
  }
}

async function fetchCvDocumentBlobUrl(
  format: 'pdf' | 'word',
  template: string,
  inline: boolean,
  fullMode = false
): Promise<{ blobUrl: string; filename: string }> {
  const base = getApiBase();
  const isDraft = window.location.search.includes('preview=draft');
  const params = new URLSearchParams();
  if (template) params.set('template', template);
  if (isDraft) params.set('preview', 'draft');
  if (inline && format === 'pdf') params.set('inline', '1');
  if (fullMode) params.set('mode', 'full');
  params.set('ts', String(Date.now()));

  const endpoint = format === 'word' ? '/api/cv/word' : '/api/cv/pdf';
  const ext = format === 'word' ? 'docx' : 'pdf';
  const res = await fetch(`${base}${endpoint}?${params.toString()}`, {
    cache: 'no-store',
    credentials: isDraft ? 'include' : 'same-origin'
  });
  if (!res.ok) throw new Error(`Failed to generate ${format === 'word' ? 'Word' : 'PDF'} document.`);
  const disp = res.headers.get('content-disposition') || '';
  const nameMatch = disp.match(/filename="([^"]+)"/);
  const blob = await res.blob();
  return {
    blobUrl: URL.createObjectURL(blob),
    filename: nameMatch?.[1] || `Honore_Tuyishime_Professional_CV.${ext}`
  };
}

function fetchCvPdfBlobUrl(
  template: string,
  inline: boolean,
  fullMode = false
): Promise<{ blobUrl: string; filename: string }> {
  return fetchCvDocumentBlobUrl('pdf', template, inline, fullMode);
}

async function triggerCvDownload(
  format: 'pdf' | 'word',
  template: string,
  fallbackFilename: string,
  btn: HTMLButtonElement,
  fullMode = false
): Promise<void> {
  const original = btn.innerHTML;
  const ext = format === 'word' ? 'docx' : 'pdf';
  btn.disabled = true;
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating ${format === 'word' ? 'Word (.docx)' : 'A4 PDF'}...`;

  try {
    const { blobUrl, filename } = await fetchCvDocumentBlobUrl(format, template, false, fullMode);
    const a = document.createElement('a');
    a.href = blobUrl;
    const safeFallback = (fallbackFilename || 'Honore_Tuyishime_Professional_CV').replace(/\.(pdf|docx)$/i, '');
    a.download = filename || `${safeFallback}.${ext}`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  } catch (err) {
    console.error(`${format.toUpperCase()} Download Error:`, err);
  } finally {
    btn.disabled = false;
    btn.innerHTML = original;
  }
}

function triggerPdfDownload(
  template: string,
  fallbackFilename: string,
  btn: HTMLButtonElement,
  fullMode = false
): Promise<void> {
  return triggerCvDownload('pdf', template, fallbackFilename, btn, fullMode);
}

let activePreviewBlobUrl = '';

function closePdfPreviewModal(): void {
  const modal = document.getElementById('cv-pdf-preview-modal');
  const frame = document.getElementById('cv-pdf-preview-iframe') as HTMLIFrameElement | null;
  if (modal) modal.style.display = 'none';
  if (frame) frame.src = 'about:blank';
  if (activePreviewBlobUrl) {
    URL.revokeObjectURL(activePreviewBlobUrl);
    activePreviewBlobUrl = '';
  }
  document.body.style.overflow = '';
}

async function openPdfPreviewModal(
  initialTemplate: string,
  fallbackFilename: string,
  initialFullMode = false
): Promise<void> {
  let modal = document.getElementById('cv-pdf-preview-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'cv-pdf-preview-modal';
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'cv-pdf-modal-heading');
    modal.innerHTML = `
      <div class="modal-content cv-pdf-modal-content">
        <div class="modal-header cv-pdf-modal-header">
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <h3 id="cv-pdf-modal-heading" style="margin:0;"><i class="fa-solid fa-file-pdf" style="color:#F7B93E;"></i> A4 CV PDF Preview</h3>
            <select id="cv-modal-tpl-select" class="cv-tpl-select" aria-label="Preview Template">
              <option value="executive">Navy &amp; Gold Executive (Default)</option>
              <option value="modern-emerald">Emerald &amp; Slate Executive</option>
              <option value="academic-classic">Royal Indigo &amp; Gold</option>
            </select>
            <select id="cv-modal-mode-select" class="cv-tpl-select" aria-label="CV Version">
              <option value="standard">Public Standard CV</option>
              <option value="full">Full Complete CV (All Details)</option>
            </select>
          </div>
          <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
            <a id="cv-modal-open-tab" href="#" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><i class="fa-solid fa-up-right-from-square"></i> New Tab</a>
            <button id="cv-modal-dl-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-download"></i> Download PDF</button>
            <button id="cv-modal-close-btn" type="button" class="modal-close" aria-label="Close Preview">&times;</button>
          </div>
        </div>
        <div class="modal-body cv-pdf-modal-body">
          <div id="cv-pdf-loading" class="cv-pdf-loading-state">
            <i class="fa-solid fa-spinner fa-spin fa-2x" style="color:#6ee7b7;"></i>
            <p>Rendering multi-page A4 PDF from live database...</p>
          </div>
          <iframe id="cv-pdf-preview-iframe" class="cv-pdf-preview-frame" title="Complete A4 PDF Preview"></iframe>
        </div>
      </div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePdfPreviewModal();
    });
    document.getElementById('cv-modal-close-btn')?.addEventListener('click', closePdfPreviewModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.style.display === 'flex') closePdfPreviewModal();
    });
  }

  const tplSel = document.getElementById('cv-modal-tpl-select') as HTMLSelectElement;
  const modeSel = document.getElementById('cv-modal-mode-select') as HTMLSelectElement;
  const dlBtn = document.getElementById('cv-modal-dl-btn') as HTMLButtonElement;
  const newTabLink = document.getElementById('cv-modal-open-tab') as HTMLAnchorElement;
  const loading = document.getElementById('cv-pdf-loading');
  const frame = document.getElementById('cv-pdf-preview-iframe') as HTMLIFrameElement;

  tplSel.value = initialTemplate || 'executive';
  modeSel.value = initialFullMode ? 'full' : 'standard';
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';

  const loadSelected = async (tpl: string, fullMode: boolean) => {
    if (loading) loading.style.display = 'flex';
    frame.style.display = 'none';
    if (activePreviewBlobUrl) {
      URL.revokeObjectURL(activePreviewBlobUrl);
      activePreviewBlobUrl = '';
    }
    try {
      const { blobUrl } = await fetchCvPdfBlobUrl(tpl, true, fullMode);
      activePreviewBlobUrl = blobUrl;
      frame.src = `${blobUrl}#toolbar=1&navpanes=0`;
      frame.style.display = 'block';
      const base = getApiBase();
      const isDraft = window.location.search.includes('preview=draft');
      newTabLink.href = `${base}/api/cv/pdf?inline=1&template=${encodeURIComponent(tpl)}${fullMode ? '&mode=full' : ''}${isDraft ? '&preview=draft' : ''}&ts=${Date.now()}`;
    } catch (err) {
      if (loading) {
        loading.innerHTML = `<p style="color:#fda4af;">Unable to load PDF preview: ${esc((err as Error).message)}</p>`;
      }
      return;
    }
    if (loading) loading.style.display = 'none';
  };

  tplSel.onchange = () => {
    const outerSel = document.getElementById('cv-template-select') as HTMLSelectElement | null;
    if (outerSel) outerSel.value = tplSel.value;
    void loadSelected(tplSel.value, modeSel.value === 'full');
  };
  modeSel.onchange = () => {
    const outerMode = document.getElementById('cv-mode-select') as HTMLSelectElement | null;
    if (outerMode) outerMode.value = modeSel.value;
    void loadSelected(tplSel.value, modeSel.value === 'full');
  };
  dlBtn.onclick = () => void triggerPdfDownload(tplSel.value, fallbackFilename, dlBtn, modeSel.value === 'full');

  await loadSelected(tplSel.value, modeSel.value === 'full');
}

function renderCvSections(root: HTMLElement, data: PublicCvPayload): void {
  const { profile, cv, experiences, education, skills, certificates, languages, projects, references } = data;
  const sections = cv.sections.filter((s) => {
    if (s.id === 'references') {
      return cv.showReferencesPublic && references.length > 0;
    }
    return s.visible;
  });

  const navLinksHtml = [
    ...sections.map(
      (s, i) => `<a href="#cv-sec-${esc(s.id)}" class="cv-subnav-link ${i === 0 ? 'active' : ''}" data-cv-nav="${esc(s.id)}">${esc(s.label)}</a>`
    ),
    `<a href="#cv-sec-declaration" class="cv-subnav-link" data-cv-nav="declaration">Declaration</a>`
  ].join('');

  const photoUrl = normalizeUrl(cv.photoUrl || profile.profile_image_url);
  const shapeClass = cv.photoShape === 'circle' ? 'cv-photo-circle' : 'cv-photo-rounded';

  const bodyParts: string[] = [];

  for (const sec of sections) {
    if (sec.id === 'profile') {
      bodyParts.push(`
        <section id="cv-sec-profile" class="cv-section card cv-hero-glass">
          <div class="cv-hero-grid">
            <div id="cv-photo-trigger" class="cv-photo-frame ${shapeClass}" role="button" tabindex="0" title="Click to preview full portrait" aria-label="Preview full portrait of ${esc(cv.cvTitle)}">
              <img src="${esc(photoUrl)}" alt="${esc(cv.cvTitle)}" style="object-position:${esc(cv.photoPosition || '50% 20%')};--cv-zoom:${Number(cv.photoZoom || 1)};" />
              <span class="cv-photo-zoom-hint"><i class="fa-solid fa-magnifying-glass-plus"></i> Preview Photo</span>
            </div>
            <div class="cv-identity-col">
              ${data.isDraftPreview ? '<span class="cv-draft-pill"><i class="fa-solid fa-eye"></i> Draft Preview Mode</span>' : ''}
              <span class="cv-role-chip"><i class="fa-solid fa-briefcase"></i> ${esc(profile.current_title)} &bull; ${esc(profile.current_organization)} (${esc(profile.current_period)})</span>
              <h1>${esc(cv.cvTitle)}</h1>
              <p class="cv-headline">${esc(cv.headline)}</p>
              <p class="cv-statement">&ldquo;${esc(cv.statement)}&rdquo;</p>
              <div class="cv-contact-chips">
                <a href="mailto:${esc(profile.email)}" class="cv-chip"><i class="fa-solid fa-envelope"></i> ${esc(profile.email)}</a>
                <a href="tel:${esc(profile.phone)}" class="cv-chip"><i class="fa-solid fa-phone"></i> ${esc(profile.phone)}</a>
                <span class="cv-chip"><i class="fa-solid fa-location-dot"></i> ${esc(profile.location)}</span>
                ${profile.linkedin_url ? `<a href="${esc(profile.linkedin_url)}" target="_blank" rel="noopener noreferrer" class="cv-chip"><i class="fa-brands fa-linkedin-in"></i> LinkedIn</a>` : ''}
                ${profile.github_url ? `<a href="${esc(profile.github_url)}" target="_blank" rel="noopener noreferrer" class="cv-chip"><i class="fa-brands fa-github"></i> GitHub</a>` : ''}
              </div>
            </div>
          </div>
        </section>
      `);
    }

    if (sec.id === 'personal' && cv.personalInfo) {
      const p = cv.personalInfo;
      const personalRows: Array<[string, string]> = [
        ['Full Names', p.fullName],
        ['Date of Birth', p.dateOfBirth],
        ['Gender', p.gender],
        ['Nationality', p.nationality],
        ['Marital Status', p.maritalStatus],
        ["Father's Name", p.fatherName],
        ["Mother's Name", p.motherName],
        ['Telephone', p.phone],
        ['Email Address', p.email],
        ['Place of Residence', p.residence]
      ].filter((pair): pair is [string, string] => Boolean(pair[1] && pair[1].trim()));

      if (personalRows.length > 0) {
        bodyParts.push(`
          <section id="cv-sec-personal" class="cv-section card">
            <h2 class="cv-sec-title"><i class="fa-solid fa-id-card"></i> Personal Information</h2>
            <div class="cv-personal-grid">
              ${personalRows
                .map(
                  ([lbl, val]) => `
                    <div class="cv-personal-item">
                      <span>${esc(lbl)}</span>
                      <strong>${esc(val)}</strong>
                    </div>`
                )
                .join('')}
            </div>
          </section>
        `);
      }
    }

    if (sec.id === 'summary') {
      bodyParts.push(`
        <section id="cv-sec-summary" class="cv-section card">
          <h2 class="cv-sec-title"><i class="fa-solid fa-compass"></i> Professional Summary</h2>
          <div class="cv-summary-prose">${esc(cv.summaryHtml).replace(/\n/g, '<br />')}</div>
          <div class="cv-pillars-tags">
            <span>ICT Integration &amp; EdTech</span>
            <span>IT Management</span>
            <span>Mathematics &amp; Science Education</span>
            <span>Full-Stack Web Development</span>
            <span>Theology &amp; Christian Education</span>
            <span>Christian Ministry, Preaching &amp; Evangelism</span>
            <span>Artificial Intelligence &amp; Digital Innovation</span>
            <span>Teacher Professional Development</span>
          </div>
        </section>
      `);
    }

    if (sec.id === 'experience') {
      bodyParts.push(`
        <section id="cv-sec-experience" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-briefcase"></i> Professional Experience</h2>
          <div class="cv-timeline">
            ${experiences
              .map((exp, idx) => {
                const period = `${exp.start_date} – ${exp.is_current ? 'Present' : exp.end_date}`;
                const detailsId = `cv-exp-det-${exp.id || idx}`;
                return `
                  <article class="cv-timeline-card card" style="border-left:4px solid ${esc(exp.accent_color || '#10b981')} !important;">
                    <div class="cv-tl-head">
                      <div>
                        <h3>${esc(exp.job_title)}</h3>
                        <p class="cv-tl-org">${esc(exp.organization)}${exp.location ? ` &bull; ${esc(exp.location)}` : ''}</p>
                      </div>
                      <span class="cv-period-badge ${exp.is_current ? 'current' : ''}">${esc(period)}</span>
                    </div>
                    ${exp.summary ? `<p class="cv-tl-summary">${esc(exp.summary)}</p>` : ''}
                    ${
                      (exp.responsibilities?.length || exp.achievements?.length || exp.image_url)
                        ? `<button type="button" class="cv-expand-btn" data-cv-exp="${detailsId}" aria-expanded="${idx === 0}">
                             <i class="fa-solid ${idx === 0 ? 'fa-chevron-up' : 'fa-chevron-down'}"></i>
                             ${idx === 0 ? 'Hide Details' : 'View Responsibilities &amp; Impact'}
                           </button>
                           <div id="${detailsId}" class="cv-exp-details ${idx === 0 ? 'open' : ''}">
                             ${exp.responsibilities?.length ? `<ul>${exp.responsibilities.map((r) => `<li><i class="fa-solid fa-check"></i> ${esc(r)}</li>`).join('')}</ul>` : ''}
                             ${exp.achievements?.length ? `<ul class="cv-ach-list">${exp.achievements.map((a) => `<li><i class="fa-solid fa-trophy"></i> ${esc(a)}</li>`).join('')}</ul>` : ''}
                             ${exp.image_url ? `<img src="${esc(normalizeUrl(exp.image_url))}" alt="${esc(exp.organization)}" class="cv-exp-photo" loading="lazy" />` : ''}
                           </div>`
                        : ''
                    }
                  </article>`;
              })
              .join('')}
          </div>
        </section>
      `);
    }

    if (sec.id === 'education') {
      bodyParts.push(`
        <section id="cv-sec-education" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-graduation-cap"></i> Educational Background</h2>
          <div class="cv-edu-grid">
            ${education
              .map((edu) => {
                const isProgress = /progress|present|ongoing/i.test(edu.status);
                return `
                  <article class="card cv-edu-card" style="border-top:3px solid ${esc(edu.accent_color || '#0ea5e9')} !important;">
                    <div class="cv-edu-top">
                      <span class="cv-period-badge">${esc(edu.period)}</span>
                      <span class="cv-status-pill ${isProgress ? 'progress' : 'done'}">${esc(edu.status)}</span>
                    </div>
                    <h3>${esc(edu.degree_title)}</h3>
                    <p class="cv-tl-org">${esc(edu.institution)}</p>
                    <p class="cv-tl-summary">${esc(edu.description)}</p>
                    ${
                      edu.certificate_url
                        ? `<button type="button" class="btn btn-outline preview-btn" data-file="${esc(normalizeUrl(edu.certificate_url))}" data-title="${esc(edu.degree_title)}" style="margin-top:0.75rem;padding:0.4rem 0.85rem;font-size:0.8rem;"><i class="fa-solid fa-eye"></i> Preview Credential</button>`
                        : ''
                    }
                  </article>`;
              })
              .join('')}
          </div>
        </section>
      `);
    }

    if (sec.id === 'skills') {
      const grouped = new Map<string, typeof skills>();
      for (const sk of skills) {
        const list = grouped.get(sk.category) || [];
        list.push(sk);
        grouped.set(sk.category, list);
      }
      const domainPalette = ['#10b981', '#F7B93E', '#38bdf8', '#a78bfa', '#fb923c', '#34d399', '#f472b6'];
      const domains = Array.from(grouped.entries()).map(([cat, items], idx) => ({
        cat,
        items,
        count: items.length,
        color: domainPalette[idx % domainPalette.length]
      }));
      const totalSkills = Math.max(1, skills.length);
      const maxDomainCount = Math.max(1, ...domains.map((d) => d.count));
      const radius = 84;
      const circumference = 2 * Math.PI * radius;
      let offsetAcc = 0;

      const arcsSvg = domains
        .map((d) => {
          const arcLen = Math.max(4, (d.count / totalSkills) * circumference - 3);
          const dashOffset = -offsetAcc;
          offsetAcc += (d.count / totalSkills) * circumference;
          return `<circle
            cx="120" cy="120" r="${radius}"
            fill="none"
            stroke="${d.color}"
            stroke-width="24"
            stroke-linecap="round"
            stroke-dasharray="${arcLen.toFixed(2)} ${circumference.toFixed(2)}"
            stroke-dashoffset="${dashOffset.toFixed(2)}"
            class="cv-wheel-arc"
            data-skill-filter="${esc(d.cat)}"
            data-skill-count="${d.count}"
          ><title>${esc(d.cat)}: ${d.count} verified skills</title></circle>`;
        })
        .join('');

      bodyParts.push(`
        <section id="cv-sec-skills" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-microchip"></i> Skills &amp; Competency Wheel</h2>
          <div class="card cv-skills-viz-panel">
            <div class="cv-wheel-wrap" aria-label="Competency distribution wheel across verified domains">
              <svg viewBox="0 0 240 240" class="cv-wheel-svg" role="img" aria-label="Skills Domain Radial Chart">
                <circle cx="120" cy="120" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="24" />
                ${arcsSvg}
              </svg>
              <div class="cv-wheel-center">
                <strong id="cv-wheel-count">${skills.length}</strong>
                <span id="cv-wheel-label">Verified Skills</span>
              </div>
            </div>
            <div class="cv-domain-organizer">
              <div class="cv-domain-filters" role="group" aria-label="Filter skill categories">
                <button type="button" class="cv-domain-filter-btn is-active" data-skill-filter="all">All Domains (${skills.length})</button>
                ${domains
                  .map(
                    (d) => `<button type="button" class="cv-domain-filter-btn" data-skill-filter="${esc(d.cat)}" data-skill-count="${d.count}">
                      <span style="width:8px;height:8px;border-radius:50%;background:${d.color};display:inline-block;"></span>
                      ${esc(d.cat)} (${d.count})
                    </button>`
                  )
                  .join('')}
              </div>
              ${domains
                .map((d) => {
                  const widthPct = Math.round((d.count / maxDomainCount) * 100);
                  return `<div class="cv-domain-bar-row" data-skill-filter="${esc(d.cat)}" data-skill-count="${d.count}" role="button" tabindex="0">
                    <span>${esc(d.cat)}</span>
                    <div class="cv-domain-track"><div class="cv-domain-fill" style="width:${widthPct}%;background:${d.color};"></div></div>
                    <strong style="color:${d.color};font-size:0.78rem;">${d.count} skills</strong>
                  </div>`;
                })
                .join('')}
            </div>
          </div>
          <div class="cv-skills-grid">
            ${domains
              .map(
                (d) => `
                  <div class="card cv-skill-cat-card" data-skill-cat="${esc(d.cat)}" style="border-top:3px solid ${d.color} !important;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                      <h3 style="margin:0;">${esc(d.cat)}</h3>
                      <span class="cv-period-badge">${d.count} skills</span>
                    </div>
                    <div class="cv-skill-tags">
                      ${d.items
                        .map(
                          (item) => `<span class="cv-skill-tag"><i class="${esc(item.icon || 'fa-solid fa-check')}"></i> ${esc(item.name)}${
                            cv.showSkillLevels && item.proficiency > 0 ? ` <strong>${item.proficiency}%</strong>` : ''
                          }</span>`
                        )
                        .join('')}
                    </div>
                  </div>`
              )
              .join('')}
          </div>
        </section>
      `);
    }

    if (sec.id === 'certifications') {
      const filteredCerts = certificates.filter((c) => (c.category || '').toUpperCase() !== 'CV');
      bodyParts.push(`
        <section id="cv-sec-certifications" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-certificate"></i> Training &amp; Certifications</h2>
          <div class="cv-cert-grid">
            ${filteredCerts
              .map(
                (cert) => `
                  <article class="card doc-card" style="border-top:3px solid ${esc(cert.accent_color || '#10b981')} !important;">
                    <div>
                      <span class="cv-period-badge">${esc(cert.category)}${cert.issue_period ? ` &bull; ${esc(cert.issue_period)}` : ''}</span>
                      <h3 style="margin-top:0.55rem;">${esc(cert.title)}</h3>
                      <p class="cv-tl-org">${esc(cert.issuer)}</p>
                      <p class="cv-tl-summary">${esc(cert.description)}</p>
                    </div>
                    ${
                      cert.file_url
                        ? `<div class="doc-card-actions" style="margin-top:0.85rem;">
                             <button type="button" class="btn btn-view preview-btn" data-file="${esc(normalizeUrl(cert.file_url))}" data-title="${esc(cert.title)}"><i class="fa-solid fa-eye"></i> Preview</button>
                             <a class="btn btn-download" href="${esc(normalizeUrl(cert.file_url))}" download><i class="fa-solid fa-download"></i> Download</a>
                           </div>`
                        : ''
                    }
                  </article>`
              )
              .join('')}
          </div>
        </section>
      `);
    }

    if (sec.id === 'languages') {
      bodyParts.push(`
        <section id="cv-sec-languages" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-language"></i> Language Proficiency</h2>
          <div class="cv-lang-grid">
            ${languages
              .map(
                (lang) => `
                  <article class="card cv-lang-card">
                    <h3>${esc(lang.language)}</h3>
                    <div class="cv-lang-matrix">
                      <div><span>Speaking</span><strong>${esc(lang.speaking)}</strong></div>
                      <div><span>Listening</span><strong>${esc(lang.listening)}</strong></div>
                      <div><span>Reading</span><strong>${esc(lang.reading)}</strong></div>
                      <div><span>Writing</span><strong>${esc(lang.writing)}</strong></div>
                    </div>
                  </article>`
              )
              .join('')}
          </div>
        </section>
      `);
    }

    if (sec.id === 'hobbies' && Array.isArray(cv.hobbies) && cv.hobbies.length > 0) {
      const hobbies = cv.hobbies.map((h) => String(h || '').trim()).filter(Boolean);
      if (hobbies.length > 0) {
        bodyParts.push(`
          <section id="cv-sec-hobbies" class="cv-section card">
            <h2 class="cv-sec-title"><i class="fa-solid fa-heart"></i> Hobbies &amp; Interests</h2>
            <div class="cv-hobbies-list">
              ${hobbies
                .map((h) => `<span class="cv-hobby-pill"><i class="fa-solid fa-sparkles"></i> ${esc(h)}</span>`)
                .join('')}
            </div>
          </section>
        `);
      }
    }

    if (sec.id === 'projects') {
      bodyParts.push(`
        <section id="cv-sec-projects" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-laptop-code"></i> Selected Projects &amp; Innovations</h2>
          <div class="cv-proj-grid">
            ${projects
              .map(
                (proj) => `
                  <article class="card cv-proj-card">
                    ${
                      proj.screenshot_url
                        ? `<img src="${esc(normalizeUrl(proj.screenshot_url))}" alt="${esc(proj.title)}" class="cv-proj-thumb" loading="lazy" />`
                        : ''
                    }
                    <span class="cv-period-badge">${esc(proj.category)}</span>
                    <h3 style="margin-top:0.55rem;">${esc(proj.title)}</h3>
                    <p class="cv-tl-summary">${esc(proj.description)}</p>
                    <div class="cv-skill-tags" style="margin:0.7rem 0;">
                      ${(proj.technologies || []).map((t) => `<span class="cv-skill-tag">${esc(t)}</span>`).join('')}
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:0.55rem;margin-top:auto;">
                      ${proj.live_url ? `<a href="${esc(proj.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm"><i class="fa-solid fa-up-right-from-square"></i> Live Demo</a>` : ''}
                      ${proj.github_url ? `<a href="${esc(proj.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><i class="fa-brands fa-github"></i> GitHub</a>` : ''}
                    </div>
                  </article>`
              )
              .join('')}
          </div>
        </section>
      `);
    }

    if (sec.id === 'references' && cv.showReferencesPublic && references.length > 0) {
      bodyParts.push(`
        <section id="cv-sec-references" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-user-check"></i> Professional References</h2>
          <div class="cv-lang-grid">
            ${references
              .map(
                (ref) => `
                  <article class="card cv-lang-card">
                    <h3>${esc(ref.name)}</h3>
                    <p class="cv-tl-org">${esc(ref.position)} &bull; ${esc(ref.organization)}</p>
                    ${ref.phone ? `<p class="cv-tl-summary"><i class="fa-solid fa-phone"></i> <a href="tel:${esc(ref.phone)}" style="color:#6ee7b7;">${esc(ref.phone)}</a></p>` : ''}
                    ${ref.email ? `<p class="cv-tl-summary"><i class="fa-solid fa-envelope"></i> ${esc(ref.email)}</p>` : ''}
                  </article>`
              )
              .join('')}
          </div>
        </section>
      `);
    }
  }

  // Mandatory Formal Final Declaration Section (always last, after references and everything else)
  const mandatoryDecl =
    (cv.declarationText || '').trim() ||
    'I, Tuyishime Honore, declare that the information I provided is true and accurate.';
  bodyParts.push(`
    <section id="cv-sec-declaration" class="cv-section card cv-declaration-card">
      <h2 class="cv-sec-title"><i class="fa-solid fa-file-signature"></i> Declaration</h2>
      <p class="cv-declaration-text">${esc(mandatoryDecl)}</p>
      <div class="cv-signature-row">
        <div class="cv-sig-box">
          <div class="cv-sig-line">${esc(cv.personalInfo?.fullName || 'TUYISHIME Honore')}</div>
          <span class="cv-sig-label">Signature</span>
        </div>
        <div class="cv-sig-box">
          <div class="cv-sig-line"></div>
          <span class="cv-sig-label">Date</span>
        </div>
      </div>
    </section>
  `);

  root.innerHTML = `
    <div class="cv-sticky-bar" id="cv-sticky-subnav">
      <div class="cv-subnav-links">${navLinksHtml}</div>
      <div class="cv-subnav-actions">
        <select id="cv-template-select" class="cv-tpl-select" aria-label="PDF Template Style">
          <option value="executive" ${cv.pdfTemplate === 'executive' ? 'selected' : ''}>Navy &amp; Gold Executive (Default)</option>
          <option value="modern-emerald" ${cv.pdfTemplate === 'modern-emerald' ? 'selected' : ''}>Emerald &amp; Slate Executive</option>
          <option value="academic-classic" ${cv.pdfTemplate === 'academic-classic' ? 'selected' : ''}>Royal Indigo &amp; Gold</option>
        </select>
        <select id="cv-mode-select" class="cv-tpl-select" aria-label="CV PDF Version">
          <option value="standard">Public Standard CV</option>
          <option value="full">Full Complete CV (All Details)</option>
        </select>
        <button id="cv-preview-pdf-btn" type="button" class="btn btn-outline">
          <i class="fa-solid fa-eye"></i> Preview CV
        </button>
        <button id="cv-download-pdf-btn" type="button" class="btn">
          <i class="fa-solid fa-file-pdf"></i> Download PDF
        </button>
        <button id="cv-download-word-btn" type="button" class="btn btn-outline">
          <i class="fa-solid fa-file-word"></i> Download Word
        </button>
      </div>
    </div>
    <div class="cv-sections-stack">
      ${bodyParts.join('')}
    </div>
  `;

  // Wire smooth scroll + scroll-spy active link
  root.querySelectorAll<HTMLAnchorElement>('[data-cv-nav]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(`cv-sec-${link.dataset.cvNav}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const secId = entry.target.id.replace('cv-sec-', '');
          root.querySelectorAll('.cv-subnav-link').forEach((a) => {
            a.classList.toggle('active', a.getAttribute('data-cv-nav') === secId);
          });
        }
      }
    },
    { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
  );
  root.querySelectorAll<HTMLElement>('.cv-section').forEach((secEl) => observer.observe(secEl));

  // Wire expandable experience items
  root.querySelectorAll<HTMLButtonElement>('[data-cv-exp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.dataset.cvExp || '');
      if (!panel) return;
      const open = panel.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.innerHTML = `<i class="fa-solid ${open ? 'fa-chevron-up' : 'fa-chevron-down'}"></i> ${
        open ? 'Hide Details' : 'View Responsibilities & Impact'
      }`;
    });
  });

  // Wire Preview CV Modal & real A4 PDF download (popup-blocker immune!)
  const previewBtn = document.getElementById('cv-preview-pdf-btn') as HTMLButtonElement | null;
  const dlBtn = document.getElementById('cv-download-pdf-btn') as HTMLButtonElement | null;
  const dlWordBtn = document.getElementById('cv-download-word-btn') as HTMLButtonElement | null;
  const tplSel = document.getElementById('cv-template-select') as HTMLSelectElement | null;
  const modeSel = document.getElementById('cv-mode-select') as HTMLSelectElement | null;
  previewBtn?.addEventListener('click', () => {
    void openPdfPreviewModal(tplSel?.value || cv.pdfTemplate, cv.pdfFilename, modeSel?.value === 'full');
  });
  dlBtn?.addEventListener('click', () => {
    void triggerPdfDownload(tplSel?.value || cv.pdfTemplate, cv.pdfFilename, dlBtn, modeSel?.value === 'full');
  });
  dlWordBtn?.addEventListener('click', () => {
    void triggerCvDownload('word', tplSel?.value || cv.pdfTemplate, cv.pdfFilename, dlWordBtn, modeSel?.value === 'full');
  });

  // Wire interactive SVG competency wheel & domain filter
  const wheelCountEl = document.getElementById('cv-wheel-count');
  const wheelLabelEl = document.getElementById('cv-wheel-label');
  const applySkillFilter = (cat: string, countLabel?: string) => {
    root.querySelectorAll<HTMLElement>('[data-skill-filter]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-skill-filter') === cat);
    });
    root.querySelectorAll<HTMLElement>('.cv-skill-cat-card').forEach((card) => {
      const match = cat === 'all' || card.getAttribute('data-skill-cat') === cat;
      card.classList.toggle('is-hidden', !match);
    });
    if (wheelCountEl && wheelLabelEl) {
      if (cat === 'all') {
        wheelCountEl.textContent = String(skills.length);
        wheelLabelEl.textContent = 'Verified Skills';
      } else {
        wheelCountEl.textContent = countLabel || '';
        wheelLabelEl.textContent = cat;
      }
    }
  };

  root.querySelectorAll<HTMLElement>('[data-skill-filter]').forEach((el) => {
    const activate = () => {
      const cat = el.getAttribute('data-skill-filter') || 'all';
      const cnt = el.getAttribute('data-skill-count') || undefined;
      applySkillFilter(cat, cnt);
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  // Wire interactive CV portrait click preview
  const photoTrigger = document.getElementById('cv-photo-trigger');
  const openPortraitLightbox = () => {
    let lb = document.getElementById('cv-photo-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'cv-photo-lightbox';
      lb.className = 'modal';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `
        <div class="modal-content" style="max-width:460px;text-align:center;">
          <div class="modal-header">
            <h3 style="margin:0;"><i class="fa-solid fa-user-tie" style="color:#6ee7b7;"></i> ${esc(cv.cvTitle)}</h3>
            <button id="cv-photo-lb-close" type="button" class="modal-close" aria-label="Close Portrait Preview">&times;</button>
          </div>
          <div class="modal-body" style="padding:1.25rem;">
            <img src="${esc(photoUrl)}" alt="${esc(cv.cvTitle)}" style="width:100%;max-height:62vh;object-fit:cover;object-position:${esc(cv.photoPosition || '50% 20%')};border-radius:16px;border:2px solid rgba(110,231,183,0.45);" />
            <p style="margin:0.85rem 0 0;color:#cbd5e1;font-size:0.88rem;">${esc(cv.headline)}</p>
          </div>
        </div>`;
      document.body.appendChild(lb);
      lb.addEventListener('click', (ev) => {
        if (ev.target === lb) lb!.style.display = 'none';
      });
      document.getElementById('cv-photo-lb-close')?.addEventListener('click', () => {
        lb!.style.display = 'none';
      });
    }
    lb.style.display = 'flex';
  };
  photoTrigger?.addEventListener('click', openPortraitLightbox);
  photoTrigger?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPortraitLightbox();
    }
  });

  initScrollReveal(root);
}

export async function initInteractiveCv(): Promise<void> {
  const root = document.getElementById('interactive-cv-root');
  if (!root) return;

  const data = await fetchCvPayload();
  if (!data) {
    root.innerHTML = `
      <div class="card" style="text-align:center;padding:3rem 1.5rem;">
        <i class="fa-solid fa-file-shield fa-3x" style="color:#6ee7b7;margin-bottom:1rem;"></i>
        <h3>Curriculum Vitae Currently Unavailable</h3>
        <p style="color:#cbd5e1;max-width:520px;margin:0.5rem auto 0;">
          This interactive CV is currently unpublished or being updated by the administrator.
        </p>
      </div>`;
    return;
  }

  renderCvSections(root, data);
}
