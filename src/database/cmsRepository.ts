import {
  DEFAULT_APPEARANCE,
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_CV_CONFIG,
  seedInitialCmsData
} from './cmsSeed';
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
  PublicCvPayload,
  PublicPortfolioPayload,
  PublicationItem,
  SiteProfile,
  SkillItem
} from './cmsTypes';
import { getPool } from './neonClient';

export async function getPublicPortfolioData(): Promise<PublicPortfolioPayload> {
  await seedInitialCmsData();
  const db = getPool();

  const [
    profileRes,
    expRes,
    eduRes,
    skillsRes,
    projRes,
    certRes,
    pubRes,
    mediaRes,
    pagesRes,
    settingsRes,
    contactSettingsRes
  ] = await Promise.all([
    db.query<SiteProfile>('SELECT * FROM site_profile WHERE id = 1 LIMIT 1'),
    db.query<ExperienceItem>(
      'SELECT * FROM experiences WHERE is_published = TRUE ORDER BY is_current DESC, sort_order ASC, id ASC'
    ),
    db.query<EducationItem>(
      'SELECT * FROM education_items WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    db.query<SkillItem>(
      'SELECT * FROM skills WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    db.query<ProjectItem>(
      'SELECT * FROM projects WHERE is_published = TRUE ORDER BY is_featured DESC, sort_order ASC, id ASC'
    ),
    db.query<CertificateItem>(
      'SELECT * FROM certificates WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    db.query<PublicationItem>(
      'SELECT * FROM publications WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    db.query<MediaItem>(
      'SELECT * FROM media_items WHERE is_published = TRUE ORDER BY is_featured DESC, sort_order ASC, id ASC'
    ),
    db.query<PageSetting>(
      'SELECT * FROM page_settings WHERE is_visible = TRUE ORDER BY sort_order ASC'
    ),
    db.query<{ value: AppearanceSettings }>(
      "SELECT value FROM site_settings WHERE key = 'appearance' LIMIT 1"
    ),
    db.query<{ value: ContactSettings }>(
      "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
    )
  ]);

  const rawContact = {
    ...DEFAULT_CONTACT_SETTINGS,
    ...(contactSettingsRes.rows[0]?.value ?? {})
  };
  // Never override protected destinationEmail from public payloads; keep internal fields server-side when not needed publicly
  const publicContactSettings: ContactSettings = {
    ...rawContact,
    destinationEmail: profileRes.rows[0]?.email || 'tuyishimehonore63@gmail.com'
  };

  return {
    profile: profileRes.rows[0],
    experiences: expRes.rows,
    education: eduRes.rows,
    skills: skillsRes.rows,
    projects: projRes.rows,
    certificates: certRes.rows,
    publications: pubRes.rows,
    media: mediaRes.rows,
    pages: pagesRes.rows,
    appearance: {
      ...DEFAULT_APPEARANCE,
      ...(settingsRes.rows[0]?.value ?? {})
    },
    contactSettings: publicContactSettings
  };
}

export async function getContactSettingsServer(): Promise<ContactSettings> {
  await seedInitialCmsData();
  const db = getPool();
  const res = await db.query<{ value: ContactSettings }>(
    "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
  );
  return {
    ...DEFAULT_CONTACT_SETTINGS,
    ...(res.rows[0]?.value ?? {})
  };
}

export const MANDATORY_CV_DECLARATION =
  'I, Tuyishime Honore, declare that the information I provided is true and accurate.';

function mergeCvConfigWithDefaults(raw: Partial<CvConfig> | undefined): CvConfig {
  const baseSections = DEFAULT_CV_CONFIG.sections;
  const incomingSections = Array.isArray(raw?.sections) ? raw.sections : [];
  const mergedSections = incomingSections.length > 0 ? [...incomingSections] : [...baseSections];
  for (const def of baseSections) {
    if (!mergedSections.some((s) => s.id === def.id)) {
      if (def.id === 'personal') {
        const profIdx = mergedSections.findIndex((s) => s.id === 'profile');
        mergedSections.splice(profIdx >= 0 ? profIdx + 1 : 0, 0, { ...def });
      } else if (def.id === 'hobbies') {
        const refIdx = mergedSections.findIndex((s) => s.id === 'references');
        mergedSections.splice(refIdx >= 0 ? refIdx : mergedSections.length, 0, { ...def });
      } else {
        mergedSections.push({ ...def });
      }
    }
  }

  return {
    ...DEFAULT_CV_CONFIG,
    ...(raw ?? {}),
    personalInfo: {
      ...DEFAULT_CV_CONFIG.personalInfo,
      ...(raw?.personalInfo ?? {})
    },
    hobbies:
      Array.isArray(raw?.hobbies) && raw.hobbies.length > 0
        ? raw.hobbies
        : [...DEFAULT_CV_CONFIG.hobbies],
    declarationText: MANDATORY_CV_DECLARATION,
    sections: mergedSections
  };
}

export async function getCvData(options?: {
  useDraft?: boolean;
  forPdf?: boolean;
  fullMode?: boolean;
}): Promise<PublicCvPayload> {
  await seedInitialCmsData();
  const db = getPool();
  const useDraft = Boolean(options?.useDraft);
  const forPdf = Boolean(options?.forPdf);
  const fullMode = Boolean(options?.fullMode);

  const [
    portfolio,
    cvPubRes,
    cvDraftRes,
    langRes,
    refRes
  ] = await Promise.all([
    getPublicPortfolioData(),
    db.query<{ value: CvConfig }>("SELECT value FROM site_settings WHERE key = 'cv_published' LIMIT 1"),
    useDraft
      ? db.query<{ value: CvConfig }>("SELECT value FROM site_settings WHERE key = 'cv_draft' LIMIT 1")
      : Promise.resolve({ rows: [] as Array<{ value: CvConfig }> }),
    db.query<CvLanguageItem>(
      'SELECT * FROM cv_languages WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    db.query<CvReferenceItem>(
      'SELECT * FROM cv_references ORDER BY sort_order ASC, id ASC'
    )
  ]);

  const publishedCv = mergeCvConfigWithDefaults(cvPubRes.rows[0]?.value);
  const draftCv = useDraft && cvDraftRes.rows[0]?.value
    ? mergeCvConfigWithDefaults({ ...publishedCv, ...cvDraftRes.rows[0].value })
    : publishedCv;

  const activeCv = useDraft ? draftCv : publishedCv;

  // Mask sensitive personal details on public online view if admin disabled public display
  const exposedPersonal =
    forPdf || useDraft || fullMode || activeCv.showSensitivePersonalPublic
      ? activeCv.personalInfo
      : {
          ...activeCv.personalInfo,
          dateOfBirth: '',
          maritalStatus: '',
          fatherName: '',
          motherName: ''
        };

  // Apply PISQUARE period confirmation rule cleanly
  const experiences = portfolio.experiences.map((exp) => {
    if (exp.organization.toLowerCase().includes('pisquare')) {
      return {
        ...exp,
        start_date: activeCv.confirmPisquareDates ? 'November 2025' : exp.start_date,
        end_date: activeCv.confirmPisquareDates ? 'October 2026' : exp.end_date,
        is_current: activeCv.confirmPisquareDates ? false : exp.is_current
      };
    }
    return exp;
  });

  const selectedProjects =
    Array.isArray(activeCv.selectedProjectIds) && activeCv.selectedProjectIds.length > 0 && !fullMode
      ? portfolio.projects.filter((p) => activeCv.selectedProjectIds.includes(p.id))
      : portfolio.projects.filter((p) => p.is_featured || p.sort_order <= 6 || fullMode);

  // Enforce privacy on references unless full CV mode or explicitly enabled by admin
  const references = refRes.rows
    .filter((r) => {
      if (forPdf && fullMode) return true;
      if (forPdf) return activeCv.includeReferencesInPdf && r.include_in_pdf;
      return activeCv.showReferencesPublic && r.is_visible_public;
    })
    .map((r) => {
      if (forPdf || useDraft || fullMode || activeCv.showReferenceContactsPublic) {
        return r;
      }
      return { ...r, phone: '', email: '' };
    });

  return {
    profile: portfolio.profile,
    cv: {
      ...activeCv,
      personalInfo: exposedPersonal,
      declarationText: MANDATORY_CV_DECLARATION
    },
    experiences,
    education: portfolio.education,
    skills: portfolio.skills,
    certificates: portfolio.certificates,
    languages: langRes.rows,
    projects: selectedProjects,
    references,
    appearance: portfolio.appearance,
    isDraftPreview: useDraft && Boolean(cvDraftRes.rows[0]?.value)
  };
}

export async function recordVisitorEvent(
  pagePath: string,
  userAgent: string,
  referrer: string
): Promise<void> {
  await seedInitialCmsData();
  const db = getPool();
  await db.query(
    `INSERT INTO visitor_events (page_path, user_agent, referrer)
     VALUES ($1, $2, $3)`,
    [pagePath.slice(0, 200), userAgent.slice(0, 300), referrer.slice(0, 300)]
  );
}

export async function getAdminOverviewStats(): Promise<{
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
}> {
  await seedInitialCmsData();
  const db = getPool();

  const [countsRes, trendRes, activityRes] = await Promise.all([
    db.query<{
      total_visitors: number;
      visitors_today: number;
      total_projects: number;
      published_projects: number;
      draft_projects: number;
      total_experiences: number;
      total_education: number;
      total_skills: number;
      total_certificates: number;
      total_publications: number;
      total_gallery_images: number;
      total_media: number;
      total_contacts: number;
      unread_contacts: number;
      last_updated_at: string | null;
    }>(`
      SELECT
        (SELECT COUNT(*)::int FROM visitor_events) AS total_visitors,
        (SELECT COUNT(*)::int FROM visitor_events WHERE visited_at >= CURRENT_DATE) AS visitors_today,
        (SELECT COUNT(*)::int FROM projects) AS total_projects,
        (SELECT COUNT(*)::int FROM projects WHERE is_published = TRUE) AS published_projects,
        (SELECT COUNT(*)::int FROM projects WHERE is_published = FALSE) AS draft_projects,
        (SELECT COUNT(*)::int FROM experiences) AS total_experiences,
        (SELECT COUNT(*)::int FROM education_items) AS total_education,
        (SELECT COUNT(*)::int FROM skills) AS total_skills,
        (SELECT COUNT(*)::int FROM certificates) AS total_certificates,
        (SELECT COUNT(*)::int FROM publications) AS total_publications,
        (SELECT COUNT(*)::int FROM media_items WHERE (category = 'Gallery' OR mime_type LIKE 'image/%') AND category <> 'Background') AS total_gallery_images,
        (SELECT COUNT(*)::int FROM media_items) AS total_media,
        (SELECT COUNT(*)::int FROM contacts WHERE archived = FALSE) AS total_contacts,
        (SELECT COUNT(*)::int FROM contacts WHERE status = 'unread' AND archived = FALSE) AS unread_contacts,
        (SELECT MAX(created_at)::text FROM audit_logs) AS last_updated_at
    `),
    db.query<{ day: string; views: number }>(`
      SELECT TO_CHAR(visited_at::date, 'Mon DD') AS day, COUNT(*)::int AS views
      FROM visitor_events
      WHERE visited_at >= NOW() - INTERVAL '7 days'
      GROUP BY visited_at::date
      ORDER BY visited_at::date ASC
    `),
    db.query<AuditLogEntry>(
      'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 20'
    )
  ]);

  const c = countsRes.rows[0];
  return {
    totalVisitors: c.total_visitors,
    visitorsToday: c.visitors_today,
    totalProjects: c.total_projects,
    publishedProjects: c.published_projects,
    draftProjects: c.draft_projects,
    totalExperiences: c.total_experiences,
    totalEducation: c.total_education,
    totalSkills: c.total_skills,
    totalCertificates: c.total_certificates,
    totalPublications: c.total_publications,
    totalGalleryImages: c.total_gallery_images,
    totalMedia: c.total_media,
    totalContacts: c.total_contacts,
    unreadContacts: c.unread_contacts,
    lastUpdatedAt: c.last_updated_at || new Date().toISOString(),
    recentVisitors: trendRes.rows,
    recentActivity: activityRes.rows
  };
}

export async function getAllAdminCollections(): Promise<{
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
}> {
  await seedInitialCmsData();
  const db = getPool();

  const [
    profileRes,
    expRes,
    eduRes,
    skillsRes,
    projRes,
    certRes,
    pubRes,
    mediaRes,
    pagesRes,
    settingsRes,
    contactsRes,
    contactSettingsRes,
    cvPubRes,
    cvDraftRes,
    cvLangRes,
    cvRefRes,
    cvVerRes
  ] = await Promise.all([
    db.query<SiteProfile>('SELECT * FROM site_profile WHERE id = 1 LIMIT 1'),
    db.query<ExperienceItem>('SELECT * FROM experiences ORDER BY is_current DESC, sort_order ASC, id ASC'),
    db.query<EducationItem>('SELECT * FROM education_items ORDER BY sort_order ASC, id ASC'),
    db.query<SkillItem>('SELECT * FROM skills ORDER BY sort_order ASC, id ASC'),
    db.query<ProjectItem>('SELECT * FROM projects ORDER BY sort_order ASC, id ASC'),
    db.query<CertificateItem>('SELECT * FROM certificates ORDER BY sort_order ASC, id ASC'),
    db.query<PublicationItem>('SELECT * FROM publications ORDER BY sort_order ASC, id ASC'),
    db.query<MediaItem>('SELECT * FROM media_items ORDER BY sort_order ASC, created_at DESC, id DESC'),
    db.query<PageSetting>('SELECT * FROM page_settings ORDER BY sort_order ASC'),
    db.query<{ value: AppearanceSettings }>(
      "SELECT value FROM site_settings WHERE key = 'appearance' LIMIT 1"
    ),
    db.query<ContactInboxRecord>('SELECT * FROM contacts ORDER BY created_at DESC'),
    db.query<{ value: ContactSettings }>(
      "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
    ),
    db.query<{ value: CvConfig }>("SELECT value FROM site_settings WHERE key = 'cv_published' LIMIT 1"),
    db.query<{ value: CvConfig }>("SELECT value FROM site_settings WHERE key = 'cv_draft' LIMIT 1"),
    db.query<CvLanguageItem>('SELECT * FROM cv_languages ORDER BY sort_order ASC, id ASC'),
    db.query<CvReferenceItem>('SELECT * FROM cv_references ORDER BY sort_order ASC, id ASC'),
    db.query<CvVersionRecord>('SELECT * FROM cv_versions ORDER BY created_at DESC LIMIT 20')
  ]);

  const cvPublished: CvConfig = {
    ...DEFAULT_CV_CONFIG,
    ...(cvPubRes.rows[0]?.value ?? {})
  };

  return {
    profile: profileRes.rows[0],
    experiences: expRes.rows,
    education: eduRes.rows,
    skills: skillsRes.rows,
    projects: projRes.rows,
    certificates: certRes.rows,
    publications: pubRes.rows,
    media: mediaRes.rows,
    pages: pagesRes.rows,
    appearance: {
      ...DEFAULT_APPEARANCE,
      ...(settingsRes.rows[0]?.value ?? {})
    },
    contacts: contactsRes.rows,
    contactSettings: {
      ...DEFAULT_CONTACT_SETTINGS,
      ...(contactSettingsRes.rows[0]?.value ?? {})
    },
    cvPublished,
    cvDraft: cvDraftRes.rows[0]?.value ? { ...cvPublished, ...cvDraftRes.rows[0].value } : null,
    cvLanguages: cvLangRes.rows,
    cvReferences: cvRefRes.rows,
    cvVersions: cvVerRes.rows
  };
}
