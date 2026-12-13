import type {
  AppearanceSettings,
  AuditLogEntry,
  CertificateItem,
  ContactInboxRecord,
  ContactSettings,
  CvConfig,
  CvLanguageItem,
  CvReferenceItem,
  CvVersionRecord,
  EducationItem,
  ExperienceItem,
  MediaItem,
  PageSetting,
  ProjectItem,
  PublicationItem,
  SiteProfile,
  SkillItem
} from '../database/cmsTypes';
import { renderCvManagerTab } from './cvManager';

type AdminTab =
  | 'overview'
  | 'cv'
  | 'profile'
  | 'experiences'
  | 'education'
  | 'skills'
  | 'projects'
  | 'gallery'
  | 'certificates'
  | 'publications'
  | 'media'
  | 'appearance'
  | 'inbox'
  | 'security';

interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: string;
}

interface AdminStats {
  totalVisitors: number;
  visitorsToday: number;
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalExperiences: number;
  totalEducation: number;
  totalSkills: number;
  totalCertificates: number;
  totalPublications: number;
  totalGalleryImages: number;
  totalMedia: number;
  totalContacts: number;
  unreadContacts: number;
  lastUpdatedAt: string;
  recentVisitors: Array<{ day: string; views: number }>;
  recentActivity: AuditLogEntry[];
}

interface AdminCollections {
  profile: SiteProfile;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  publications: PublicationItem[];
  media: MediaItem[];
  pages: PageSetting[];
  appearance: AppearanceSettings;
  contacts: ContactInboxRecord[];
  contactSettings: ContactSettings;
  cvPublished: CvConfig;
  cvDraft: CvConfig | null;
  cvLanguages: CvLanguageItem[];
  cvReferences: CvReferenceItem[];
  cvVersions: CvVersionRecord[];
}

interface AdminState {
  admin: AdminUser | null;
  csrfToken: string;
  tab: AdminTab;
  search: string;
  stats: AdminStats | null;
  collections: AdminCollections | null;
  appearanceDraft: AppearanceSettings | null;
  hasPreviousAppearance: boolean;
  smtpConfigured: boolean;
  emailProvider: string;
  editId: Record<string, number | null>;
  projectScreenshotsDraft: string[];
  mediaFilter: 'all' | 'image' | 'Gallery' | 'Background' | 'Certificate' | 'Video';
  inboxFilter: 'all' | 'unread' | 'archived';
  inboxDateFilter: 'all' | 'today' | '7d' | '30d';
  inboxSubjectFilter: string;
  auditSearch: string;
  pageOffset: Record<string, number>;
}

const PAGE_SIZE = 12;

const TAB_TITLES: Record<AdminTab, { title: string; sub: string }> = {
  overview: { title: 'Dashboard Overview', sub: 'CMS / Live Neon Metrics' },
  cv: { title: 'CV Management & PDF Builder', sub: 'Split-Screen Studio' },
  profile: { title: 'Profile, Hero, Bio & Footer', sub: 'Homepage & About' },
  experiences: { title: 'Experience Management', sub: 'Career Timeline' },
  education: { title: 'Education & Training', sub: 'Academic Journey' },
  skills: { title: 'Skills & Competencies', sub: 'Skill Meters' },
  projects: { title: 'Projects Portfolio', sub: 'Software & Innovations' },
  gallery: { title: 'Photography Gallery', sub: 'Albums & Showcase' },
  certificates: { title: 'Certificates & Credentials', sub: 'Awards & Docs' },
  publications: { title: 'Publications & Articles', sub: 'Ministry & Research' },
  media: { title: 'Media Library', sub: 'All Uploaded Assets' },
  appearance: { title: 'Pages, Theme & Appearance', sub: 'Navigation, Backgrounds & Preview' },
  inbox: { title: 'Contact Inbox & Settings', sub: 'Visitor Inquiries' },
  security: { title: 'Security, Audit & Backup', sub: 'Account & JSON Recovery' }
};

const state: AdminState = {
  admin: null,
  csrfToken: '',
  tab: 'overview',
  search: '',
  stats: null,
  collections: null,
  appearanceDraft: null,
  hasPreviousAppearance: false,
  smtpConfigured: false,
  emailProvider: 'none',
  editId: {},
  projectScreenshotsDraft: [],
  mediaFilter: 'all',
  inboxFilter: 'all',
  inboxDateFilter: 'all',
  inboxSubjectFilter: 'all',
  auditSearch: '',
  pageOffset: {}
};

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeAssetUrl(raw: string): string {
  const url = String(raw || '').trim();
  if (!url) return '';
  if (/^(https?:|data:|\/)/i.test(url)) return url;
  return '/' + url.replace(/^(\.\.\/|\.\/)+/, '');
}

function formatDate(raw: string | undefined | null): string {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 16);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function showToast(msg: string, isError = false): void {
  const toast = document.getElementById('admin-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.style.borderColor = isError ? 'rgba(248,113,113,0.75)' : 'rgba(52,211,153,0.75)';
  toast.style.background = isError ? 'rgba(69,10,10,0.94)' : 'rgba(6,44,34,0.95)';
  toast.classList.remove('hidden');
  toast.classList.add('show');
  window.setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hidden');
  }, 3600);
}

function handleSessionExpired(): void {
  state.admin = null;
  state.csrfToken = '';
  if (window.location.pathname !== '/admin/login') {
    window.history.replaceState({}, '', '/admin/login');
  }
  const loginView = document.getElementById('login-view');
  const dashView = document.getElementById('dashboard-view');
  loginView?.classList.remove('hidden');
  dashView?.classList.add('hidden');
  showToast('Session expired. Please sign in again.', true);
}

async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
  const data = await res.json();
  if (res.status === 401 && url !== '/api/admin/auth') {
    handleSessionExpired();
    throw new Error('Authentication expired.');
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

async function apiPost<T>(url: string, body: unknown, method: 'POST' | 'DELETE' = 'POST'): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (state.csrfToken) headers['X-CSRF-Token'] = state.csrfToken;
  const res = await fetch(url, {
    method,
    credentials: 'include',
    headers,
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (res.status === 401 && url !== '/api/admin/auth') {
    handleSessionExpired();
    throw new Error('Authentication expired.');
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

function readFileAsBase64(file: File): Promise<{ mimeType: string; base64Data: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const comma = result.indexOf(',');
      const base64Data = comma >= 0 ? result.slice(comma + 1) : result;
      resolve({ mimeType: file.type || 'application/octet-stream', base64Data });
    };
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

async function uploadMediaFile(
  file: File,
  options: {
    title?: string;
    category: string;
    caption?: string;
    album?: string;
    sort_order?: number;
    is_featured?: boolean;
    is_published?: boolean;
  }
): Promise<{ id: number; file_url: string; created_at: string }> {
  const { mimeType, base64Data } = await readFileAsBase64(file);
  const res = await apiPost<{ ok: boolean; media: { id: number; file_url: string; created_at: string } }>(
    '/api/admin/upload',
    {
      title: options.title || file.name.replace(/\.[^.]+$/, ''),
      category: options.category,
      mimeType,
      base64Data,
      caption: options.caption || '',
      album: options.album || 'Portfolio',
      sort_order: options.sort_order ?? 0,
      is_featured: Boolean(options.is_featured),
      is_published: options.is_published !== false
    }
  );
  return res.media;
}

async function cmsMutate(
  entity: string,
  action: string,
  data: Record<string, unknown>,
  successMessage?: string
): Promise<boolean> {
  try {
    const res = await apiPost<{
      ok: boolean;
      stats: AdminStats;
      collections: AdminCollections;
      appearanceDraft?: AppearanceSettings | null;
      hasPreviousAppearance?: boolean;
    }>('/api/admin/cms', { entity, action, data });
    state.stats = res.stats;
    state.collections = res.collections;
    state.appearanceDraft = res.appearanceDraft ?? null;
    state.hasPreviousAppearance = Boolean(res.hasPreviousAppearance);
    if (successMessage) showToast(successMessage);
    updateInboxBadge();
    renderWorkspace();
    return true;
  } catch (err) {
    showToast((err as Error).message, true);
    return false;
  }
}

function updateInboxBadge(): void {
  const badge = document.getElementById('inbox-badge');
  const unread = state.stats?.unreadContacts ?? 0;
  if (badge) {
    badge.textContent = String(unread);
    badge.style.display = unread > 0 ? 'inline-block' : 'none';
  }
}

function openModal(title: string, bodyHtml: string): HTMLElement | null {
  const modal = document.getElementById('adm-modal');
  const titleEl = document.getElementById('adm-modal-title');
  const bodyEl = document.getElementById('adm-modal-body');
  if (!modal || !titleEl || !bodyEl) return null;
  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;
  modal.classList.remove('hidden');
  return bodyEl;
}

function closeModal(): void {
  const modal = document.getElementById('adm-modal');
  modal?.classList.add('hidden');
}

function openMediaPickerModal(onSelect: (url: string, item: MediaItem) => void, filterImageOnly = false): void {
  const media = (state.collections?.media || []).filter(
    (m) => !filterImageOnly || m.mime_type.startsWith('image/')
  );
  const body = openModal(
    'Pick from Media Library',
    media.length === 0
      ? '<p class="adm-muted-note">No matching files uploaded yet. Upload a file first in Media Library or Gallery.</p>'
      : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:0.8rem;">
          ${media
            .map((m) => {
              const imgUrl = normalizeAssetUrl(m.file_url);
              const thumb = m.mime_type.startsWith('image/')
                ? `<img src="${esc(imgUrl)}" alt="${esc(m.title)}" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:0.45rem;" />`
                : `<div style="height:110px;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.55);border-radius:8px;margin-bottom:0.45rem;"><i class="fa-solid fa-file-lines fa-2x"></i></div>`;
              return `<div class="panel" style="padding:0.65rem;margin:0;cursor:pointer;" data-pick-media="${m.id}">
                ${thumb}
                <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m.title)}</div>
                <div class="adm-muted-note" style="font-size:0.72rem;margin:0;">${esc(m.category)}</div>
              </div>`;
            })
            .join('')}
        </div>`
  );
  if (!body) return;
  body.querySelectorAll<HTMLElement>('[data-pick-media]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = Number(el.dataset.pickMedia);
      const item = media.find((m) => m.id === id);
      if (item) {
        onSelect(item.file_url, item);
        closeModal();
      }
    });
  });
}

function triggerSingleUploadAndSet(
  targetInputId: string,
  category: string,
  accept = 'image/*',
  onDone?: (url: string) => void
): void {
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = accept;
  picker.onchange = async () => {
    const file = picker.files?.[0];
    if (!file) return;
    try {
      showToast(`Uploading ${file.name}...`);
      const uploaded = await uploadMediaFile(file, { category });
      const input = document.getElementById(targetInputId) as HTMLInputElement | null;
      if (input) input.value = uploaded.file_url;
      await refreshDashboard(true);
      if (onDone) onDone(uploaded.file_url);
      showToast('File uploaded! Click Save to publish changes.');
    } catch (err) {
      showToast((err as Error).message, true);
    }
  };
  picker.click();
}

function paginateItems<T>(items: T[], key: string): { slice: T[]; page: number; totalPages: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  let page = state.pageOffset[key] || 1;
  if (page > totalPages) page = totalPages;
  if (page < 1) page = 1;
  state.pageOffset[key] = page;
  const start = (page - 1) * PAGE_SIZE;
  return { slice: items.slice(start, start + PAGE_SIZE), page, totalPages };
}

function renderPaginationHtml(key: string, page: number, totalPages: number, totalCount: number): string {
  if (totalPages <= 1) return '';
  return `<div class="pagination-bar" data-pg-key="${esc(key)}">
    <button type="button" class="btn btn-sm btn-secondary" data-pg-nav="prev" ${page <= 1 ? 'disabled' : ''}>Prev</button>
    <span>Page ${page} of ${totalPages} (${totalCount} items)</span>
    <button type="button" class="btn btn-sm btn-secondary" data-pg-nav="next" ${page >= totalPages ? 'disabled' : ''}>Next</button>
  </div>`;
}

function bindPagination(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('.pagination-bar').forEach((bar) => {
    const key = bar.dataset.pgKey || '';
    bar.querySelectorAll<HTMLButtonElement>('[data-pg-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = state.pageOffset[key] || 1;
        state.pageOffset[key] = btn.dataset.pgNav === 'next' ? cur + 1 : Math.max(1, cur - 1);
        renderWorkspace();
      });
    });
  });
}

function renderRichToolbarHtml(targetId: string): string {
  return `<div class="rte-toolbar" data-rte-for="${esc(targetId)}">
    <button type="button" class="rte-btn" data-rte-cmd="bold" title="Wrap with bold"><strong>B</strong></button>
    <button type="button" class="rte-btn" data-rte-cmd="italic" title="Wrap with italic"><em>I</em></button>
    <button type="button" class="rte-btn" data-rte-cmd="link" title="Insert link"><i class="fa-solid fa-link"></i> Link</button>
    <button type="button" class="rte-btn" data-rte-cmd="img" title="Insert Media image"><i class="fa-solid fa-image"></i> Insert Image</button>
  </div>`;
}

function bindRichToolbars(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('.rte-toolbar').forEach((bar) => {
    const targetId = bar.dataset.rteFor || '';
    bar.querySelectorAll<HTMLButtonElement>('[data-rte-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const area = document.getElementById(targetId) as HTMLTextAreaElement | null;
        if (!area) return;
        const start = area.selectionStart || 0;
        const end = area.selectionEnd || 0;
        const selected = area.value.slice(start, end);
        const cmd = btn.dataset.rteCmd;
        if (cmd === 'bold') {
          const replacement = `**${selected || 'bold text'}**`;
          area.setRangeText(replacement, start, end, 'select');
          area.focus();
        } else if (cmd === 'italic') {
          const replacement = `*${selected || 'italic text'}*`;
          area.setRangeText(replacement, start, end, 'select');
          area.focus();
        } else if (cmd === 'link') {
          const url = window.prompt('Enter URL (e.g. https://...):', 'https://');
          if (!url) return;
          const label = selected || 'Reference Link';
          area.setRangeText(`[${label}](${url.trim()})`, start, end, 'end');
          area.focus();
        } else if (cmd === 'img') {
          openMediaPickerModal((url, item) => {
            area.setRangeText(`![${item.title}](${url})`, start, end, 'end');
            area.focus();
          }, true);
        }
      });
    });
  });
}

function renderStatusBadge(published: boolean): string {
  return published
    ? '<span class="badge pub">Published</span>'
    : '<span class="badge draft">Draft</span>';
}

function openProjectPreviewModal(proj: Partial<ProjectItem>): void {
  const cover = normalizeAssetUrl(proj.screenshot_url || '');
  const shots = Array.isArray(proj.screenshots) ? proj.screenshots : [];
  const techs = Array.isArray(proj.technologies) ? proj.technologies : [];
  openModal(
    `Preview: ${proj.title || 'Untitled Project'}`,
    `<div style="display:grid;gap:1rem;">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
        <span class="badge pub">${esc(proj.category || 'Project')}</span>
        ${renderStatusBadge(Boolean(proj.is_published))}
      </div>
      ${cover ? `<img src="${esc(cover)}" alt="${esc(proj.title)}" style="width:100%;max-height:280px;object-fit:cover;border-radius:12px;border:1px solid rgba(148,163,184,0.22);" />` : ''}
      <p style="margin:0;color:#e2e8f0;line-height:1.65;">${esc(proj.description || '')}</p>
      <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
        ${techs.map((t) => `<span class="badge">${esc(t)}</span>`).join('')}
      </div>
      ${
        shots.length > 0
          ? `<div>
              <p class="adm-muted-note" style="margin-bottom:0.4rem;">Additional Screenshots (${shots.length})</p>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:0.55rem;">
                ${shots
                  .map((s) => `<img src="${esc(normalizeAssetUrl(s))}" alt="Screenshot" style="width:100%;height:90px;object-fit:cover;border-radius:8px;" />`)
                  .join('')}
              </div>
            </div>`
          : ''
      }
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
        ${proj.live_url ? `<a href="${esc(proj.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm"><i class="fa-solid fa-up-right-from-square"></i> Live URL</a>` : ''}
        ${proj.github_url ? `<a href="${esc(proj.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary"><i class="fa-brands fa-github"></i> GitHub</a>` : ''}
      </div>
    </div>`
  );
}

// =========================================================================
// AUTHENTICATION & BOOTSTRAP
// =========================================================================

async function checkSessionAndBoot(): Promise<void> {
  try {
    const res = await fetch('/api/admin/auth', { credentials: 'include', cache: 'no-store' });
    const data = await res.json();
    if (res.ok && data.authenticated && data.admin) {
      state.admin = data.admin;
      state.csrfToken = data.csrfToken || '';
      await enterDashboard();
    } else {
      if (window.location.pathname === '/admin') {
        window.history.replaceState({}, '', '/admin/login');
      }
    }
  } catch {
    // Stay on login view
  }
}

async function enterDashboard(): Promise<void> {
  if (window.location.pathname === '/admin/login') {
    window.history.replaceState({}, '', '/admin');
  }
  document.getElementById('login-view')?.classList.add('hidden');
  document.getElementById('dashboard-view')?.classList.remove('hidden');
  const pill = document.getElementById('admin-user-pill');
  if (pill && state.admin) {
    pill.textContent = `${state.admin.email || state.admin.username} (${state.admin.role})`;
  }
  await refreshDashboard();
}

async function refreshDashboard(skipRender = false): Promise<void> {
  const data = await apiGet<{
    stats: AdminStats;
    collections: AdminCollections;
    admin: AdminUser;
    appearanceDraft: AppearanceSettings | null;
    hasPreviousAppearance: boolean;
    smtpConfigured: boolean;
    emailProvider?: string;
  }>('/api/admin/cms');
  state.stats = data.stats;
  state.collections = data.collections;
  state.admin = data.admin;
  state.appearanceDraft = data.appearanceDraft;
  state.hasPreviousAppearance = data.hasPreviousAppearance;
  state.smtpConfigured = Boolean(data.smtpConfigured);
  state.emailProvider = data.emailProvider || 'none';
  updateInboxBadge();
  if (!skipRender) renderWorkspace();
}

function setupShellListeners(): void {
  const loginForm = document.getElementById('login-form') as HTMLFormElement | null;
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    const btn = document.getElementById('login-submit-btn') as HTMLButtonElement | null;
    if (errEl) errEl.textContent = '';
    if (btn) btn.disabled = true;

    const username = (document.getElementById('login-username') as HTMLInputElement).value.trim();
    const password = (document.getElementById('login-password') as HTMLInputElement).value;
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) {
        if (errEl) errEl.textContent = data.error || 'Authentication failed.';
        return;
      }
      state.admin = data.admin;
      state.csrfToken = data.csrfToken || '';
      await enterDashboard();
    } catch {
      if (errEl) errEl.textContent = 'Network error. Please try again.';
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // Password Reset Drawer
  document.getElementById('toggle-reset-btn')?.addEventListener('click', () => {
    document.getElementById('reset-panel')?.classList.toggle('hidden');
  });

  document.getElementById('request-reset-btn')?.addEventListener('click', async () => {
    const email = (document.getElementById('reset-email') as HTMLInputElement).value.trim();
    const statusEl = document.getElementById('reset-status');
    if (!email) {
      if (statusEl) statusEl.textContent = 'Please enter your administrator email address.';
      return;
    }
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request_reset', email })
      });
      const data = await res.json();
      if (statusEl) statusEl.textContent = data.message || data.error || 'Request processed.';
    } catch {
      if (statusEl) statusEl.textContent = 'Failed to request reset token.';
    }
  });

  document.getElementById('confirm-reset-btn')?.addEventListener('click', async () => {
    const email = (document.getElementById('reset-email') as HTMLInputElement).value.trim();
    const token = (document.getElementById('reset-token') as HTMLInputElement).value.trim();
    const newPassword = (document.getElementById('reset-new-password') as HTMLInputElement).value;
    const statusEl = document.getElementById('reset-status');
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_password', email, token, newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        if (statusEl) statusEl.textContent = data.error || 'Reset failed.';
        return;
      }
      if (statusEl) statusEl.textContent = data.message || 'Password updated. Sign in above.';
      showToast('Admin password reset successfully.');
    } catch {
      if (statusEl) statusEl.textContent = 'Network error during reset.';
    }
  });

  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    try {
      await apiPost('/api/admin/auth', {}, 'DELETE');
    } catch {
      // Ignore error and force client reset
    }
    state.admin = null;
    state.csrfToken = '';
    window.history.replaceState({}, '', '/admin/login');
    document.getElementById('dashboard-view')?.classList.add('hidden');
    document.getElementById('login-view')?.classList.remove('hidden');
  });

  document.getElementById('mobile-sidebar-btn')?.addEventListener('click', () => {
    document.getElementById('admin-sidebar')?.classList.toggle('open');
  });

  document.querySelectorAll<HTMLButtonElement>('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab as AdminTab;
      if (tab) switchTab(tab);
    });
  });

  document.getElementById('admin-search')?.addEventListener('input', (e) => {
    state.search = (e.target as HTMLInputElement).value.trim().toLowerCase();
    renderWorkspace();
  });

  document.getElementById('adm-modal-close')?.addEventListener('click', closeModal);
  document.getElementById('adm-modal')?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).id === 'adm-modal') closeModal();
  });
}

function switchTab(tab: AdminTab): void {
  state.tab = tab;
  state.editId[tab] = null;
  if (tab === 'projects') state.projectScreenshotsDraft = [];
  document.querySelectorAll('.nav-item').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-tab') === tab);
  });
  document.getElementById('admin-sidebar')?.classList.remove('open');
  const meta = TAB_TITLES[tab];
  const titleEl = document.getElementById('crumb-title');
  const subEl = document.getElementById('crumb-sub');
  if (titleEl) titleEl.textContent = meta.title;
  if (subEl) subEl.textContent = meta.sub;
  renderWorkspace();
}

function focusEditForm(ws: HTMLElement): void {
  const panel = ws.querySelector<HTMLElement>('.panel');
  if (panel) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const firstInput = ws.querySelector<HTMLInputElement | HTMLTextAreaElement>('.panel input, .panel textarea');
  firstInput?.focus({ preventScroll: true });
}

function renderWorkspace(): void {
  const ws = document.getElementById('admin-workspace');
  if (!ws || !state.collections || !state.stats) return;
  switch (state.tab) {
    case 'overview':
      renderOverview(ws);
      break;
    case 'cv':
      renderCvManagerTab(ws, {
        profile: state.collections.profile,
        cvPublished: state.collections.cvPublished,
        cvDraft: state.collections.cvDraft,
        experiences: state.collections.experiences,
        education: state.collections.education,
        skills: state.collections.skills,
        certificates: state.collections.certificates,
        projects: state.collections.projects,
        languages: state.collections.cvLanguages,
        references: state.collections.cvReferences,
        versions: state.collections.cvVersions,
        onMutate: cmsMutate,
        onJumpTab: (t) => switchTab(t),
        onUploadSingle: (targetId, category, onDone) => triggerSingleUploadAndSet(targetId, category, 'image/*', onDone),
        onPickMedia: (onSelect) => openMediaPickerModal((url) => onSelect(url), true),
        showToast
      });
      break;
    case 'profile':
      renderProfileTab(ws);
      break;
    case 'experiences':
      renderExperiencesTab(ws);
      break;
    case 'education':
      renderEducationTab(ws);
      break;
    case 'skills':
      renderSkillsTab(ws);
      break;
    case 'projects':
      renderProjectsTab(ws);
      break;
    case 'gallery':
      renderGalleryTab(ws);
      break;
    case 'certificates':
      renderCertificatesTab(ws);
      break;
    case 'publications':
      renderPublicationsTab(ws);
      break;
    case 'media':
      renderMediaTab(ws);
      break;
    case 'appearance':
      renderAppearanceTab(ws);
      break;
    case 'inbox':
      renderInboxTab(ws);
      break;
    case 'security':
      renderSecurityTab(ws);
      break;
  }
  bindPagination(ws);
  bindRichToolbars(ws);
}

// =========================================================================
// TAB 1: DASHBOARD OVERVIEW
// =========================================================================

function renderOverview(ws: HTMLElement): void {
  const s = state.stats!;
  const maxViews = Math.max(...s.recentVisitors.map((v) => v.views), 1);

  ws.innerHTML = `
    <div class="stat-grid">
      <div class="stat-card stat-clickable" data-jump="projects" style="border-top-color:#10b981;">
        <div class="stat-card-top"><div class="stat-label">Projects (Total)</div><span class="stat-icon"><i class="fa-solid fa-rocket"></i></span></div>
        <div class="stat-val">${s.totalProjects}</div>
        <div class="stat-sub">${s.publishedProjects} published &bull; ${s.draftProjects} drafts</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="experiences" style="border-top-color:#38bdf8;">
        <div class="stat-card-top"><div class="stat-label">Experiences</div><span class="stat-icon sky"><i class="fa-solid fa-briefcase"></i></span></div>
        <div class="stat-val">${s.totalExperiences}</div>
        <div class="stat-sub">Career roles tracked</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="certificates" style="border-top-color:#fbbf24;">
        <div class="stat-card-top"><div class="stat-label">Certificates</div><span class="stat-icon amber"><i class="fa-solid fa-award"></i></span></div>
        <div class="stat-val">${s.totalCertificates}</div>
        <div class="stat-sub">${s.totalEducation} education records</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="gallery" style="border-top-color:#10b981;">
        <div class="stat-card-top"><div class="stat-label">Gallery Photos</div><span class="stat-icon"><i class="fa-solid fa-images"></i></span></div>
        <div class="stat-val">${s.totalGalleryImages}</div>
        <div class="stat-sub">${s.totalMedia} total media assets</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="publications" style="border-top-color:#fb923c;">
        <div class="stat-card-top"><div class="stat-label">Publications</div><span class="stat-icon orange"><i class="fa-solid fa-book-open"></i></span></div>
        <div class="stat-val">${s.totalPublications}</div>
        <div class="stat-sub">${s.totalSkills} skills listed</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="inbox" style="border-top-color:#38bdf8;">
        <div class="stat-card-top"><div class="stat-label">Contact Inbox</div><span class="stat-icon sky"><i class="fa-solid fa-envelope"></i></span></div>
        <div class="stat-val">${s.totalContacts}</div>
        <div class="stat-sub">${s.unreadContacts} unread inquiries</div>
      </div>
      <div class="stat-card" style="border-top-color:#10b981;">
        <div class="stat-card-top"><div class="stat-label">Total Visitors</div><span class="stat-icon"><i class="fa-solid fa-chart-line"></i></span></div>
        <div class="stat-val">${s.totalVisitors}</div>
        <div class="stat-sub">${s.visitorsToday} visits today</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="cv" style="border-top-color:#fbbf24;">
        <div class="stat-card-top"><div class="stat-label">Last Updated</div><span class="stat-icon amber"><i class="fa-solid fa-clock-rotate-left"></i></span></div>
        <div class="stat-val" style="font-size:1.02rem;line-height:1.35;">${esc(formatDate(s.lastUpdatedAt))}</div>
        <div class="stat-sub">${state.appearanceDraft ? 'Unpublished theme draft' : 'Public site & CV live'}</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3><i class="fa-solid fa-bolt"></i> Quick Management Shortcuts</h3>
        <a href="/" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Public Portfolio</a>
      </div>
      <div class="shortcut-grid">
        <button type="button" class="shortcut-card" data-jump="cv"><i class="fa-solid fa-file-pdf"></i> CV &amp; PDF Studio</button>
        <button type="button" class="shortcut-card" data-jump="profile"><i class="fa-solid fa-id-card"></i> Edit Bio &amp; Hero</button>
        <button type="button" class="shortcut-card" data-jump="projects"><i class="fa-solid fa-diagram-project"></i> Manage Projects</button>
        <button type="button" class="shortcut-card" data-jump="gallery"><i class="fa-solid fa-images"></i> Upload Gallery</button>
        <button type="button" class="shortcut-card" data-jump="experiences"><i class="fa-solid fa-briefcase"></i> Update Career</button>
        <button type="button" class="shortcut-card" data-jump="appearance"><i class="fa-solid fa-palette"></i> Backgrounds &amp; Theme</button>
        <button type="button" class="shortcut-card" data-jump="inbox"><i class="fa-solid fa-envelope"></i> Contact Inbox (${s.unreadContacts})</button>
      </div>
    </div>

    <div class="form-grid">
      <div class="panel">
        <div class="panel-head"><h3>7-Day Visitor Traffic</h3><span class="badge pub">Live Neon Analytics</span></div>
        ${
          s.recentVisitors.length === 0
            ? '<p class="adm-muted-note">No visitor telemetry logged yet. Visit public pages to record views.</p>'
            : `<div class="chart-bars">
                ${s.recentVisitors
                  .map((v) => {
                    const h = Math.max(12, Math.round((v.views / maxViews) * 140));
                    return `<div class="bar-col"><div class="bar-val">${v.views}</div><div class="bar-fill" style="height:${h}px"></div><div class="bar-day">${esc(v.day)}</div></div>`;
                  })
                  .join('')}
              </div>`
        }
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Recent CMS Activity</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>When</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
            <tbody>
              ${s.recentActivity
                .slice(0, 8)
                .map(
                  (a) => `<tr>
                    <td style="white-space:nowrap;">${esc(formatDate(a.created_at))}</td>
                    <td><span class="badge">${esc(a.action)}</span></td>
                    <td>${esc(a.entity_type)} #${esc(a.entity_id)}</td>
                    <td>${esc(a.details)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  ws.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.jump as AdminTab;
      if (t) switchTab(t);
    });
  });
}

// =========================================================================
// TAB 2: PROFILE, BIO, HERO, CONTACT & FOOTER
// =========================================================================

function renderProfileTab(ws: HTMLElement): void {
  const p = state.collections!.profile;
  const bioText = Array.isArray(p.bio_paragraphs) ? p.bio_paragraphs.join('\n') : '';

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>Public Profile, Hero, About Bio, Contact Info &amp; Footer</h3>
        <button id="save-profile-btn" type="button" class="btn"><i class="fa-solid fa-floppy-disk"></i> Save &amp; Publish Profile</button>
      </div>
      <div class="form-grid">
        <div class="field"><label>Full Name</label><input id="pf-name" value="${esc(p.full_name)}" /></div>
        <div class="field"><label>Hero Headline</label><input id="pf-headline" value="${esc(p.headline)}" /></div>
        <div class="field"><label>Hero Subtitle</label><input id="pf-subtitle" value="${esc(p.subtitle)}" /></div>
        <div class="field"><label>Current Role Title</label><input id="pf-cur-title" value="${esc(p.current_title)}" /></div>
        <div class="field"><label>Current Organization</label><input id="pf-cur-org" value="${esc(p.current_organization)}" /></div>
        <div class="field"><label>Current Employment Period</label><input id="pf-cur-period" value="${esc(p.current_period)}" /></div>
        <div class="field"><label>Public Email</label><input id="pf-email" value="${esc(p.email)}" /></div>
        <div class="field"><label>Phone Number</label><input id="pf-phone" value="${esc(p.phone)}" /></div>
        <div class="field"><label>Location</label><input id="pf-location" value="${esc(p.location)}" /></div>
        <div class="field"><label>GitHub URL</label><input id="pf-github" value="${esc(p.github_url)}" /></div>
        <div class="field"><label>LinkedIn URL</label><input id="pf-linkedin" value="${esc(p.linkedin_url)}" /></div>
        <div class="field"><label>X / Twitter URL</label><input id="pf-twitter" value="${esc(p.twitter_url)}" /></div>
        <div class="field"><label>YouTube ICT Channel URL</label><input id="pf-yt-ict" value="${esc(p.youtube_ict_url)}" /></div>
        <div class="field"><label>YouTube Ministry Channel URL</label><input id="pf-yt-min" value="${esc(p.youtube_ministry_url)}" /></div>
        <div class="field"><label>WhatsApp Channel URL</label><input id="pf-wa" value="${esc(p.whatsapp_channel_url)}" /></div>
        <div class="field">
          <label>Profile Portrait URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pf-avatar" value="${esc(p.profile_image_url)}" />
            <button type="button" id="pf-avatar-up" class="btn btn-sm btn-secondary" title="Upload new photo"><i class="fa-solid fa-upload"></i></button>
            <button type="button" id="pf-avatar-pick" class="btn btn-sm btn-secondary" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
          </div>
        </div>
        <div class="field">
          <label>Hero Accent Image URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pf-heroimg" value="${esc(p.hero_image_url)}" />
            <button type="button" id="pf-hero-up" class="btn btn-sm btn-secondary" title="Upload hero image"><i class="fa-solid fa-upload"></i></button>
            <button type="button" id="pf-hero-pick" class="btn btn-sm btn-secondary" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
          </div>
        </div>
        <div class="field">
          <label>CV Document URL (PDF)</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pf-cv" value="${esc(p.cv_file_url)}" />
            <button type="button" id="pf-cv-up" class="btn btn-sm btn-secondary" title="Upload PDF CV"><i class="fa-solid fa-file-pdf"></i></button>
          </div>
        </div>
        <div class="field full">
          <label>Hero Intro Summary</label>
          <textarea id="pf-intro">${esc(p.intro)}</textarea>
        </div>
        <div class="field full">
          <label>About Page Bio Paragraphs (One paragraph per line — commas preserved)</label>
          ${renderRichToolbarHtml('pf-bio')}
          <textarea id="pf-bio" style="min-height:145px;">${esc(bioText)}</textarea>
        </div>
        <div class="field full">
          <label>Footer Bio Blurb</label>
          <textarea id="pf-footer-about" style="min-height:72px;">${esc(p.footer_about)}</textarea>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Administrator Account &amp; Password Security</h3>
        <span class="badge pub">${esc(state.admin?.email || state.admin?.username || '')}</span>
      </div>
      <p class="adm-muted-note">
        Signed in as full administrator (${esc(state.admin?.role || 'super_admin')}). For security, we recommend changing your initial password right after your first login.
      </p>
      <div class="form-grid">
        <div class="field"><label>Current Password</label><input id="pf-cur-pw" type="password" autocomplete="current-password" placeholder="Enter current password" /></div>
        <div class="field"><label>New Password (min 8 characters)</label><input id="pf-new-pw" type="password" autocomplete="new-password" minlength="8" placeholder="Create strong new password" /></div>
        <div class="field full"><label>Confirm New Password</label><input id="pf-conf-pw" type="password" autocomplete="new-password" minlength="8" placeholder="Re-enter new password" /></div>
      </div>
      <button id="pf-pw-save-btn" type="button" class="btn btn-secondary"><i class="fa-solid fa-key"></i> Update Administrator Password</button>
    </div>
  `;

  document.getElementById('pf-avatar-up')?.addEventListener('click', () => triggerSingleUploadAndSet('pf-avatar', 'Profile'));
  document.getElementById('pf-avatar-pick')?.addEventListener('click', () =>
    openMediaPickerModal((url) => ((document.getElementById('pf-avatar') as HTMLInputElement).value = url), true)
  );
  document.getElementById('pf-hero-up')?.addEventListener('click', () => triggerSingleUploadAndSet('pf-heroimg', 'Background'));
  document.getElementById('pf-hero-pick')?.addEventListener('click', () =>
    openMediaPickerModal((url) => ((document.getElementById('pf-heroimg') as HTMLInputElement).value = url), true)
  );
  document.getElementById('pf-cv-up')?.addEventListener('click', () => triggerSingleUploadAndSet('pf-cv', 'CV', 'application/pdf'));

  document.getElementById('save-profile-btn')?.addEventListener('click', async () => {
    const val = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement).value;
    await cmsMutate(
      'profile',
      'upsert',
      {
        full_name: val('pf-name'),
        headline: val('pf-headline'),
        subtitle: val('pf-subtitle'),
        current_title: val('pf-cur-title'),
        current_organization: val('pf-cur-org'),
        current_period: val('pf-cur-period'),
        email: val('pf-email'),
        phone: val('pf-phone'),
        location: val('pf-location'),
        github_url: val('pf-github'),
        linkedin_url: val('pf-linkedin'),
        twitter_url: val('pf-twitter'),
        youtube_ict_url: val('pf-yt-ict'),
        youtube_ministry_url: val('pf-yt-min'),
        whatsapp_channel_url: val('pf-wa'),
        profile_image_url: val('pf-avatar'),
        hero_image_url: val('pf-heroimg'),
        cv_file_url: val('pf-cv'),
        intro: val('pf-intro'),
        bio_paragraphs: val('pf-bio'),
        footer_about: val('pf-footer-about')
      },
      'Profile and public website sections updated!'
    );
  });

  document.getElementById('pf-pw-save-btn')?.addEventListener('click', async () => {
    const currentPassword = (document.getElementById('pf-cur-pw') as HTMLInputElement).value;
    const newPassword = (document.getElementById('pf-new-pw') as HTMLInputElement).value;
    const confirmPassword = (document.getElementById('pf-conf-pw') as HTMLInputElement).value;
    if (!currentPassword || newPassword.length < 8) {
      showToast('Enter your current password and a new password (min 8 chars).', true);
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New password and confirmation do not match.', true);
      return;
    }
    const ok = await cmsMutate('password', 'upsert', { currentPassword, newPassword }, 'Administrator password updated cleanly!');
    if (ok) {
      (document.getElementById('pf-cur-pw') as HTMLInputElement).value = '';
      (document.getElementById('pf-new-pw') as HTMLInputElement).value = '';
      (document.getElementById('pf-conf-pw') as HTMLInputElement).value = '';
    }
  });
}

// =========================================================================
// TAB 3: EXPERIENCES (+ CURRENT ROLE GUARD)
// =========================================================================

function renderExperiencesTab(ws: HTMLElement): void {
  const all = state.collections!.experiences.filter(
    (e) => !state.search || `${e.organization} ${e.job_title} ${e.location}`.toLowerCase().includes(state.search)
  );
  const currentRoles = state.collections!.experiences.filter((e) => e.is_current && e.is_published);
  const editItem = state.collections!.experiences.find((e) => e.id === state.editId.experiences);
  const pg = paginateItems(all, 'experiences');

  ws.innerHTML = `
    ${
      currentRoles.length > 1
        ? `<div class="panel" style="border-color:rgba(245,158,11,0.55);">
            <p class="adm-muted-note" style="color:#fcd34d;margin:0;">
              <i class="fa-solid fa-triangle-exclamation"></i> Multiple active "Current Role" positions (${currentRoles.map((r) => esc(r.organization)).join(', ')}) are marked active. Uncheck older ones or check "Set as sole current role" below.
            </p>
          </div>`
        : ''
    }
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing: ${esc(editItem.organization)}` : 'Add Professional Experience'}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="exp-cancel" type="button" class="btn btn-sm btn-secondary">Cancel Edit</button>' : ''}
          <button id="exp-save" type="button" class="btn"><i class="fa-solid fa-check"></i> ${editItem ? 'Update Experience' : 'Add Experience'}</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Organization *</label><input id="exp-org" value="${esc(editItem?.organization)}" required /></div>
        <div class="field"><label>Job Title *</label><input id="exp-title" value="${esc(editItem?.job_title)}" required /></div>
        <div class="field"><label>Start Date *</label><input id="exp-start" placeholder="October 2026" value="${esc(editItem?.start_date)}" /></div>
        <div class="field"><label>End Date *</label><input id="exp-end" placeholder="Present" value="${esc(editItem?.end_date || 'Present')}" /></div>
        <div class="field"><label>Location</label><input id="exp-loc" value="${esc(editItem?.location)}" /></div>
        <div class="field"><label>Display Order</label><input id="exp-order" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field">
          <label>Logo URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="exp-logo" value="${esc(editItem?.logo_url)}" />
            <button type="button" id="exp-logo-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i></button>
          </div>
        </div>
        <div class="field">
          <label>Feature Photo URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="exp-img" value="${esc(editItem?.image_url)}" />
            <button type="button" id="exp-img-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i></button>
          </div>
        </div>
        <div class="field full"><label>Summary</label><textarea id="exp-sum">${esc(editItem?.summary)}</textarea></div>
        <div class="field full"><label>Responsibilities (One per line)</label><textarea id="exp-resp">${esc((editItem?.responsibilities || []).join('\n'))}</textarea></div>
        <div class="field full"><label>Achievements (One per line)</label><textarea id="exp-ach">${esc((editItem?.achievements || []).join('\n'))}</textarea></div>
        <div class="field">
          <label class="checkbox-row"><input id="exp-current" type="checkbox" ${editItem?.is_current ? 'checked' : ''} /> Current Position (Active)</label>
          <label class="checkbox-row"><input id="exp-clear-cur" type="checkbox" checked /> Clear previous Current flags when saving this as Current</label>
        </div>
        <div class="field"><label class="checkbox-row"><input id="exp-pub" type="checkbox" ${editItem?.is_published !== false ? 'checked' : ''} /> Published on Website</label></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>All Experiences (${all.length})</h3></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Organization &amp; Role</th><th>Period</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${pg.slice
              .map(
                (e) => `<tr>
                  <td>${e.sort_order}</td>
                  <td><strong>${esc(e.organization)}</strong><br /><span class="adm-muted-note">${esc(e.job_title)}</span></td>
                  <td>${esc(e.start_date)} – ${esc(e.end_date)} ${e.is_current ? '<span class="badge cur">Current</span>' : ''}</td>
                  <td>${renderStatusBadge(e.is_published)}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-sm btn-secondary" data-exp-edit="${e.id}">Edit</button>
                    <button type="button" class="btn btn-sm btn-secondary" data-exp-toggle="${e.id}">${e.is_published ? 'Unpublish' : 'Publish'}</button>
                    <button type="button" class="btn btn-sm btn-danger" data-exp-del="${e.id}">Delete</button>
                  </td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${renderPaginationHtml('experiences', pg.page, pg.totalPages, all.length)}
    </div>
  `;

  document.getElementById('exp-logo-up')?.addEventListener('click', () => triggerSingleUploadAndSet('exp-logo', 'Logo'));
  document.getElementById('exp-img-up')?.addEventListener('click', () => triggerSingleUploadAndSet('exp-img', 'Experience'));
  document.getElementById('exp-cancel')?.addEventListener('click', () => {
    state.editId.experiences = null;
    renderWorkspace();
  });

  document.getElementById('exp-save')?.addEventListener('click', async () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement).value;
    const ok = await cmsMutate(
      'experience',
      'upsert',
      {
        id: editItem?.id,
        organization: v('exp-org'),
        job_title: v('exp-title'),
        start_date: v('exp-start'),
        end_date: v('exp-end'),
        location: v('exp-loc'),
        sort_order: Number(v('exp-order') || 0),
        logo_url: v('exp-logo'),
        image_url: v('exp-img'),
        summary: v('exp-sum'),
        responsibilities: v('exp-resp'),
        achievements: v('exp-ach'),
        is_current: (document.getElementById('exp-current') as HTMLInputElement).checked,
        clearOtherCurrent: (document.getElementById('exp-clear-cur') as HTMLInputElement).checked,
        is_published: (document.getElementById('exp-pub') as HTMLInputElement).checked
      },
      'Experience saved!'
    );
    if (ok) {
      state.editId.experiences = null;
      renderWorkspace();
    }
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-exp-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      state.editId.experiences = Number(b.dataset.expEdit);
      renderWorkspace();
      focusEditForm(ws);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-exp-toggle]').forEach((b) =>
    b.addEventListener('click', async () => {
      const id = Number(b.dataset.expToggle);
      await cmsMutate('experience', 'toggle_publish', { id }, 'Experience visibility toggled.');
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-exp-del]').forEach((b) =>
    b.addEventListener('click', async () => {
      if (!window.confirm('Delete this experience permanently?')) return;
      await cmsMutate('experience', 'delete', { id: Number(b.dataset.expDel) }, 'Experience deleted.');
    })
  );
}

// =========================================================================
// TAB 4 & 5: EDUCATION & SKILLS
// =========================================================================

function renderEducationTab(ws: HTMLElement): void {
  const all = state.collections!.education;
  const editItem = all.find((x) => x.id === state.editId.education);

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing: ${esc(editItem.degree_title)}` : 'Add Education / Training'}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="edu-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ''}
          <button id="edu-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Education</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Institution *</label><input id="edu-inst" value="${esc(editItem?.institution)}" /></div>
        <div class="field"><label>Degree / Program *</label><input id="edu-deg" value="${esc(editItem?.degree_title)}" /></div>
        <div class="field"><label>Period</label><input id="edu-per" value="${esc(editItem?.period)}" /></div>
        <div class="field"><label>Status</label><input id="edu-stat" placeholder="Completed / Graduated" value="${esc(editItem?.status || 'Completed')}" /></div>
        <div class="field"><label>Sort Order</label><input id="edu-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field"><label class="checkbox-row"><input id="edu-pub" type="checkbox" ${editItem?.is_published !== false ? 'checked' : ''} /> Published</label></div>
        <div class="field full"><label>Description</label><textarea id="edu-desc">${esc(editItem?.description)}</textarea></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Education Timeline (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Institution</th><th>Program</th><th>Period</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${all
          .map(
            (e) => `<tr><td>${esc(e.institution)}</td><td>${esc(e.degree_title)}</td><td>${esc(e.period)}</td><td>${renderStatusBadge(e.is_published)}</td>
            <td>
              <button type="button" class="btn btn-sm btn-secondary" data-edu-edit="${e.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-edu-toggle="${e.id}">${e.is_published ? 'Unpublish' : 'Publish'}</button>
              <button type="button" class="btn btn-sm btn-danger" data-edu-del="${e.id}">Delete</button>
            </td></tr>`
          )
          .join('')}
      </tbody></table></div>
    </div>
  `;

  document.getElementById('edu-cancel')?.addEventListener('click', () => {
    state.editId.education = null;
    renderWorkspace();
  });
  document.getElementById('edu-save')?.addEventListener('click', async () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement).value;
    const ok = await cmsMutate(
      'education',
      'upsert',
      {
        id: editItem?.id,
        institution: v('edu-inst'),
        degree_title: v('edu-deg'),
        period: v('edu-per'),
        status: v('edu-stat'),
        sort_order: Number(v('edu-ord') || 0),
        description: v('edu-desc'),
        is_published: (document.getElementById('edu-pub') as HTMLInputElement).checked
      },
      'Education saved!'
    );
    if (ok) {
      state.editId.education = null;
      renderWorkspace();
    }
  });
  ws.querySelectorAll<HTMLButtonElement>('[data-edu-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      state.editId.education = Number(b.dataset.eduEdit);
      renderWorkspace();
      focusEditForm(ws);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-edu-toggle]').forEach((b) =>
    b.addEventListener('click', () => cmsMutate('education', 'toggle_publish', { id: Number(b.dataset.eduToggle) }, 'Updated.'))
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-edu-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this education entry?')) cmsMutate('education', 'delete', { id: Number(b.dataset.eduDel) }, 'Deleted.');
    })
  );
}

function renderSkillsTab(ws: HTMLElement): void {
  const all = state.collections!.skills.filter(
    (s) => !state.search || `${s.name} ${s.category}`.toLowerCase().includes(state.search)
  );
  const editItem = all.find((s) => s.id === state.editId.skills);
  const pg = paginateItems(all, 'skills');

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Skill: ${esc(editItem.name)}` : 'Add Skill / Competency'}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="sk-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ''}
          <button id="sk-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Skill</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Category</label><input id="sk-cat" value="${esc(editItem?.category || 'Technical & Full-Stack')}" /></div>
        <div class="field"><label>Skill Name *</label><input id="sk-name" value="${esc(editItem?.name)}" /></div>
        <div class="field"><label>Proficiency % (10-100)</label><input id="sk-pct" type="number" min="10" max="100" value="${editItem?.proficiency ?? 90}" /></div>
        <div class="field"><label>Sort Order</label><input id="sk-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field"><label class="checkbox-row"><input id="sk-pub" type="checkbox" ${editItem?.is_published !== false ? 'checked' : ''} /> Published</label></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Skills Matrix (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Skill</th><th>Category</th><th>Level</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice
          .map(
            (s) => `<tr><td>${esc(s.name)}</td><td>${esc(s.category)}</td><td>${s.proficiency}%</td><td>${renderStatusBadge(s.is_published)}</td>
            <td>
              <button type="button" class="btn btn-sm btn-secondary" data-sk-edit="${s.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-sk-toggle="${s.id}">${s.is_published ? 'Unpublish' : 'Publish'}</button>
              <button type="button" class="btn btn-sm btn-danger" data-sk-del="${s.id}">Delete</button>
            </td></tr>`
          )
          .join('')}
      </tbody></table></div>
      ${renderPaginationHtml('skills', pg.page, pg.totalPages, all.length)}
    </div>
  `;

  document.getElementById('sk-cancel')?.addEventListener('click', () => {
    state.editId.skills = null;
    renderWorkspace();
  });
  document.getElementById('sk-save')?.addEventListener('click', async () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement).value;
    const ok = await cmsMutate(
      'skill',
      'upsert',
      {
        id: editItem?.id,
        category: v('sk-cat'),
        name: v('sk-name'),
        proficiency: Number(v('sk-pct') || 85),
        sort_order: Number(v('sk-ord') || 0),
        is_published: (document.getElementById('sk-pub') as HTMLInputElement).checked
      },
      'Skill saved!'
    );
    if (ok) {
      state.editId.skills = null;
      renderWorkspace();
    }
  });
  ws.querySelectorAll<HTMLButtonElement>('[data-sk-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      state.editId.skills = Number(b.dataset.skEdit);
      renderWorkspace();
      focusEditForm(ws);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-sk-toggle]').forEach((b) =>
    b.addEventListener('click', () => cmsMutate('skill', 'toggle_publish', { id: Number(b.dataset.skToggle) }, 'Updated.'))
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-sk-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this skill?')) cmsMutate('skill', 'delete', { id: Number(b.dataset.skDel) }, 'Deleted.');
    })
  );
}

// =========================================================================
// TAB 6: PROJECTS MANAGEMENT (COVER + MULTI-SCREENSHOTS + DRAFT + PREVIEW)
// =========================================================================

function renderProjectsTab(ws: HTMLElement): void {
  const all = state.collections!.projects.filter(
    (p) => !state.search || `${p.title} ${p.category} ${p.technologies.join(' ')}`.toLowerCase().includes(state.search)
  );
  const editItem = state.collections!.projects.find((p) => p.id === state.editId.projects);
  const shots = state.projectScreenshotsDraft;
  const pg = paginateItems(all, 'projects');

  const collectProjectPayload = (forcePublish?: boolean) => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement).value;
    return {
      id: editItem?.id,
      title: v('pr-title'),
      category: v('pr-cat'),
      live_url: v('pr-live'),
      github_url: v('pr-git'),
      screenshot_url: v('pr-img'),
      screenshots: [...state.projectScreenshotsDraft],
      video_url: v('pr-vid'),
      document_url: v('pr-doc'),
      technologies: v('pr-tech'),
      description: v('pr-desc'),
      sort_order: Number(v('pr-ord') || 0),
      is_featured: (document.getElementById('pr-feat') as HTMLInputElement).checked,
      is_published:
        forcePublish !== undefined
          ? forcePublish
          : (document.getElementById('pr-pub') as HTMLInputElement).checked
    };
  };

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Project: ${esc(editItem.title)}` : 'Create New Project'}</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          ${editItem ? '<button id="pr-cancel" type="button" class="btn btn-sm btn-secondary">Cancel Edit</button>' : ''}
          <button id="pr-preview-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-eye"></i> Preview</button>
          <button id="pr-draft-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-box-archive"></i> Save as Draft</button>
          <button id="pr-save" type="button" class="btn"><i class="fa-solid fa-rocket"></i> Save &amp; Publish</button>
        </div>
      </div>

      <div class="form-grid">
        <div class="field"><label>Project Title *</label><input id="pr-title" value="${esc(editItem?.title)}" /></div>
        <div class="field"><label>Category</label><input id="pr-cat" placeholder="Web Platform / EdTech / AI" value="${esc(editItem?.category || 'Web Application')}" /></div>
        <div class="field"><label>Live Demo URL</label><input id="pr-live" value="${esc(editItem?.live_url)}" /></div>
        <div class="field"><label>GitHub Repository URL</label><input id="pr-git" value="${esc(editItem?.github_url)}" /></div>
        <div class="field">
          <label>Cover Image URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pr-img" value="${esc(editItem?.screenshot_url)}" />
            <button type="button" id="pr-img-up" class="btn btn-sm btn-secondary" title="Upload cover"><i class="fa-solid fa-upload"></i></button>
            <button type="button" id="pr-img-pick" class="btn btn-sm btn-secondary" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
          </div>
        </div>
        <div class="field"><label>Video Demo URL (optional)</label><input id="pr-vid" value="${esc(editItem?.video_url)}" /></div>
        <div class="field"><label>Document / Slides URL (optional)</label><input id="pr-doc" value="${esc(editItem?.document_url)}" /></div>
        <div class="field"><label>Display Order</label><input id="pr-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field full"><label>Technologies (comma-separated)</label><input id="pr-tech" placeholder="TypeScript, Next.js, PostgreSQL" value="${esc((editItem?.technologies || []).join(', '))}" /></div>
        <div class="field full">
          <label>Project Description</label>
          ${renderRichToolbarHtml('pr-desc')}
          <textarea id="pr-desc">${esc(editItem?.description)}</textarea>
        </div>

        <div class="field full">
          <label>Additional Project Screenshots (${shots.length})</label>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
            <button type="button" id="pr-shots-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i> Upload Screenshots</button>
            <button type="button" id="pr-shots-pick" class="btn btn-sm btn-secondary"><i class="fa-solid fa-images"></i> Add from Media</button>
            <input id="pr-shot-url-add" class="input-inline" placeholder="Paste screenshot URL & click Add" style="flex:1;min-width:220px;" />
            <button type="button" id="pr-shot-add-btn" class="btn btn-sm btn-secondary">Add URL</button>
          </div>
          <div class="shot-chip-list">
            ${
              shots.length === 0
                ? '<span class="adm-muted-note">No extra screenshots attached yet.</span>'
                : shots
                    .map(
                      (s, idx) => `<div class="shot-chip">
                        <img src="${esc(normalizeAssetUrl(s))}" alt="Screenshot ${idx + 1}" />
                        <span style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(s)}</span>
                        <button type="button" class="btn btn-sm btn-danger" data-shot-del="${idx}" style="padding:0.15rem 0.4rem;">&times;</button>
                      </div>`
                    )
                    .join('')
            }
          </div>
        </div>

        <div class="field"><label class="checkbox-row"><input id="pr-feat" type="checkbox" ${editItem?.is_featured ? 'checked' : ''} /> Featured Project</label></div>
        <div class="field"><label class="checkbox-row"><input id="pr-pub" type="checkbox" ${editItem ? (editItem.is_published ? 'checked' : '') : 'checked'} /> Published</label></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Projects Directory (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Title &amp; Category</th><th>Status</th><th>Screenshots</th><th>Links</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice
          .map(
            (p) => `<tr>
              <td><strong>${esc(p.title)}</strong><br /><span class="adm-muted-note">${esc(p.category)} &bull; Order ${p.sort_order} ${p.is_featured ? '&bull; Featured' : ''}</span></td>
              <td>${renderStatusBadge(p.is_published)}</td>
              <td>${1 + (Array.isArray(p.screenshots) ? p.screenshots.length : 0)} media</td>
              <td>${p.live_url ? `<a href="${esc(p.live_url)}" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7;">Live</a>` : '—'}</td>
              <td style="white-space:nowrap;">
                <button type="button" class="btn btn-sm btn-secondary" data-pr-preview="${p.id}">Preview</button>
                <button type="button" class="btn btn-sm btn-secondary" data-pr-edit="${p.id}">Edit</button>
                <button type="button" class="btn btn-sm btn-secondary" data-pr-toggle="${p.id}">${p.is_published ? 'Unpublish' : 'Publish'}</button>
                <button type="button" class="btn btn-sm btn-danger" data-pr-del="${p.id}">Delete</button>
              </td>
            </tr>`
          )
          .join('')}
      </tbody></table></div>
      ${renderPaginationHtml('projects', pg.page, pg.totalPages, all.length)}
    </div>
  `;

  document.getElementById('pr-img-up')?.addEventListener('click', () => triggerSingleUploadAndSet('pr-img', 'Project'));
  document.getElementById('pr-img-pick')?.addEventListener('click', () =>
    openMediaPickerModal((url) => ((document.getElementById('pr-img') as HTMLInputElement).value = url), true)
  );

  document.getElementById('pr-shots-up')?.addEventListener('click', () => {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/*';
    picker.multiple = true;
    picker.onchange = async () => {
      const files = Array.from(picker.files || []);
      if (!files.length) return;
      for (const f of files) {
        try {
          const uploaded = await uploadMediaFile(f, { category: 'Project', album: 'Project Screenshots' });
          state.projectScreenshotsDraft.push(uploaded.file_url);
        } catch (err) {
          showToast((err as Error).message, true);
        }
      }
      await refreshDashboard();
    };
    picker.click();
  });

  document.getElementById('pr-shots-pick')?.addEventListener('click', () =>
    openMediaPickerModal((url) => {
      if (!state.projectScreenshotsDraft.includes(url)) {
        state.projectScreenshotsDraft.push(url);
        renderWorkspace();
      }
    }, true)
  );

  document.getElementById('pr-shot-add-btn')?.addEventListener('click', () => {
    const inp = document.getElementById('pr-shot-url-add') as HTMLInputElement;
    const val = inp.value.trim();
    if (!val) return;
    state.projectScreenshotsDraft.push(val);
    inp.value = '';
    renderWorkspace();
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-shot-del]').forEach((b) =>
    b.addEventListener('click', () => {
      const idx = Number(b.dataset.shotDel);
      state.projectScreenshotsDraft.splice(idx, 1);
      renderWorkspace();
    })
  );

  document.getElementById('pr-preview-btn')?.addEventListener('click', () => {
    const p = collectProjectPayload();
    openProjectPreviewModal({
      ...p,
      technologies: String(p.technologies)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    });
  });

  document.getElementById('pr-draft-btn')?.addEventListener('click', async () => {
    const ok = await cmsMutate('project', 'upsert', collectProjectPayload(false), 'Project saved as Draft (hidden from public site).');
    if (ok) {
      state.editId.projects = null;
      state.projectScreenshotsDraft = [];
      renderWorkspace();
    }
  });

  document.getElementById('pr-save')?.addEventListener('click', async () => {
    const payload = collectProjectPayload();
    const ok = await cmsMutate(
      'project',
      'upsert',
      payload,
      payload.is_published ? 'Project saved & published!' : 'Project saved as draft!'
    );
    if (ok) {
      state.editId.projects = null;
      state.projectScreenshotsDraft = [];
      renderWorkspace();
    }
  });

  document.getElementById('pr-cancel')?.addEventListener('click', () => {
    state.editId.projects = null;
    state.projectScreenshotsDraft = [];
    renderWorkspace();
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-pr-preview]').forEach((b) =>
    b.addEventListener('click', () => {
      const item = state.collections!.projects.find((p) => p.id === Number(b.dataset.prPreview));
      if (item) openProjectPreviewModal(item);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-pr-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = Number(b.dataset.prEdit);
      const item = state.collections!.projects.find((p) => p.id === id);
      state.editId.projects = id;
      state.projectScreenshotsDraft = Array.isArray(item?.screenshots) ? [...item.screenshots] : [];
      renderWorkspace();
      focusEditForm(ws);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-pr-toggle]').forEach((b) =>
    b.addEventListener('click', () =>
      cmsMutate('project', 'toggle_publish', { id: Number(b.dataset.prToggle) }, 'Project publish state updated.')
    )
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-pr-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this project permanently?')) {
        cmsMutate('project', 'delete', { id: Number(b.dataset.prDel) }, 'Project deleted.');
      }
    })
  );
}

// =========================================================================
// TAB 7: DEDICATED GALLERY MANAGER (DRAG & DROP MULTI-UPLOAD + ALBUMS)
// =========================================================================

function renderGalleryTab(ws: HTMLElement): void {
  const galleryItems = state.collections!.media
    .filter((m) => (m.category === 'Gallery' || m.mime_type.startsWith('image/')) && m.category !== 'Background')
    .filter((m) => !state.search || `${m.title} ${m.caption} ${m.album}`.toLowerCase().includes(state.search));
  const pg = paginateItems(galleryItems, 'gallery');

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head"><h3>Upload Photos to Gallery (Drag &amp; Drop or Multi-Select)</h3></div>
      <div class="form-grid" style="margin-bottom:0.85rem;">
        <div class="field"><label>Default Album</label><input id="gal-default-album" value="Leadership & Teaching" /></div>
        <div class="field"><label>Default Caption (optional)</label><input id="gal-default-caption" placeholder="Short photo description" /></div>
      </div>
      <div id="gal-dropzone" class="dropzone">
        <i class="fa-solid fa-cloud-arrow-up fa-2x" style="color:#6ee7b7;margin-bottom:0.5rem;"></i>
        <p style="margin:0 0 0.4rem;font-weight:700;color:#f8fafc;">Drop multiple JPG, PNG, or WebP images here</p>
        <p class="adm-muted-note" style="margin-bottom:0.75rem;">Max 8 MB per image &bull; Immediately optimized in database</p>
        <input id="gal-multi-input" type="file" accept="image/*" multiple style="display:none;" />
        <button id="gal-browse-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-folder-open"></i> Choose Multiple Images</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Photography Gallery (${galleryItems.length})</h3></div>
      <div class="media-grid">
        ${pg.slice
          .map((m) => {
            const imgUrl = normalizeAssetUrl(m.file_url);
            return `<div class="media-card">
              <img src="${esc(imgUrl)}" alt="${esc(m.title)}" style="cursor:pointer;" data-gal-view="${m.id}" />
              <div style="display:grid;gap:0.45rem;">
                <input class="input-inline" data-gal-title="${m.id}" value="${esc(m.title)}" placeholder="Title" />
                <input class="input-inline" data-gal-cap="${m.id}" value="${esc(m.caption)}" placeholder="Caption / description" />
                <div style="display:grid;grid-template-columns:1fr 72px;gap:0.4rem;">
                  <input class="input-inline" data-gal-album="${m.id}" value="${esc(m.album || 'Portfolio')}" placeholder="Album" />
                  <input class="input-inline" type="number" data-gal-ord="${m.id}" value="${m.sort_order ?? 0}" title="Order" />
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.78rem;">
                  <label class="checkbox-row" style="font-size:0.78rem;"><input type="checkbox" data-gal-feat="${m.id}" ${m.is_featured ? 'checked' : ''} /> Featured</label>
                  ${renderStatusBadge(m.is_published !== false)}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                  <button type="button" class="btn btn-sm" data-gal-save="${m.id}">Save</button>
                  <button type="button" class="btn btn-sm btn-secondary" data-gal-toggle="${m.id}">${m.is_published !== false ? 'Unpublish' : 'Publish'}</button>
                  <button type="button" class="btn btn-sm btn-secondary" data-gal-replace="${m.id}" title="Replace image file"><i class="fa-solid fa-arrows-rotate"></i></button>
                  <button type="button" class="btn btn-sm btn-danger" data-gal-del="${m.id}"><i class="fa-solid fa-trash"></i></button>
                </div>
              </div>
            </div>`;
          })
          .join('')}
      </div>
      ${renderPaginationHtml('gallery', pg.page, pg.totalPages, galleryItems.length)}
    </div>
  `;

  const uploadGalleryFiles = async (files: FileList | File[]) => {
    const album = (document.getElementById('gal-default-album') as HTMLInputElement)?.value.trim() || 'Portfolio';
    const caption = (document.getElementById('gal-default-caption') as HTMLInputElement)?.value.trim() || '';
    const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!arr.length) {
      showToast('Please select image files (JPG, PNG, WebP).', true);
      return;
    }
    showToast(`Uploading ${arr.length} image(s)...`);
    let count = 0;
    for (const f of arr) {
      try {
        await uploadMediaFile(f, { category: 'Gallery', album, caption, is_published: true });
        count++;
      } catch (err) {
        showToast(`${f.name}: ${(err as Error).message}`, true);
      }
    }
    if (count > 0) {
      showToast(`${count} photo(s) uploaded to Gallery!`);
      await refreshDashboard();
    }
  };

  const dropzone = document.getElementById('gal-dropzone');
  const fileInput = document.getElementById('gal-multi-input') as HTMLInputElement | null;
  document.getElementById('gal-browse-btn')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', () => {
    if (fileInput.files?.length) void uploadGalleryFiles(fileInput.files);
  });
  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('drag-over');
  });
  dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    if (e.dataTransfer?.files?.length) void uploadGalleryFiles(e.dataTransfer.files);
  });

  ws.querySelectorAll<HTMLElement>('[data-gal-view]').forEach((img) =>
    img.addEventListener('click', () => {
      const m = state.collections!.media.find((x) => x.id === Number(img.dataset.galView));
      if (m) {
        openModal(
          m.title,
          `<img src="${esc(normalizeAssetUrl(m.file_url))}" alt="${esc(m.title)}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:10px;" />
           <p class="adm-muted-note" style="margin-top:0.6rem;">Album: ${esc(m.album)} &bull; ${esc(m.caption || 'No caption')}</p>`
        );
      }
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-gal-save]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.galSave);
      const title = (ws.querySelector(`[data-gal-title="${id}"]`) as HTMLInputElement).value;
      const caption = (ws.querySelector(`[data-gal-cap="${id}"]`) as HTMLInputElement).value;
      const album = (ws.querySelector(`[data-gal-album="${id}"]`) as HTMLInputElement).value;
      const sort_order = Number((ws.querySelector(`[data-gal-ord="${id}"]`) as HTMLInputElement).value || 0);
      const is_featured = (ws.querySelector(`[data-gal-feat="${id}"]`) as HTMLInputElement).checked;
      await cmsMutate(
        'media',
        'upsert',
        { id, title, caption, album, sort_order, is_featured, category: 'Gallery' },
        'Gallery photo metadata saved!'
      );
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-gal-toggle]').forEach((btn) =>
    btn.addEventListener('click', () =>
      cmsMutate('media', 'toggle_publish', { id: Number(btn.dataset.galToggle) }, 'Gallery visibility updated.')
    )
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-gal-replace]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.galReplace);
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.accept = 'image/*';
      picker.onchange = async () => {
        const f = picker.files?.[0];
        if (!f) return;
        const { mimeType, base64Data } = await readFileAsBase64(f);
        await cmsMutate('media', 'replace', { id, mimeType, base64Data }, 'Image replaced seamlessly.');
      };
      picker.click();
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-gal-del]').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (window.confirm('Delete this gallery photo permanently?')) {
        cmsMutate('media', 'delete', { id: Number(btn.dataset.galDel) }, 'Photo deleted.');
      }
    })
  );
}

// =========================================================================
// TAB 8 & 9: CERTIFICATES & PUBLICATIONS
// =========================================================================

function renderCertificatesTab(ws: HTMLElement): void {
  const all = state.collections!.certificates.filter(
    (c) => !state.search || `${c.title} ${c.issuer} ${c.category}`.toLowerCase().includes(state.search)
  );
  const editItem = state.collections!.certificates.find((c) => c.id === state.editId.certificates);
  const pg = paginateItems(all, 'certificates');

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Certificate: ${esc(editItem.title)}` : 'Add Certificate / Credential'}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="cert-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ''}
          <button id="cert-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Certificate</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Title *</label><input id="cert-title" value="${esc(editItem?.title)}" /></div>
        <div class="field"><label>Issuer</label><input id="cert-issuer" value="${esc(editItem?.issuer)}" /></div>
        <div class="field"><label>Category</label><input id="cert-cat" value="${esc(editItem?.category || 'Technology & Leadership')}" /></div>
        <div class="field"><label>Issue Date / Period</label><input id="cert-per" value="${esc(editItem?.issue_period)}" /></div>
        <div class="field">
          <label>PDF / Image URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="cert-url" value="${esc(editItem?.file_url)}" />
            <button type="button" id="cert-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i></button>
          </div>
        </div>
        <div class="field"><label>Sort Order</label><input id="cert-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field full"><label>Description</label><textarea id="cert-desc">${esc(editItem?.description)}</textarea></div>
        <div class="field"><label class="checkbox-row"><input id="cert-pub" type="checkbox" ${editItem?.is_published !== false ? 'checked' : ''} /> Published</label></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Certificates (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Title</th><th>Issuer</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice
          .map(
            (c) => `<tr><td>${esc(c.title)}</td><td>${esc(c.issuer)}</td><td>${renderStatusBadge(c.is_published)}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-sm btn-secondary" data-cert-edit="${c.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-cert-toggle="${c.id}">${c.is_published ? 'Unpublish' : 'Publish'}</button>
              <button type="button" class="btn btn-sm btn-danger" data-cert-del="${c.id}">Delete</button>
            </td></tr>`
          )
          .join('')}
      </tbody></table></div>
      ${renderPaginationHtml('certificates', pg.page, pg.totalPages, all.length)}
    </div>
  `;

  document.getElementById('cert-up')?.addEventListener('click', () => triggerSingleUploadAndSet('cert-url', 'Certificate', 'image/*,application/pdf'));
  document.getElementById('cert-cancel')?.addEventListener('click', () => {
    state.editId.certificates = null;
    renderWorkspace();
  });
  document.getElementById('cert-save')?.addEventListener('click', async () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement).value;
    const ok = await cmsMutate(
      'certificate',
      'upsert',
      {
        id: editItem?.id,
        title: v('cert-title'),
        issuer: v('cert-issuer'),
        category: v('cert-cat'),
        issue_period: v('cert-per'),
        file_url: v('cert-url'),
        sort_order: Number(v('cert-ord') || 0),
        description: v('cert-desc'),
        is_published: (document.getElementById('cert-pub') as HTMLInputElement).checked
      },
      'Certificate saved!'
    );
    if (ok) {
      state.editId.certificates = null;
      renderWorkspace();
    }
  });
  ws.querySelectorAll<HTMLButtonElement>('[data-cert-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      state.editId.certificates = Number(b.dataset.certEdit);
      renderWorkspace();
      focusEditForm(ws);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-cert-toggle]').forEach((b) =>
    b.addEventListener('click', () =>
      cmsMutate('certificate', 'toggle_publish', { id: Number(b.dataset.certToggle) }, 'Updated.')
    )
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-cert-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this certificate?')) cmsMutate('certificate', 'delete', { id: Number(b.dataset.certDel) }, 'Deleted.');
    })
  );
}

function renderPublicationsTab(ws: HTMLElement): void {
  const all = state.collections!.publications.filter(
    (p) => !state.search || `${p.title} ${p.category} ${p.summary}`.toLowerCase().includes(state.search)
  );
  const editItem = state.collections!.publications.find((p) => p.id === state.editId.publications);
  const pg = paginateItems(all, 'publications');

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Publication: ${esc(editItem.title)}` : 'Add Publication / Article'}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="pub-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ''}
          <button id="pub-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Publication</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Title *</label><input id="pub-title" value="${esc(editItem?.title)}" /></div>
        <div class="field"><label>Category</label><input id="pub-cat" value="${esc(editItem?.category || 'Ministry & Leadership')}" /></div>
        <div class="field"><label>External URL</label><input id="pub-url" value="${esc(editItem?.external_url)}" /></div>
        <div class="field"><label>Video URL (optional)</label><input id="pub-vid" value="${esc(editItem?.video_url)}" /></div>
        <div class="field"><label>Published Date</label><input id="pub-date" placeholder="2026" value="${esc(editItem?.published_date)}" /></div>
        <div class="field"><label>Sort Order</label><input id="pub-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field full"><label>Summary</label><textarea id="pub-sum">${esc(editItem?.summary)}</textarea></div>
        <div class="field full">
          <label>Full Body Content</label>
          ${renderRichToolbarHtml('pub-body')}
          <textarea id="pub-body" style="min-height:130px;">${esc(editItem?.body)}</textarea>
        </div>
        <div class="field"><label class="checkbox-row"><input id="pub-pub" type="checkbox" ${editItem?.is_published !== false ? 'checked' : ''} /> Published</label></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Publications (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice
          .map(
            (p) => `<tr><td>${esc(p.title)}</td><td>${esc(p.category)}</td><td>${renderStatusBadge(p.is_published)}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-sm btn-secondary" data-pub-edit="${p.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-pub-toggle="${p.id}">${p.is_published ? 'Unpublish' : 'Publish'}</button>
              <button type="button" class="btn btn-sm btn-danger" data-pub-del="${p.id}">Delete</button>
            </td></tr>`
          )
          .join('')}
      </tbody></table></div>
      ${renderPaginationHtml('publications', pg.page, pg.totalPages, all.length)}
    </div>
  `;

  document.getElementById('pub-cancel')?.addEventListener('click', () => {
    state.editId.publications = null;
    renderWorkspace();
  });
  document.getElementById('pub-save')?.addEventListener('click', async () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement).value;
    const ok = await cmsMutate(
      'publication',
      'upsert',
      {
        id: editItem?.id,
        title: v('pub-title'),
        category: v('pub-cat'),
        external_url: v('pub-url'),
        video_url: v('pub-vid'),
        published_date: v('pub-date'),
        sort_order: Number(v('pub-ord') || 0),
        summary: v('pub-sum'),
        body: v('pub-body'),
        is_published: (document.getElementById('pub-pub') as HTMLInputElement).checked
      },
      'Publication saved!'
    );
    if (ok) {
      state.editId.publications = null;
      renderWorkspace();
    }
  });
  ws.querySelectorAll<HTMLButtonElement>('[data-pub-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      state.editId.publications = Number(b.dataset.pubEdit);
      renderWorkspace();
      focusEditForm(ws);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-pub-toggle]').forEach((b) =>
    b.addEventListener('click', () =>
      cmsMutate('publication', 'toggle_publish', { id: Number(b.dataset.pubToggle) }, 'Updated.')
    )
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-pub-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this publication?')) cmsMutate('publication', 'delete', { id: Number(b.dataset.pubDel) }, 'Deleted.');
    })
  );
}

// =========================================================================
// TAB 10: CENTRAL MEDIA LIBRARY (FILTER, UPLOAD, RENAME, REPLACE, DELETE)
// =========================================================================

function renderMediaTab(ws: HTMLElement): void {
  const all = state.collections!.media
    .filter((m) => {
      if (state.mediaFilter === 'all') return true;
      if (state.mediaFilter === 'image') return m.mime_type.startsWith('image/');
      if (state.mediaFilter === 'Video') return m.mime_type.startsWith('video/') || m.category === 'Video';
      return m.category === state.mediaFilter;
    })
    .filter((m) => !state.search || `${m.title} ${m.category} ${m.album}`.toLowerCase().includes(state.search));
  const pg = paginateItems(all, 'media');

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head"><h3>Upload File to Media Library</h3></div>
      <div class="form-grid">
        <div class="field"><label>Title</label><input id="med-title" placeholder="Asset name" /></div>
        <div class="field"><label>Category</label>
          <select id="med-cat">
            <option value="Gallery">Gallery</option>
            <option value="Background">Background</option>
            <option value="Project">Project</option>
            <option value="Certificate">Certificate</option>
            <option value="CV">CV / Document</option>
            <option value="Video">Video</option>
          </select>
        </div>
        <div class="field full">
          <label>Select File (JPG, PNG, WebP, PDF, MP4/WebM up to 8 MB)</label>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
            <input id="med-file" type="file" accept="image/*,application/pdf,video/*" style="flex:1;" />
            <button id="med-upload-btn" type="button" class="btn"><i class="fa-solid fa-upload"></i> Upload to Database</button>
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Media Library (${all.length})</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
          ${(['all', 'image', 'Gallery', 'Background', 'Certificate', 'Video'] as const)
            .map(
              (f) => `<button type="button" class="btn btn-sm ${state.mediaFilter === f ? '' : 'btn-secondary'}" data-med-filter="${f}">${f === 'all' ? 'All' : f}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="media-grid">
        ${pg.slice
          .map((m) => {
            const url = normalizeAssetUrl(m.file_url);
            const preview = m.mime_type.startsWith('image/')
              ? `<img src="${esc(url)}" alt="${esc(m.title)}" />`
              : `<div style="height:140px;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.55);border-radius:10px;margin-bottom:0.6rem;"><i class="fa-solid fa-file-lines fa-3x" style="color:#6ee7b7;"></i></div>`;
            return `<div class="media-card">
              ${preview}
              <input class="input-inline" data-med-name="${m.id}" value="${esc(m.title)}" style="margin-bottom:0.4rem;" />
              <div class="adm-muted-note" style="font-size:0.75rem;margin-bottom:0.5rem;">${esc(m.category)} &bull; ${Math.round((m.size_bytes || 0) / 1024)} KB</div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                <button type="button" class="btn btn-sm" data-med-rename="${m.id}">Save Name</button>
                <button type="button" class="btn btn-sm btn-secondary" data-med-copy="${esc(m.file_url)}">Copy URL</button>
                <button type="button" class="btn btn-sm btn-secondary" data-med-rep="${m.id}" title="Replace binary"><i class="fa-solid fa-arrows-rotate"></i></button>
                <button type="button" class="btn btn-sm btn-danger" data-med-del="${m.id}"><i class="fa-solid fa-trash"></i></button>
              </div>
            </div>`;
          })
          .join('')}
      </div>
      ${renderPaginationHtml('media', pg.page, pg.totalPages, all.length)}
    </div>
  `;

  ws.querySelectorAll<HTMLButtonElement>('[data-med-filter]').forEach((b) =>
    b.addEventListener('click', () => {
      state.mediaFilter = b.dataset.medFilter as AdminState['mediaFilter'];
      state.pageOffset.media = 1;
      renderWorkspace();
    })
  );

  document.getElementById('med-upload-btn')?.addEventListener('click', async () => {
    const file = (document.getElementById('med-file') as HTMLInputElement).files?.[0];
    if (!file) {
      showToast('Select a file first.', true);
      return;
    }
    const title = (document.getElementById('med-title') as HTMLInputElement).value.trim() || file.name;
    const category = (document.getElementById('med-cat') as HTMLSelectElement).value;
    try {
      showToast(`Uploading ${file.name}...`);
      await uploadMediaFile(file, { title, category });
      showToast('Uploaded cleanly!');
      await refreshDashboard();
    } catch (err) {
      showToast((err as Error).message, true);
    }
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-med-rename]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = Number(b.dataset.medRename);
      const title = (ws.querySelector(`[data-med-name="${id}"]`) as HTMLInputElement).value.trim();
      cmsMutate('media', 'rename', { id, title }, 'Media renamed.');
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-med-copy]').forEach((b) =>
    b.addEventListener('click', () => {
      navigator.clipboard?.writeText(b.dataset.medCopy || '');
      showToast('Copied file URL to clipboard.');
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-med-rep]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = Number(b.dataset.medRep);
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.onchange = async () => {
        const f = picker.files?.[0];
        if (!f) return;
        const { mimeType, base64Data } = await readFileAsBase64(f);
        await cmsMutate('media', 'replace', { id, mimeType, base64Data }, 'Media file replaced.');
      };
      picker.click();
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-med-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this media asset permanently?')) {
        cmsMutate('media', 'delete', { id: Number(b.dataset.medDel) }, 'Media deleted.');
      }
    })
  );
}

// =========================================================================
// TAB 11: PAGES, BACKGROUNDS, NAVIGATION & APPEARANCE (DRAFT + PREVIEW + REVERT)
// =========================================================================

function renderAppearanceTab(ws: HTMLElement): void {
  const activeTheme = state.appearanceDraft || state.collections!.appearance;
  const pages = state.collections!.pages;
  const previewUrl = state.appearanceDraft ? '/?preview=draft' : '/';

  const collectAppearance = () => ({
    primaryColor: (document.getElementById('ap-primary') as HTMLInputElement).value,
    accentColor: (document.getElementById('ap-accent') as HTMLInputElement).value,
    fontFamily: (document.getElementById('ap-font') as HTMLSelectElement).value,
    glassBlurPx: Number((document.getElementById('ap-blur') as HTMLInputElement).value || 18),
    animationsEnabled: (document.getElementById('ap-anim') as HTMLInputElement).checked,
    showImpactStrip: (document.getElementById('ap-imp') as HTMLInputElement).checked,
    showPillars: (document.getElementById('ap-pil') as HTMLInputElement).checked,
    showQuotes: (document.getElementById('ap-quo') as HTMLInputElement).checked,
    showMilestoneCard: (document.getElementById('ap-mil') as HTMLInputElement).checked,
    footerCopyright: (document.getElementById('ap-copy') as HTMLInputElement).value
  });

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>Theme, Glassmorphism &amp; Layout Controls ${state.appearanceDraft ? '<span class="badge draft">Draft Pending</span>' : '<span class="badge pub">Live</span>'}</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button id="ap-draft-btn" type="button" class="btn btn-sm btn-secondary">Save Draft</button>
          ${state.appearanceDraft ? '<button id="ap-discard-btn" type="button" class="btn btn-sm btn-secondary">Discard Draft</button>' : ''}
          ${state.hasPreviousAppearance ? '<button id="ap-revert-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-rotate-left"></i> Revert Previous</button>' : ''}
          <button id="ap-publish-btn" type="button" class="btn"><i class="fa-solid fa-rocket"></i> Publish Theme</button>
        </div>
      </div>

      <div class="form-grid">
        <div class="field"><label>Primary Brand Color</label><input id="ap-primary" type="color" value="${esc(activeTheme.primaryColor)}" /></div>
        <div class="field"><label>Accent Highlight Color</label><input id="ap-accent" type="color" value="${esc(activeTheme.accentColor)}" /></div>
        <div class="field"><label>Font Family</label>
          <select id="ap-font">
            <option value="Poppins" ${activeTheme.fontFamily.includes('Poppins') ? 'selected' : ''}>Poppins (Default)</option>
            <option value="'Inter', system-ui, sans-serif" ${activeTheme.fontFamily.includes('Inter') ? 'selected' : ''}>Inter</option>
            <option value="'Outfit', 'Inter', sans-serif" ${activeTheme.fontFamily.includes('Outfit') ? 'selected' : ''}>Outfit</option>
            <option value="system-ui, sans-serif" ${activeTheme.fontFamily.startsWith('system-ui') ? 'selected' : ''}>System UI</option>
          </select>
        </div>
        <div class="field"><label>Glass Blur Strength (px)</label><input id="ap-blur" type="number" min="4" max="32" value="${activeTheme.glassBlurPx}" /></div>
        <div class="field full"><label>Footer Copyright Line</label><input id="ap-copy" value="${esc(activeTheme.footerCopyright)}" /></div>
        <div class="field"><label class="checkbox-row"><input id="ap-anim" type="checkbox" ${activeTheme.animationsEnabled ? 'checked' : ''} /> Enable Animations &amp; Parallax</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-imp" type="checkbox" ${activeTheme.showImpactStrip ? 'checked' : ''} /> Show Impact Metrics Strip</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-pil" type="checkbox" ${activeTheme.showPillars ? 'checked' : ''} /> Show Multidisciplinary Pillars</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-quo" type="checkbox" ${activeTheme.showQuotes ? 'checked' : ''} /> Show Quotes Section</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-mil" type="checkbox" ${activeTheme.showMilestoneCard ? 'checked' : ''} /> Show Milestone Card</label></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Pages: Navigation Labels, Visibility &amp; Dynamic Backgrounds</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Page Slug</th><th>Nav Label &amp; Visibility</th><th>Hero Title</th><th>Background Image URL</th><th>Save</th></tr></thead><tbody>
        ${pages
          .map(
            (pg) => `<tr>
              <td><strong>${esc(pg.slug)}</strong><br /><span class="adm-muted-note">Order ${pg.sort_order}</span></td>
              <td>
                <input class="input-inline" data-pg-nav="${esc(pg.slug)}" value="${esc(pg.nav_label)}" style="margin-bottom:0.35rem;" />
                <label class="checkbox-row" style="font-size:0.78rem;"><input type="checkbox" data-pg-vis="${esc(pg.slug)}" ${pg.is_visible ? 'checked' : ''} /> Visible in Navbar</label>
              </td>
              <td><input class="input-inline" data-pg-hero="${esc(pg.slug)}" value="${esc(pg.hero_title)}" /></td>
              <td>
                <div style="display:flex;gap:0.35rem;align-items:center;">
                  <input id="pg-bg-inp-${esc(pg.slug)}" class="input-inline" data-pg-bg="${esc(pg.slug)}" value="${esc(pg.background_image)}" />
                  <button type="button" class="btn btn-sm btn-secondary" data-pg-up="${esc(pg.slug)}" title="Upload background"><i class="fa-solid fa-upload"></i></button>
                  <button type="button" class="btn btn-sm btn-secondary" data-pg-pick="${esc(pg.slug)}" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
                </div>
                <div style="margin-top:0.35rem;display:flex;align-items:center;gap:0.5rem;">
                  <span class="adm-muted-note" style="font-size:0.72rem;margin:0;">Overlay:</span>
                  <input class="input-inline" type="number" step="0.05" min="0" max="0.95" data-pg-ov="${esc(pg.slug)}" value="${pg.overlay_opacity}" style="width:75px;" />
                </div>
              </td>
              <td><button type="button" class="btn btn-sm" data-pg-save="${esc(pg.slug)}">Save Page</button></td>
            </tr>`
          )
          .join('')}
      </tbody></table></div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Live Website Preview (${state.appearanceDraft ? 'Draft Preview' : 'Published Site'})</h3>
        <div style="display:flex;gap:0.5rem;">
          <button id="ap-reload-iframe" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-rotate"></i> Refresh Frame</button>
          <a href="${esc(previewUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Open in Tab</a>
        </div>
      </div>
      <div class="preview-frame-wrap">
        <iframe id="ap-preview-frame" title="Live Portfolio Preview" src="${esc(previewUrl)}"></iframe>
      </div>
    </div>
  `;

  document.getElementById('ap-draft-btn')?.addEventListener('click', () =>
    cmsMutate('appearance', 'save_draft', collectAppearance(), 'Appearance draft saved! Preview below.')
  );
  document.getElementById('ap-publish-btn')?.addEventListener('click', async () => {
    const ok = await cmsMutate('appearance', 'upsert', collectAppearance(), 'Theme settings published to live site!');
    if (ok) (document.getElementById('ap-preview-frame') as HTMLIFrameElement).src = `/?ts=${Date.now()}`;
  });
  document.getElementById('ap-discard-btn')?.addEventListener('click', () =>
    cmsMutate('appearance', 'discard_draft', {}, 'Draft discarded.')
  );
  document.getElementById('ap-revert-btn')?.addEventListener('click', () => {
    if (window.confirm('Revert theme appearance to the previous published version?')) {
      cmsMutate('appearance', 'revert', {}, 'Reverted to previous published theme.');
    }
  });
  document.getElementById('ap-reload-iframe')?.addEventListener('click', () => {
    const f = document.getElementById('ap-preview-frame') as HTMLIFrameElement;
    f.src = `${previewUrl}${previewUrl.includes('?') ? '&' : '?'}ts=${Date.now()}`;
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-pg-up]').forEach((b) =>
    b.addEventListener('click', () => {
      const slug = b.dataset.pgUp || '';
      triggerSingleUploadAndSet(`pg-bg-inp-${slug}`, 'Background');
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-pg-pick]').forEach((b) =>
    b.addEventListener('click', () => {
      const slug = b.dataset.pgPick || '';
      openMediaPickerModal((url) => {
        const inp = document.getElementById(`pg-bg-inp-${slug}`) as HTMLInputElement | null;
        if (inp) inp.value = url;
      }, true);
    })
  );
  ws.querySelectorAll<HTMLButtonElement>('[data-pg-save]').forEach((b) =>
    b.addEventListener('click', () => {
      const slug = b.dataset.pgSave || '';
      const existing = pages.find((p) => p.slug === slug);
      if (!existing) return;
      const nav_label = (ws.querySelector(`[data-pg-nav="${slug}"]`) as HTMLInputElement).value;
      const is_visible = (ws.querySelector(`[data-pg-vis="${slug}"]`) as HTMLInputElement).checked;
      const hero_title = (ws.querySelector(`[data-pg-hero="${slug}"]`) as HTMLInputElement).value;
      const background_image = (ws.querySelector(`[data-pg-bg="${slug}"]`) as HTMLInputElement).value;
      const overlay_opacity = Number((ws.querySelector(`[data-pg-ov="${slug}"]`) as HTMLInputElement).value || 0.72);
      cmsMutate(
        'page',
        'upsert',
        { ...existing, nav_label, is_visible, hero_title, background_image, overlay_opacity },
        `Updated page "${slug}"!`
      );
    })
  );
}

// =========================================================================
// TAB 12: CONTACT INBOX (FOLDER + DATE FILTER + MODAL READ + SMTP NOTE)
// =========================================================================

function renderInboxTab(ws: HTMLElement): void {
  const now = Date.now();
  const cs = state.collections!.contactSettings;
  const subjects = Array.from(new Set(state.collections!.contacts.map((c) => c.subject || 'General Inquiry')));
  const filtered = state.collections!.contacts
    .filter((c) => {
      if (state.inboxFilter === 'unread') return c.status === 'unread' && !c.archived;
      if (state.inboxFilter === 'archived') return c.archived;
      return !c.archived;
    })
    .filter((c) => state.inboxSubjectFilter === 'all' || (c.subject || 'General Inquiry') === state.inboxSubjectFilter)
    .filter((c) => {
      if (state.inboxDateFilter === 'all') return true;
      const ageMs = now - new Date(c.created_at).getTime();
      if (state.inboxDateFilter === 'today') return ageMs <= 86_400_000;
      if (state.inboxDateFilter === '7d') return ageMs <= 7 * 86_400_000;
      return ageMs <= 30 * 86_400_000;
    })
    .filter(
      (c) =>
        !state.search ||
        `${c.name} ${c.email} ${c.organization || ''} ${c.subject || ''} ${c.message}`
          .toLowerCase()
          .includes(state.search)
    );

  const pg = paginateItems(filtered, 'inbox');

  ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>Protected Contact Page &amp; Email Delivery Settings</h3>
        <button id="cs-save-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-floppy-disk"></i> Save Contact Settings</button>
      </div>
      <p class="adm-muted-note">
        ${
          state.smtpConfigured
            ? `<i class="fa-solid fa-circle-check" style="color:#6ee7b7;"></i> Active Server Provider: <strong>${esc(state.emailProvider.toUpperCase())}</strong>. Notification &amp; confirmation emails dispatch server-side.`
            : '<i class="fa-solid fa-triangle-exclamation" style="color:#fcd34d;"></i> No outbound email API key/SMTP configured in <code>.env</code> (<code>RESEND_API_KEY</code>, <code>BREVO_API_KEY</code>, <code>SENDGRID_API_KEY</code>, or <code>SMTP_HOST</code>). Inquiries are retained safely in Neon DB with status <code>pending_configuration</code>.'
        }
      </p>
      <div class="form-grid">
        <div class="field"><label>Protected Destination Email *</label><input id="cs-dest" type="email" value="${esc(cs.destinationEmail)}" /></div>
        <div class="field"><label>Role Displayed on Contact Page</label><input id="cs-role" value="${esc(cs.roleTitle)}" /></div>
        <div class="field"><label>Organization</label><input id="cs-org" value="${esc(cs.organizationName)}" /></div>
        <div class="field"><label>Location</label><input id="cs-loc" value="${esc(cs.locationText)}" /></div>
        <div class="field full"><label>Contact Hero Heading</label><input id="cs-htitle" value="${esc(cs.heroTitle)}" /></div>
        <div class="field full"><label>Availability Banner Text</label><textarea id="cs-avail" style="min-height:66px;">${esc(cs.availabilityText)}</textarea></div>
        <div class="field"><label class="checkbox-row"><input id="cs-showform" type="checkbox" ${cs.showContactForm ? 'checked' : ''} /> Public Contact Form Enabled</label></div>
        <div class="field">
          <label class="checkbox-row"><input id="cs-notif" type="checkbox" ${cs.emailNotificationsEnabled ? 'checked' : ''} /> Send Email Notification to Destination</label>
          <label class="checkbox-row"><input id="cs-confirm" type="checkbox" ${cs.sendConfirmationEmail ? 'checked' : ''} /> Send Visitor Auto-Confirmation Email</label>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Contact Inbox (${filtered.length})</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;">
          ${(['all', 'unread', 'archived'] as const)
            .map(
              (f) => `<button type="button" class="btn btn-sm ${state.inboxFilter === f ? '' : 'btn-secondary'}" data-inb-f="${f}">${f === 'all' ? 'Active' : f === 'unread' ? 'Unread' : 'Archived'}</button>`
            )
            .join('')}
          <select id="inb-subj-sel" class="input-inline" style="width:auto;">
            <option value="all">All Subjects</option>
            ${subjects.map((sub) => `<option value="${esc(sub)}" ${state.inboxSubjectFilter === sub ? 'selected' : ''}>${esc(sub)}</option>`).join('')}
          </select>
          <select id="inb-date-sel" class="input-inline" style="width:auto;">
            <option value="all" ${state.inboxDateFilter === 'all' ? 'selected' : ''}>Any Date</option>
            <option value="today" ${state.inboxDateFilter === 'today' ? 'selected' : ''}>Last 24h</option>
            <option value="7d" ${state.inboxDateFilter === '7d' ? 'selected' : ''}>Last 7 Days</option>
            <option value="30d" ${state.inboxDateFilter === '30d' ? 'selected' : ''}>Last 30 Days</option>
          </select>
        </div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Sender &amp; Org</th><th>Subject &amp; Preview</th><th>Inbox / Email Status</th><th>Date</th><th>Actions</th></tr></thead><tbody>
        ${
          pg.slice.length === 0
            ? '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">No messages match your filter.</td></tr>'
            : pg.slice
                .map(
                  (c) => `<tr>
                    <td><strong>${esc(c.name)}</strong>${c.organization ? `<br /><span class="adm-muted-note">${esc(c.organization)}</span>` : ''}<br /><a href="mailto:${esc(c.email)}" style="color:#6ee7b7;font-size:0.8rem;">${esc(c.email)}</a></td>
                    <td style="max-width:340px;"><span class="badge" style="margin-bottom:0.25rem;">${esc(c.subject || 'General Inquiry')}</span><br />${esc(c.message.slice(0, 100))}${c.message.length > 100 ? '...' : ''}</td>
                    <td>
                      <span class="badge ${c.status === 'unread' ? 'unread' : 'pub'}">${esc(c.status)}</span><br />
                      <span class="adm-muted-note" style="font-size:0.72rem;">Email: ${esc(c.email_delivery_status || 'pending')}</span>
                    </td>
                    <td style="white-space:nowrap;">${esc(formatDate(c.created_at))}</td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-sm" data-inb-open="${c.id}">View</button>
                      <button type="button" class="btn btn-sm btn-secondary" data-inb-retry="${c.id}" title="Retry Email Dispatch"><i class="fa-solid fa-paper-plane"></i></button>
                      <button type="button" class="btn btn-sm btn-secondary" data-inb-read="${c.id}">${c.status === 'unread' ? 'Read' : 'Unread'}</button>
                      <button type="button" class="btn btn-sm btn-secondary" data-inb-arch="${c.id}">${c.archived ? 'Restore' : 'Archive'}</button>
                      <button type="button" class="btn btn-sm btn-danger" data-inb-del="${c.id}">Delete</button>
                    </td>
                  </tr>`
                )
                .join('')
        }
      </tbody></table></div>
      ${renderPaginationHtml('inbox', pg.page, pg.totalPages, filtered.length)}
    </div>
  `;

  document.getElementById('cs-save-btn')?.addEventListener('click', () => {
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement).value;
    cmsMutate(
      'contact_settings',
      'upsert',
      {
        ...cs,
        destinationEmail: v('cs-dest'),
        roleTitle: v('cs-role'),
        organizationName: v('cs-org'),
        locationText: v('cs-loc'),
        heroTitle: v('cs-htitle'),
        availabilityText: v('cs-avail'),
        showContactForm: (document.getElementById('cs-showform') as HTMLInputElement).checked,
        emailNotificationsEnabled: (document.getElementById('cs-notif') as HTMLInputElement).checked,
        sendConfirmationEmail: (document.getElementById('cs-confirm') as HTMLInputElement).checked
      },
      'Protected Contact settings saved!'
    );
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-inb-f]').forEach((b) =>
    b.addEventListener('click', () => {
      state.inboxFilter = b.dataset.inbF as AdminState['inboxFilter'];
      state.pageOffset.inbox = 1;
      renderWorkspace();
    })
  );
  document.getElementById('inb-subj-sel')?.addEventListener('change', (e) => {
    state.inboxSubjectFilter = (e.target as HTMLSelectElement).value;
    state.pageOffset.inbox = 1;
    renderWorkspace();
  });
  document.getElementById('inb-date-sel')?.addEventListener('change', (e) => {
    state.inboxDateFilter = (e.target as HTMLSelectElement).value as AdminState['inboxDateFilter'];
    state.pageOffset.inbox = 1;
    renderWorkspace();
  });

  ws.querySelectorAll<HTMLButtonElement>('[data-inb-open]').forEach((b) =>
    b.addEventListener('click', async () => {
      const id = Number(b.dataset.inbOpen);
      const msg = state.collections!.contacts.find((c) => c.id === id);
      if (!msg) return;
      if (msg.status === 'unread') {
        await cmsMutate('contact', 'upsert', { id, status: 'read', archived: msg.archived });
      }
      openModal(
        `Message: ${msg.subject || 'Inquiry'}`,
        `<div style="display:grid;gap:0.85rem;">
          <div class="adm-muted-note" style="margin:0;">
            From: <strong style="color:#f8fafc;">${esc(msg.name)}</strong> (&lt;${esc(msg.email)}&gt;)
            ${msg.organization ? ` &bull; Org: ${esc(msg.organization)}` : ''}<br />
            Date: ${esc(formatDate(msg.created_at))} &bull; Delivery Status: <strong>${esc(msg.email_delivery_status || 'pending')}</strong>
            ${msg.email_delivery_error ? `<br /><span style="color:#fda4af;">Delivery note: ${esc(msg.email_delivery_error)}</span>` : ''}
          </div>
          <div style="background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:1rem;color:#f1f5f9;white-space:pre-wrap;line-height:1.65;">${esc(msg.message)}</div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <a href="mailto:${esc(msg.email)}?subject=${encodeURIComponent('Re: ' + (msg.subject || 'Portfolio Inquiry'))}" class="btn btn-sm"><i class="fa-solid fa-reply"></i> Reply via Email Client</a>
            <button type="button" class="btn btn-sm btn-secondary" onclick="document.querySelector('[data-inb-retry=\\'${msg.id}\\']')?.click()">Retry Server Dispatch</button>
          </div>
        </div>`
      );
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-inb-retry]').forEach((b) =>
    b.addEventListener('click', () => {
      cmsMutate('contact', 'retry_email', { id: Number(b.dataset.inbRetry) }, 'Email dispatch re-evaluated.');
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-inb-read]').forEach((b) =>
    b.addEventListener('click', () => {
      const msg = state.collections!.contacts.find((c) => c.id === Number(b.dataset.inbRead));
      if (!msg) return;
      cmsMutate('contact', 'upsert', { id: msg.id, status: msg.status === 'unread' ? 'read' : 'unread', archived: msg.archived }, 'Updated.');
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-inb-arch]').forEach((b) =>
    b.addEventListener('click', () => {
      const msg = state.collections!.contacts.find((c) => c.id === Number(b.dataset.inbArch));
      if (!msg) return;
      cmsMutate('contact', 'upsert', { id: msg.id, status: msg.status, archived: !msg.archived }, msg.archived ? 'Restored to active inbox.' : 'Message archived.');
    })
  );

  ws.querySelectorAll<HTMLButtonElement>('[data-inb-del]').forEach((b) =>
    b.addEventListener('click', () => {
      if (window.confirm('Delete this contact inquiry permanently?')) {
        cmsMutate('contact', 'delete', { id: Number(b.dataset.inbDel) }, 'Message deleted.');
      }
    })
  );
}

// =========================================================================
// TAB 13: SECURITY, AUDIT LOGS & JSON BACKUP/RESTORE
// =========================================================================

function renderSecurityTab(ws: HTMLElement): void {
  const logs = state.stats!.recentActivity.filter(
    (a) => !state.auditSearch || `${a.action} ${a.entity_type} ${a.details}`.toLowerCase().includes(state.auditSearch)
  );
  const pg = paginateItems(logs, 'audit');

  ws.innerHTML = `
    <div class="form-grid">
      <div class="panel">
        <div class="panel-head"><h3>Change Administrator Password</h3></div>
        <div class="field"><label>Current Password</label><input id="sec-cur-pw" type="password" /></div>
        <div class="field"><label>New Password (min 8 characters)</label><input id="sec-new-pw" type="password" minlength="8" /></div>
        <button id="sec-pw-btn" type="button" class="btn"><i class="fa-solid fa-key"></i> Update Password</button>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>JSON Backup &amp; Restore</h3></div>
        <p class="adm-muted-note">Export the full portfolio database snapshot as JSON, or restore a previous snapshot cleanly.</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
          <button id="sec-export-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-download"></i> Export Full JSON Backup</button>
        </div>
        <div class="field">
          <label>Restore From JSON Snapshot</label>
          <input id="sec-restore-file" type="file" accept="application/json" />
        </div>
        <button id="sec-restore-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i> Restore Backup</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Security Audit Logs (${logs.length})</h3>
        <input id="sec-audit-filter" class="input-inline" placeholder="Filter audit logs..." value="${esc(state.auditSearch)}" style="max-width:240px;" />
      </div>
      <div class="table-wrap"><table><thead><tr><th>Timestamp</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead><tbody>
        ${pg.slice
          .map(
            (a) => `<tr>
              <td style="white-space:nowrap;">${esc(formatDate(a.created_at))}</td>
              <td>${esc(a.admin_username)}</td>
              <td><span class="badge">${esc(a.action)}</span></td>
              <td>${esc(a.entity_type)} #${esc(a.entity_id)}</td>
              <td>${esc(a.details)}</td>
            </tr>`
          )
          .join('')}
      </tbody></table></div>
      ${renderPaginationHtml('audit', pg.page, pg.totalPages, logs.length)}
    </div>
  `;

  document.getElementById('sec-audit-filter')?.addEventListener('input', (e) => {
    state.auditSearch = (e.target as HTMLInputElement).value.trim().toLowerCase();
    state.pageOffset.audit = 1;
    renderWorkspace();
  });

  document.getElementById('sec-pw-btn')?.addEventListener('click', async () => {
    const currentPassword = (document.getElementById('sec-cur-pw') as HTMLInputElement).value;
    const newPassword = (document.getElementById('sec-new-pw') as HTMLInputElement).value;
    if (!currentPassword || newPassword.length < 8) {
      showToast('Enter current password and a new password (min 8 chars).', true);
      return;
    }
    const ok = await cmsMutate('password', 'upsert', { currentPassword, newPassword }, 'Password changed successfully!');
    if (ok) {
      (document.getElementById('sec-cur-pw') as HTMLInputElement).value = '';
      (document.getElementById('sec-new-pw') as HTMLInputElement).value = '';
    }
  });

  document.getElementById('sec-export-btn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.collections, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `honore-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  });

  document.getElementById('sec-restore-btn')?.addEventListener('click', async () => {
    const file = (document.getElementById('sec-restore-file') as HTMLInputElement).files?.[0];
    if (!file) {
      showToast('Select a backup JSON file first.', true);
      return;
    }
    if (!window.confirm('Restoring a JSON snapshot will overwrite current portfolio profile, theme, and pages. Continue?')) return;
    try {
      const parsed = JSON.parse(await file.text());
      await cmsMutate('restore', 'upsert', parsed, 'Portfolio restored cleanly from JSON backup!');
    } catch (err) {
      showToast((err as Error).message, true);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupShellListeners();
  void checkSessionAndBoot();
});
