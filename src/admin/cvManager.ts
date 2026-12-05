import type {
  CertificateItem,
  CvConfig,
  CvLanguageItem,
  CvReferenceItem,
  CvVersionRecord,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  SiteProfile,
  SkillItem
} from '../database/cmsTypes';

export type CvSubSection =
  | 'dashboard'
  | 'identity'
  | 'personal'
  | 'summary'
  | 'sections'
  | 'languages'
  | 'projects'
  | 'references'
  | 'pdf'
  | 'versions';

export interface CvAdminContext {
  profile: SiteProfile;
  cvPublished: CvConfig;
  cvDraft: CvConfig | null;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  certificates: CertificateItem[];
  projects: ProjectItem[];
  languages: CvLanguageItem[];
  references: CvReferenceItem[];
  versions: CvVersionRecord[];
  onMutate: (entity: string, action: string, data: Record<string, unknown>, msg?: string) => Promise<boolean>;
  onJumpTab: (tab: 'experiences' | 'education' | 'skills' | 'certificates' | 'projects') => void;
  onUploadSingle: (targetId: string, category: string, onDone?: (url: string) => void) => void;
  onPickMedia: (onSelect: (url: string) => void) => void;
  showToast: (msg: string, err?: boolean) => void;
}

export interface CvManagerUiState {
  sub: CvSubSection;
  previewMode: 'desktop' | 'mobile' | 'pdf';
  workingDraft: CvConfig | null;
  editLangId: number | null;
  editRefId: number | null;
}

export const cvUiState: CvManagerUiState = {
  sub: 'dashboard',
  previewMode: 'desktop',
  workingDraft: null,
  editLangId: null,
  editRefId: null
};

function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normUrl(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^(https?:|data:|\/)/i.test(s)) return s;
  return '/' + s.replace(/^(\.\.\/|\.\/)+/, '');
}

function cloneCv(c: CvConfig): CvConfig {
  return {
    ...c,
    personalInfo: c.personalInfo ? { ...c.personalInfo } : {
      fullName: 'TUYISHIME Honore',
      dateOfBirth: '28 February 2002',
      gender: 'Male',
      nationality: 'Rwandan',
      maritalStatus: 'Single',
      fatherName: 'KWITONDA Gaspard',
      motherName: 'MUKANKUNDIYE Philomene',
      phone: '+250 794 795 153',
      email: 'tuyishimehonore63@gmail.com',
      residence: 'Kigali, Rwanda'
    },
    hobbies: Array.isArray(c.hobbies) ? [...c.hobbies] : [],
    selectedProjectIds: [...(c.selectedProjectIds || [])],
    sections: (c.sections || []).map((s) => ({ ...s }))
  };
}

function buildLiveHtmlPreview(draft: CvConfig, ctx: CvAdminContext): string {
  const { profile, experiences, education, skills, projects, languages, references } = ctx;
  const photo = normUrl(draft.photoUrl || profile.profile_image_url);
  const visibleSections = draft.sections.filter((s) => {
    if (s.id === 'references') return draft.showReferencesPublic && references.some((r) => r.is_visible_public);
    return s.visible;
  });

  const parts: string[] = [];
  parts.push(`
    <div style="font-family:'Aptos','Calibri','Arial',sans-serif;display:flex;gap:1rem;align-items:center;border-bottom:1px solid rgba(110,231,183,0.22);padding-bottom:1rem;margin-bottom:1rem;flex-wrap:wrap;">
      <div style="width:78px;height:78px;overflow:hidden;border-radius:${draft.photoShape === 'circle' ? '50%' : '14px'};border:2px solid #6ee7b7;flex-shrink:0;">
        <img src="${esc(photo)}" alt="${esc(draft.cvTitle)}" style="width:100%;height:100%;object-fit:cover;object-position:${esc(draft.photoPosition)};transform:scale(${draft.photoZoom});" />
      </div>
      <div style="min-width:0;flex:1;">
        <div style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-size:1.2rem;font-weight:700;letter-spacing:0.02em;color:#ffffff;">${esc(draft.cvTitle)}</div>
        <div style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-size:0.82rem;font-weight:600;color:#6ee7b7;margin:0.15rem 0;">${esc(draft.headline)}</div>
        <div style="font-size:0.75rem;color:#cbd5e1;font-style:italic;">"${esc(draft.statement)}"</div>
        <div style="font-size:0.72rem;color:#94a3b8;margin-top:0.3rem;">${esc(profile.email)} &bull; ${esc(profile.phone)} &bull; ${esc(profile.location)}</div>
      </div>
    </div>
  `);

  for (const s of visibleSections) {
    if (s.id === 'profile') continue;
    if (s.id === 'personal' && draft.personalInfo) {
      const p = draft.personalInfo;
      parts.push(`
        <div style="margin-bottom:0.9rem;">
          <h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)}</h4>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.25rem 0.8rem;font-size:0.74rem;color:#e2e8f0;">
            <div><span style="color:#94a3b8;">Names:</span> ${esc(p.fullName)}</div>
            <div><span style="color:#94a3b8;">DOB:</span> ${esc(p.dateOfBirth)}</div>
            <div><span style="color:#94a3b8;">Nationality:</span> ${esc(p.nationality)}</div>
            <div><span style="color:#94a3b8;">Marital:</span> ${esc(p.maritalStatus)}</div>
            <div><span style="color:#94a3b8;">Father:</span> ${esc(p.fatherName)}</div>
            <div><span style="color:#94a3b8;">Mother:</span> ${esc(p.motherName)}</div>
          </div>
        </div>
      `);
    }
    if (s.id === 'summary') {
      parts.push(`
        <div style="margin-bottom:0.9rem;font-family:'Aptos','Calibri','Arial',sans-serif;">
          <h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;letter-spacing:0.02em;">${esc(s.label)}</h4>
          <p style="margin:0;font-size:0.8rem;color:#e2e8f0;line-height:1.6;">${esc(draft.summaryHtml).replace(/\n/g, '<br />')}</p>
        </div>
      `);
    }
    if (s.id === 'experience') {
      const exps = experiences
        .filter((e) => e.is_published)
        .map((e) => {
          const isPisq = e.organization.toLowerCase().includes('pisquare');
          const per = isPisq && draft.confirmPisquareDates
            ? 'November 2025 – October 2026'
            : `${e.start_date} – ${e.is_current ? 'Present' : e.end_date}`;
          return `<div style="margin-bottom:0.45rem;font-size:0.78rem;line-height:1.5;"><strong style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;color:#fff;">${esc(e.job_title)}</strong> &bull; <span style="color:#6ee7b7;">${esc(e.organization)}</span> <span style="color:#94a3b8;">(${esc(per)})</span></div>`;
        })
        .join('');
      parts.push(`<div style="margin-bottom:0.9rem;font-family:'Aptos','Calibri','Arial',sans-serif;"><h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${experiences.length})</h4>${exps}</div>`);
    }
    if (s.id === 'education') {
      const edus = education
        .filter((e) => e.is_published)
        .map((e) => `<div style="margin-bottom:0.35rem;font-size:0.76rem;"><strong style="color:#fff;">${esc(e.degree_title)}</strong> &mdash; ${esc(e.institution)} <span style="color:#fcd34d;">[${esc(e.status)}]</span></div>`)
        .join('');
      parts.push(`<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${education.length})</h4>${edus}</div>`);
    }
    if (s.id === 'skills') {
      const tags = skills
        .filter((k) => k.is_published)
        .slice(0, 18)
        .map((k) => `<span style="padding:0.15rem 0.45rem;border-radius:999px;background:rgba(16,185,129,0.18);font-size:0.7rem;color:#d1fae5;">${esc(k.name)}${draft.showSkillLevels ? ` ${k.proficiency}%` : ''}</span>`)
        .join(' ');
      parts.push(`<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)}</h4><div style="display:flex;flex-wrap:wrap;gap:0.3rem;">${tags}</div></div>`);
    }
    if (s.id === 'languages') {
      const lRows = languages
        .filter((l) => l.is_published)
        .map((l) => `<span style="font-size:0.76rem;color:#e2e8f0;margin-right:0.8rem;"><strong>${esc(l.language)}:</strong> ${esc(l.speaking)}</span>`)
        .join('');
      parts.push(`<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)}</h4>${lRows}</div>`);
    }
    if (s.id === 'projects') {
      const chosen = draft.selectedProjectIds.length
        ? projects.filter((p) => draft.selectedProjectIds.includes(p.id))
        : projects.slice(0, 4);
      parts.push(
        `<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${chosen.length})</h4>${chosen
          .map((p) => `<div style="font-size:0.76rem;color:#e2e8f0;margin-bottom:0.25rem;">&bull; <strong>${esc(p.title)}</strong> (${esc(p.category)})</div>`)
          .join('')}</div>`
      );
    }
    if (s.id === 'hobbies' && Array.isArray(draft.hobbies) && draft.hobbies.length > 0) {
      parts.push(
        `<div style="margin-bottom:0.9rem;"><h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${draft.hobbies.length})</h4><div style="display:flex;flex-wrap:wrap;gap:0.35rem;">${draft.hobbies
          .map((h) => `<span style="padding:0.15rem 0.5rem;border-radius:999px;background:rgba(247,185,62,0.16);font-size:0.71rem;color:#fde68a;">${esc(h)}</span>`)
          .join('')}</div></div>`
      );
    }
    if (s.id === 'references') {
      const pubRefs = references.filter((r) => r.is_visible_public);
      parts.push(
        `<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#fcd34d;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${pubRefs.length} Public)</h4>${pubRefs
          .map((r) => `<div style="font-size:0.75rem;color:#e2e8f0;">${esc(r.name)} &mdash; ${esc(r.organization)}</div>`)
          .join('')}</div>`
      );
    }
  }

  const decl = (draft.declarationText || '').trim() || 'I, Tuyishime Honore, declare that the information I provided is true and accurate.';
  parts.push(`
    <div style="margin-top:0.8rem;padding-top:0.65rem;border-top:1px solid rgba(247,185,62,0.4);">
      <h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.25rem;color:#F7B93E;font-size:0.84rem;text-transform:uppercase;">Declaration</h4>
      <p style="margin:0 0 0.45rem;font-size:0.76rem;color:#f8fafc;">${esc(decl)}</p>
      <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:#94a3b8;"><span>Signature: _______________</span><span>Date: _______________</span></div>
    </div>
  `);

  return parts.join('');
}

export function renderCvManagerTab(ws: HTMLElement, ctx: CvAdminContext): void {
  if (!cvUiState.workingDraft) {
    cvUiState.workingDraft = cloneCv(ctx.cvDraft || ctx.cvPublished);
  }
  const draft = cvUiState.workingDraft;

  const subTabs: Array<[CvSubSection, string]> = [
    ['dashboard', 'CV Dashboard'],
    ['identity', 'Profile & Photo'],
    ['personal', 'Personal & Hobbies'],
    ['summary', 'Summary'],
    ['sections', 'Section Order & Links'],
    ['languages', 'Languages'],
    ['projects', 'CV Projects'],
    ['references', 'References'],
    ['pdf', 'PDF Design & Settings'],
    ['versions', 'Versions & Publishing']
  ];

  const renderLeftPanel = (): string => {
    switch (cvUiState.sub) {
      case 'dashboard':
        return `
          <div class="panel">
            <div class="panel-head">
              <h3>Interactive CV Builder Overview</h3>
              ${draft.isPublished ? '<span class="badge pub">Public CV Live</span>' : '<span class="badge draft">CV Unpublished</span>'}
            </div>
            <p class="adm-muted-note">
              Your Online Interactive CV (<a href="/cv.html" target="_blank" style="color:#6ee7b7;">/cv.html</a>) and Print-Ready A4 PDF (<a href="/api/cv/pdf" target="_blank" style="color:#6ee7b7;">/api/cv/pdf</a>) pull dynamically from these synchronized records.
            </p>
            <div class="stat-grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin-bottom:1rem;">
              <div class="stat-card"><div class="stat-label">Experiences</div><div class="stat-val">${ctx.experiences.filter((x) => x.is_published).length}</div></div>
              <div class="stat-card"><div class="stat-label">Education</div><div class="stat-val">${ctx.education.filter((x) => x.is_published).length}</div></div>
              <div class="stat-card"><div class="stat-label">Certificates</div><div class="stat-val">${ctx.certificates.filter((x) => x.is_published).length}</div></div>
              <div class="stat-card"><div class="stat-label">Languages</div><div class="stat-val">${ctx.languages.length}</div></div>
              <div class="stat-card"><div class="stat-label">References</div><div class="stat-val">${ctx.references.length}</div><div class="stat-sub">${draft.showReferencesPublic ? 'Public ON' : 'Private/Hidden'}</div></div>
            </div>
            <div class="shortcut-grid">
              <button type="button" class="shortcut-card" data-jump-cms="experiences"><i class="fa-solid fa-briefcase"></i> Edit Employment</button>
              <button type="button" class="shortcut-card" data-jump-cms="education"><i class="fa-solid fa-graduation-cap"></i> Edit Education</button>
              <button type="button" class="shortcut-card" data-jump-cms="skills"><i class="fa-solid fa-code"></i> Edit Technical Skills</button>
              <button type="button" class="shortcut-card" data-jump-cms="certificates"><i class="fa-solid fa-award"></i> Upload Certificates</button>
            </div>
          </div>`;

      case 'personal':
        return `
          <div class="panel">
            <div class="panel-head"><h3>Complete Personal Identification &amp; Hobbies</h3></div>
            <p class="adm-muted-note">All fields below are stored in your CV record and automatically rendered in Full Complete CV exports (and optionally on the public CV via privacy toggles).</p>
            <div class="form-grid">
              <div class="field"><label>Full Names</label><input id="cv-pi-name" value="${esc(draft.personalInfo?.fullName)}" /></div>
              <div class="field"><label>Date of Birth</label><input id="cv-pi-dob" value="${esc(draft.personalInfo?.dateOfBirth)}" /></div>
              <div class="field"><label>Gender</label><input id="cv-pi-gender" value="${esc(draft.personalInfo?.gender)}" /></div>
              <div class="field"><label>Nationality</label><input id="cv-pi-nat" value="${esc(draft.personalInfo?.nationality)}" /></div>
              <div class="field"><label>Marital Status</label><input id="cv-pi-mar" value="${esc(draft.personalInfo?.maritalStatus)}" /></div>
              <div class="field"><label>Father's Name</label><input id="cv-pi-father" value="${esc(draft.personalInfo?.fatherName)}" /></div>
              <div class="field"><label>Mother's Name</label><input id="cv-pi-mother" value="${esc(draft.personalInfo?.motherName)}" /></div>
              <div class="field"><label>Telephone</label><input id="cv-pi-tel" value="${esc(draft.personalInfo?.phone)}" /></div>
              <div class="field"><label>Email Address</label><input id="cv-pi-email" value="${esc(draft.personalInfo?.email)}" /></div>
              <div class="field"><label>Place of Residence</label><input id="cv-pi-res" value="${esc(draft.personalInfo?.residence)}" /></div>
              <div class="field full">
                <label>Hobbies &amp; Interests (one per line)</label>
                <textarea id="cv-f-hobbies" rows="6">${esc((draft.hobbies || []).join('\n'))}</textarea>
              </div>
              <div class="field full">
                <label>Mandatory Final Declaration</label>
                <textarea id="cv-f-decl" rows="2">${esc(draft.declarationText || 'I, Tuyishime Honore, declare that the information I provided is true and accurate.')}</textarea>
              </div>
            </div>
            <label class="checkbox-row"><input id="cv-f-sens-pub" type="checkbox" ${draft.showSensitivePersonalPublic ? 'checked' : ''} /> Show sensitive personal details (DOB, Parents, Marital Status) on public Online CV</label>
          </div>`;

      case 'identity':
        return `
          <div class="panel">
            <div class="panel-head"><h3>CV Identity &amp; Photograph Controls</h3></div>
            <div class="form-grid">
              <div class="field full"><label>CV Display Name</label><input id="cv-f-title" value="${esc(draft.cvTitle)}" /></div>
              <div class="field full"><label>Professional Headline</label><input id="cv-f-head" value="${esc(draft.headline)}" /></div>
              <div class="field full"><label>Executive Statement</label><input id="cv-f-stmt" value="${esc(draft.statement)}" /></div>
              <div class="field full">
                <label>Profile Photograph URL</label>
                <div style="display:flex;gap:0.45rem;">
                  <input id="cv-f-photo" value="${esc(draft.photoUrl)}" />
                  <button type="button" id="cv-photo-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i> Upload</button>
                  <button type="button" id="cv-photo-pick" class="btn btn-sm btn-secondary"><i class="fa-solid fa-images"></i> Media</button>
                </div>
              </div>
              <div class="field"><label>Frame Shape</label>
                <select id="cv-f-shape">
                  <option value="rounded" ${draft.photoShape === 'rounded' ? 'selected' : ''}>Rounded Frame</option>
                  <option value="circle" ${draft.photoShape === 'circle' ? 'selected' : ''}>Circular Portrait</option>
                </select>
              </div>
              <div class="field"><label>Crop / Position Focal Point</label>
                <select id="cv-f-pos">
                  <option value="50% 20%" ${draft.photoPosition === '50% 20%' ? 'selected' : ''}>Top Center (Headshot)</option>
                  <option value="50% 50%" ${draft.photoPosition === '50% 50%' ? 'selected' : ''}>Exact Center</option>
                  <option value="50% 0%" ${draft.photoPosition === '50% 0%' ? 'selected' : ''}>Top Edge</option>
                </select>
              </div>
              <div class="field full">
                <label>Zoom / Scale (<span id="cv-zoom-val">${draft.photoZoom}x</span>)</label>
                <input id="cv-f-zoom" type="range" min="1" max="1.6" step="0.05" value="${draft.photoZoom}" />
              </div>
            </div>
          </div>`;

      case 'summary':
        return `
          <div class="panel">
            <div class="panel-head"><h3>Professional Summary &amp; Timeline Options</h3></div>
            <div class="field">
              <label>Professional Summary (Syncs directly to Online CV &amp; PDF Page 1)</label>
              <textarea id="cv-f-summary" style="min-height:175px;">${esc(draft.summaryHtml)}</textarea>
            </div>
            <div class="field">
              <label class="checkbox-row"><input id="cv-f-pisq" type="checkbox" ${draft.confirmPisquareDates ? 'checked' : ''} /> Confirm PISQUARE ICT Trainer dates (November 2025 – October 2026)</label>
              <label class="checkbox-row"><input id="cv-f-sklvl" type="checkbox" ${draft.showSkillLevels ? 'checked' : ''} /> Display Administrator-Defined Skill Proficiency Percentages</label>
            </div>
          </div>`;

      case 'sections':
        return `
          <div class="panel">
            <div class="panel-head"><h3>Drag-and-Drop CV Section Order &amp; Visibility</h3></div>
            <p class="adm-muted-note">Drag sections to reorder both the Online Interactive CV and generated A4 PDF.</p>
            <div id="cv-drag-list" class="cv-drag-list">
              ${draft.sections
                .map(
                  (sec, idx) => `
                    <div class="cv-drag-row" draggable="true" data-sec-idx="${idx}" data-sec-id="${esc(sec.id)}">
                      <div style="display:flex;align-items:center;gap:0.6rem;">
                        <i class="fa-solid fa-grip-vertical" style="color:#6ee7b7;"></i>
                        <strong style="color:#f8fafc;">${esc(sec.label)}</strong>
                      </div>
                      <label class="checkbox-row" style="margin:0;font-size:0.8rem;">
                        <input type="checkbox" data-sec-vis="${esc(sec.id)}" ${sec.visible ? 'checked' : ''} /> Visible
                      </label>
                    </div>`
                )
                .join('')}
            </div>
          </div>`;

      case 'languages': {
        const editLang = ctx.languages.find((l) => l.id === cvUiState.editLangId);
        return `
          <div class="panel">
            <div class="panel-head"><h3>${editLang ? `Edit Language: ${esc(editLang.language)}` : 'Add Language'}</h3></div>
            <div class="form-grid">
              <div class="field"><label>Language *</label><input id="cvl-name" value="${esc(editLang?.language)}" placeholder="French" /></div>
              <div class="field"><label>Speaking</label><input id="cvl-spk" value="${esc(editLang?.speaking || 'Excellent')}" /></div>
              <div class="field"><label>Listening</label><input id="cvl-lst" value="${esc(editLang?.listening || 'Excellent')}" /></div>
              <div class="field"><label>Reading</label><input id="cvl-rd" value="${esc(editLang?.reading || 'Excellent')}" /></div>
              <div class="field"><label>Writing</label><input id="cvl-wr" value="${esc(editLang?.writing || 'Excellent')}" /></div>
              <div class="field"><label>Order</label><input id="cvl-ord" type="number" value="${editLang?.sort_order ?? 3}" /></div>
            </div>
            <button id="cvl-save" type="button" class="btn btn-sm"><i class="fa-solid fa-check"></i> ${editLang ? 'Update' : 'Add'} Language</button>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Configured Languages (${ctx.languages.length})</h3></div>
            <div class="table-wrap"><table><thead><tr><th>Language</th><th>S / L / R / W</th><th>Actions</th></tr></thead><tbody>
              ${ctx.languages
                .map(
                  (l) => `<tr>
                    <td><strong>${esc(l.language)}</strong></td>
                    <td>${esc(l.speaking)} / ${esc(l.listening)} / ${esc(l.reading)} / ${esc(l.writing)}</td>
                    <td>
                      <button type="button" class="btn btn-sm btn-secondary" data-cvl-edit="${l.id}">Edit</button>
                      <button type="button" class="btn btn-sm btn-danger" data-cvl-del="${l.id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody></table></div>
          </div>`;
      }

      case 'projects':
        return `
          <div class="panel">
            <div class="panel-head"><h3>Select Projects Displayed on CV &amp; PDF</h3></div>
            <p class="adm-muted-note">Check which published portfolio projects should be highlighted inside your Interactive CV and A4 PDF.</p>
            <div style="display:grid;gap:0.55rem;">
              ${ctx.projects
                .filter((p) => p.is_published)
                .map((p) => {
                  const checked = draft.selectedProjectIds.includes(p.id);
                  return `<label class="cv-drag-row" style="cursor:pointer;">
                    <span><strong style="color:#f8fafc;">${esc(p.title)}</strong> <span class="adm-muted-note" style="margin:0;">(${esc(p.category)})</span></span>
                    <input type="checkbox" data-cv-proj="${p.id}" ${checked ? 'checked' : ''} style="width:auto;" />
                  </label>`;
                })
                .join('')}
            </div>
          </div>`;

      case 'references': {
        const editRef = ctx.references.find((r) => r.id === cvUiState.editRefId);
        return `
          <div class="panel">
            <div class="panel-head"><h3>Private References Privacy Controls</h3></div>
            <label class="checkbox-row"><input id="cv-f-ref-pub" type="checkbox" ${draft.showReferencesPublic ? 'checked' : ''} /> Show approved references on Online Interactive CV (Off by default for privacy)</label>
            <label class="checkbox-row"><input id="cv-f-ref-cont" type="checkbox" ${draft.showReferenceContactsPublic ? 'checked' : ''} /> Show reference telephone &amp; email on public Online CV (Keep off to mask phones publicly)</label>
            <label class="checkbox-row"><input id="cv-f-ref-pdf" type="checkbox" ${draft.includeReferencesInPdf ? 'checked' : ''} /> Include approved references in downloadable Standard A4 PDF</label>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>${editRef ? `Edit Reference: ${esc(editRef.name)}` : 'Add Professional Reference'}</h3></div>
            <div class="form-grid">
              <div class="field"><label>Full Name *</label><input id="cvr-name" value="${esc(editRef?.name)}" /></div>
              <div class="field"><label>Position *</label><input id="cvr-pos" value="${esc(editRef?.position)}" /></div>
              <div class="field"><label>Organization *</label><input id="cvr-org" value="${esc(editRef?.organization)}" /></div>
              <div class="field"><label>Phone</label><input id="cvr-ph" value="${esc(editRef?.phone)}" /></div>
              <div class="field"><label>Email (optional)</label><input id="cvr-em" value="${esc(editRef?.email)}" /></div>
              <div class="field"><label>Sort Order</label><input id="cvr-ord" type="number" value="${editRef?.sort_order ?? 6}" /></div>
            </div>
            <button id="cvr-save" type="button" class="btn btn-sm"><i class="fa-solid fa-check"></i> ${editRef ? 'Update' : 'Add'} Reference</button>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Stored References (${ctx.references.length})</h3></div>
            <div class="table-wrap"><table><thead><tr><th>Name &amp; Org</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>
              ${ctx.references
                .map(
                  (r) => `<tr>
                    <td><strong>${esc(r.name)}</strong><br /><span class="adm-muted-note">${esc(r.position)} &bull; ${esc(r.organization)} &bull; ${esc(r.phone)}</span></td>
                    <td>
                      <button type="button" class="btn btn-sm ${r.is_visible_public ? '' : 'btn-secondary'}" data-cvr-pub="${r.id}">${r.is_visible_public ? 'Public ON' : 'Public Hidden'}</button>
                      <button type="button" class="btn btn-sm ${r.include_in_pdf ? '' : 'btn-secondary'}" data-cvr-pdf="${r.id}">${r.include_in_pdf ? 'PDF ON' : 'PDF Hidden'}</button>
                    </td>
                    <td>
                      <button type="button" class="btn btn-sm btn-secondary" data-cvr-edit="${r.id}">Edit</button>
                      <button type="button" class="btn btn-sm btn-danger" data-cvr-del="${r.id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join('')}
            </tbody></table></div>
          </div>`;
      }

      case 'pdf':
        return `
          <div class="panel">
            <div class="panel-head"><h3>A4 PDF Generator Template &amp; Filename</h3></div>
            <div class="form-grid">
              <div class="field full">
                <label>PDF Design Template</label>
                <select id="cv-f-tpl">
                  <option value="executive" ${draft.pdfTemplate === 'executive' ? 'selected' : ''}>Navy &amp; Gold Executive (Reference Design)</option>
                  <option value="modern-emerald" ${draft.pdfTemplate === 'modern-emerald' ? 'selected' : ''}>Emerald &amp; Slate Executive</option>
                  <option value="academic-classic" ${draft.pdfTemplate === 'academic-classic' ? 'selected' : ''}>Royal Indigo &amp; Gold</option>
                </select>
              </div>
              <div class="field full">
                <label>Download PDF Filename</label>
                <input id="cv-f-fname" value="${esc(draft.pdfFilename)}" />
              </div>
            </div>
          </div>`;

      case 'versions':
        return `
          <div class="panel">
            <div class="panel-head"><h3>CV Publishing Status &amp; Version History</h3></div>
            <label class="checkbox-row" style="margin-bottom:1rem;">
              <input id="cv-f-published" type="checkbox" ${draft.isPublished ? 'checked' : ''} /> Online Interactive CV &amp; PDF Publicly Accessible (/cv.html)
            </label>
            <div class="table-wrap"><table><thead><tr><th>Version Label</th><th>Date</th><th>Author</th><th>Restore</th></tr></thead><tbody>
              ${ctx.versions
                .map(
                  (v) => `<tr>
                    <td><strong>${esc(v.version_label)}</strong> <span class="badge pub">${esc(v.status)}</span></td>
                    <td>${esc(new Date(v.created_at).toLocaleString())}</td>
                    <td>${esc(v.created_by)}</td>
                    <td><button type="button" class="btn btn-sm btn-secondary" data-cv-restore="${v.id}">Restore Version</button></td>
                  </tr>`
                )
                .join('')}
            </tbody></table></div>
          </div>`;
    }
  };

  const renderRightPreview = (): string => {
    if (cvUiState.previewMode === 'pdf') {
      return `<iframe src="/api/cv/pdf?inline=1&preview=draft&template=${encodeURIComponent(draft.pdfTemplate)}&ts=${Date.now()}" style="width:100%;height:70vh;border:1px solid rgba(110,231,183,0.3);border-radius:12px;background:#fff;" title="A4 PDF Live Preview"></iframe>`;
    }
    return `<div id="cv-live-paper" class="cv-live-paper ${cvUiState.previewMode === 'mobile' ? 'mobile-frame' : ''}">${buildLiveHtmlPreview(draft, ctx)}</div>`;
  };

  ws.innerHTML = `
    <div class="panel" style="padding:1rem 1.2rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <strong style="font-size:1.05rem;color:#fff;"><i class="fa-solid fa-file-contract" style="color:#6ee7b7;"></i> CV MANAGEMENT STUDIO</strong>
          <span class="badge ${ctx.cvDraft ? 'draft' : 'pub'}" style="margin-left:0.5rem;">${ctx.cvDraft ? 'Unsaved Server Draft' : 'Live Synced'}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button id="cv-save-draft-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-floppy-disk"></i> Save Draft</button>
          ${ctx.cvDraft ? '<button id="cv-discard-draft-btn" type="button" class="btn btn-sm btn-secondary">Discard Draft</button>' : ''}
          <button id="cv-toolbar-preview-pdf" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-eye"></i> Preview CV PDF</button>
          <button id="cv-publish-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-rocket"></i> Publish CV Version</button>
          <a id="cv-toolbar-dl-pdf" href="/api/cv/pdf?preview=draft&template=${encodeURIComponent(draft.pdfTemplate)}" download="${esc(draft.pdfFilename)}" class="btn btn-sm btn-secondary"><i class="fa-solid fa-download"></i> Standard PDF</a>
          <a id="cv-toolbar-dl-full" href="/api/cv/pdf?preview=draft&mode=full&template=${encodeURIComponent(draft.pdfTemplate)}" download="Honore_Tuyishime_Full_CV.pdf" class="btn btn-sm btn-secondary"><i class="fa-solid fa-file-arrow-down"></i> Full CV PDF</a>
          <a href="/cv.html?preview=draft" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Open CV Tab</a>
        </div>
      </div>
    </div>

    <div class="cv-admin-subtabs">
      ${subTabs
        .map(
          ([k, label]) => `<button type="button" class="btn btn-sm ${cvUiState.sub === k ? '' : 'btn-secondary'}" data-cv-sub="${k}">${esc(label)}</button>`
        )
        .join('')}
    </div>

    <div class="cv-split-shell">
      <div class="cv-editor-col">${renderLeftPanel()}</div>
      <div class="cv-preview-col">
        <div class="panel cv-preview-sticky">
          <div class="panel-head">
            <h3>Real-Time Live CV Preview</h3>
            <div style="display:flex;gap:0.35rem;">
              <button type="button" class="btn btn-sm ${cvUiState.previewMode === 'desktop' ? '' : 'btn-secondary'}" data-cv-pmode="desktop"><i class="fa-solid fa-desktop"></i> Desktop</button>
              <button type="button" class="btn btn-sm ${cvUiState.previewMode === 'mobile' ? '' : 'btn-secondary'}" data-cv-pmode="mobile"><i class="fa-solid fa-mobile-screen"></i> Mobile</button>
              <button type="button" class="btn btn-sm ${cvUiState.previewMode === 'pdf' ? '' : 'btn-secondary'}" data-cv-pmode="pdf"><i class="fa-solid fa-file-pdf"></i> A4 PDF</button>
            </div>
          </div>
          <div id="cv-preview-mount">${renderRightPreview()}</div>
        </div>
      </div>
    </div>
  `;

  const syncPreview = () => {
    if (cvUiState.previewMode !== 'pdf') {
      const mount = document.getElementById('cv-live-paper');
      if (mount) mount.innerHTML = buildLiveHtmlPreview(draft, ctx);
    }
  };

  ws.querySelectorAll<HTMLButtonElement>('[data-cv-sub]').forEach((b) =>
    b.addEventListener('click', () => {
      cvUiState.sub = b.dataset.cvSub as CvSubSection;
      renderCvManagerTab(ws, ctx);
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-cv-pmode]').forEach((b) =>
    b.addEventListener('click', () => {
      cvUiState.previewMode = b.dataset.cvPmode as CvManagerUiState['previewMode'];
      const mount = document.getElementById('cv-preview-mount');
      if (mount) mount.innerHTML = renderRightPreview();
      ws.querySelectorAll<HTMLButtonElement>('[data-cv-pmode]').forEach((x) => {
        x.classList.toggle('btn-secondary', x !== b);
      });
    })
  );

  document.getElementById('cv-toolbar-preview-pdf')?.addEventListener('click', async () => {
    await ctx.onMutate('cv_config', 'save_draft', draft as unknown as Record<string, unknown>, 'Rendering live A4 PDF preview...');
    cvUiState.previewMode = 'pdf';
    renderCvManagerTab(ws, ctx);
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-jump-cms]').forEach((b) =>
    b.addEventListener('click', () => {
      const target = b.dataset.jumpCms as 'experiences' | 'education' | 'skills' | 'certificates' | 'projects';
      ctx.onJumpTab(target);
    })
  );

  // Instant real-time form bindings
  const bindInput = (id: string, apply: (v: string) => void) => {
    document.getElementById(id)?.addEventListener('input', (e) => {
      apply((e.target as HTMLInputElement | HTMLTextAreaElement).value);
      syncPreview();
    });
  };
  bindInput('cv-f-title', (v) => (draft.cvTitle = v));
  bindInput('cv-f-head', (v) => (draft.headline = v));
  bindInput('cv-f-stmt', (v) => (draft.statement = v));
  bindInput('cv-f-photo', (v) => (draft.photoUrl = v));
  bindInput('cv-f-summary', (v) => (draft.summaryHtml = v));
  bindInput('cv-f-fname', (v) => (draft.pdfFilename = v));
  bindInput('cv-pi-name', (v) => (draft.personalInfo.fullName = v));
  bindInput('cv-pi-dob', (v) => (draft.personalInfo.dateOfBirth = v));
  bindInput('cv-pi-gender', (v) => (draft.personalInfo.gender = v));
  bindInput('cv-pi-nat', (v) => (draft.personalInfo.nationality = v));
  bindInput('cv-pi-mar', (v) => (draft.personalInfo.maritalStatus = v));
  bindInput('cv-pi-father', (v) => (draft.personalInfo.fatherName = v));
  bindInput('cv-pi-mother', (v) => (draft.personalInfo.motherName = v));
  bindInput('cv-pi-tel', (v) => (draft.personalInfo.phone = v));
  bindInput('cv-pi-email', (v) => (draft.personalInfo.email = v));
  bindInput('cv-pi-res', (v) => (draft.personalInfo.residence = v));
  bindInput('cv-f-hobbies', (v) => {
    draft.hobbies = v
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  });
  bindInput('cv-f-decl', (v) => (draft.declarationText = v));

  document.getElementById('cv-f-shape')?.addEventListener('change', (e) => {
    draft.photoShape = (e.target as HTMLSelectElement).value === 'circle' ? 'circle' : 'rounded';
    syncPreview();
  });
  document.getElementById('cv-f-pos')?.addEventListener('change', (e) => {
    draft.photoPosition = (e.target as HTMLSelectElement).value;
    syncPreview();
  });
  document.getElementById('cv-f-zoom')?.addEventListener('input', (e) => {
    draft.photoZoom = Number((e.target as HTMLInputElement).value || 1);
    const zEl = document.getElementById('cv-zoom-val');
    if (zEl) zEl.textContent = `${draft.photoZoom}x`;
    syncPreview();
  });
  document.getElementById('cv-f-tpl')?.addEventListener('change', (e) => {
    draft.pdfTemplate = (e.target as HTMLSelectElement).value as CvConfig['pdfTemplate'];
  });
  document.getElementById('cv-f-pisq')?.addEventListener('change', (e) => {
    draft.confirmPisquareDates = (e.target as HTMLInputElement).checked;
    syncPreview();
  });
  document.getElementById('cv-f-sklvl')?.addEventListener('change', (e) => {
    draft.showSkillLevels = (e.target as HTMLInputElement).checked;
    syncPreview();
  });
  document.getElementById('cv-f-ref-pub')?.addEventListener('change', (e) => {
    draft.showReferencesPublic = (e.target as HTMLInputElement).checked;
    syncPreview();
  });
  document.getElementById('cv-f-ref-cont')?.addEventListener('change', (e) => {
    draft.showReferenceContactsPublic = (e.target as HTMLInputElement).checked;
  });
  document.getElementById('cv-f-sens-pub')?.addEventListener('change', (e) => {
    draft.showSensitivePersonalPublic = (e.target as HTMLInputElement).checked;
  });
  document.getElementById('cv-f-ref-pdf')?.addEventListener('change', (e) => {
    draft.includeReferencesInPdf = (e.target as HTMLInputElement).checked;
  });
  document.getElementById('cv-f-published')?.addEventListener('change', (e) => {
    draft.isPublished = (e.target as HTMLInputElement).checked;
  });

  document.getElementById('cv-photo-up')?.addEventListener('click', () =>
    ctx.onUploadSingle('cv-f-photo', 'Profile', (url) => {
      draft.photoUrl = url;
      syncPreview();
    })
  );
  document.getElementById('cv-photo-pick')?.addEventListener('click', () =>
    ctx.onPickMedia((url) => {
      draft.photoUrl = url;
      const inp = document.getElementById('cv-f-photo') as HTMLInputElement | null;
      if (inp) inp.value = url;
      syncPreview();
    })
  );

  // Drag and drop section reordering
  let dragIndex: number | null = null;
  ws.querySelectorAll<HTMLElement>('.cv-drag-row[data-sec-idx]').forEach((row) => {
    row.addEventListener('dragstart', () => {
      dragIndex = Number(row.dataset.secIdx);
      row.classList.add('dragging');
    });
    row.addEventListener('dragend', () => row.classList.remove('dragging'));
    row.addEventListener('dragover', (e) => e.preventDefault());
    row.addEventListener('drop', (e) => {
      e.preventDefault();
      const targetIdx = Number(row.dataset.secIdx);
      if (dragIndex === null || dragIndex === targetIdx) return;
      const [moved] = draft.sections.splice(dragIndex, 1);
      draft.sections.splice(targetIdx, 0, moved);
      dragIndex = null;
      renderCvManagerTab(ws, ctx);
    });
  });

  ws.querySelectorAll<HTMLInputElement>('[data-sec-vis]').forEach((chk) =>
    chk.addEventListener('change', () => {
      const sec = draft.sections.find((s) => s.id === chk.dataset.secVis);
      if (sec) sec.visible = chk.checked;
      syncPreview();
    })
  );

  ws.querySelectorAll<HTMLInputElement>('[data-cv-proj]').forEach((chk) =>
    chk.addEventListener('change', () => {
      const pid = Number(chk.dataset.cvProj);
      if (chk.checked && !draft.selectedProjectIds.includes(pid)) draft.selectedProjectIds.push(pid);
      if (!chk.checked) draft.selectedProjectIds = draft.selectedProjectIds.filter((id) => id !== pid);
      syncPreview();
    })
  );

  // Save Draft / Publish / Discard / Restore
  document.getElementById('cv-save-draft-btn')?.addEventListener('click', () =>
    ctx.onMutate('cv_config', 'save_draft', draft as unknown as Record<string, unknown>, 'CV Draft saved (hidden from public site).')
  );
  document.getElementById('cv-discard-draft-btn')?.addEventListener('click', async () => {
    const ok = await ctx.onMutate('cv_config', 'discard_draft', {}, 'CV draft discarded.');
    if (ok) cvUiState.workingDraft = null;
  });
  document.getElementById('cv-publish-btn')?.addEventListener('click', async () => {
    const ok = await ctx.onMutate(
      'cv_config',
      'publish',
      draft as unknown as Record<string, unknown>,
      draft.isPublished ? 'CV Version Published! Both web CV & PDF updated.' : 'CV saved in Unpublished state.'
    );
    if (ok) cvUiState.workingDraft = null;
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-cv-restore]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (!window.confirm('Restore this historical CV snapshot?')) return;
      const ok = await ctx.onMutate('cv_config', 'restore_version', { versionId: Number(b.dataset.cvRestore) }, 'CV version restored cleanly.');
      if (ok) cvUiState.workingDraft = null;
    })
  );

  // Languages CRUD
  document.getElementById('cvl-save')?.addEventListener('click', async () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement).value;
    const ok = await ctx.onMutate(
      'cv_language',
      'upsert',
      {
        id: cvUiState.editLangId || undefined,
        language: v('cvl-name'),
        speaking: v('cvl-spk'),
        listening: v('cvl-lst'),
        reading: v('cvl-rd'),
        writing: v('cvl-wr'),
        sort_order: Number(v('cvl-ord') || 1),
        is_published: true
      },
      'Language saved!'
    );
    if (ok) cvUiState.editLangId = null;
  });
  ws.querySelectorAll<HTMLButtonElement>('[data-cvl-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      cvUiState.editLangId = Number(b.dataset.cvlEdit);
      renderCvManagerTab(ws, ctx);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-cvl-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this language entry?')) {
        void ctx.onMutate('cv_language', 'delete', { id: Number(b.dataset.cvlDel) }, 'Language deleted.');
      }
    })
  );

  // References CRUD & Privacy Controls
  document.getElementById('cvr-save')?.addEventListener('click', async () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement).value;
    const ok = await ctx.onMutate(
      'cv_reference',
      'upsert',
      {
        id: cvUiState.editRefId || undefined,
        name: v('cvr-name'),
        position: v('cvr-pos'),
        organization: v('cvr-org'),
        phone: v('cvr-ph'),
        email: v('cvr-em'),
        sort_order: Number(v('cvr-ord') || 1),
        is_visible_public: false,
        include_in_pdf: false
      },
      'Reference saved (hidden by default until toggled ON).'
    );
    if (ok) cvUiState.editRefId = null;
  });
  ws.querySelectorAll<HTMLButtonElement>('[data-cvr-pub]').forEach((b) =>
    b.addEventListener('click', () =>
      ctx.onMutate('cv_reference', 'toggle_public', { id: Number(b.dataset.cvrPub) }, 'Public visibility toggled.')
    )
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-cvr-pdf]').forEach((b) =>
    b.addEventListener('click', () =>
      ctx.onMutate('cv_reference', 'toggle_pdf', { id: Number(b.dataset.cvrPdf) }, 'PDF inclusion toggled.')
    )
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-cvr-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      cvUiState.editRefId = Number(b.dataset.cvrEdit);
      renderCvManagerTab(ws, ctx);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-cvr-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this reference permanently?')) {
        void ctx.onMutate('cv_reference', 'delete', { id: Number(b.dataset.cvrDel) }, 'Reference deleted.');
      }
    })
  );
}
