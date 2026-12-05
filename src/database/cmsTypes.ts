export interface SiteProfile {
  id: number;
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
  updated_at: string;
}

export interface ExperienceItem {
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
  sort_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface EducationItem {
  id: number;
  institution: string;
  degree_title: string;
  period: string;
  status: string;
  description: string;
  highlights: string[];
  certificate_url: string;
  accent_color: string;
  sort_order: number;
  is_published: boolean;
}

export interface SkillItem {
  id: number;
  category: string;
  name: string;
  proficiency: number;
  icon: string;
  sort_order: number;
  is_published: boolean;
}

export interface ProjectItem {
  id: number;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  live_url: string;
  github_url: string;
  screenshot_url: string;
  screenshots: string[];
  video_url: string;
  document_url: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface CertificateItem {
  id: number;
  title: string;
  issuer: string;
  category: string;
  issue_period: string;
  description: string;
  file_url: string;
  accent_color: string;
  sort_order: number;
  is_published: boolean;
}

export interface PublicationItem {
  id: number;
  title: string;
  category: string;
  summary: string;
  body: string;
  external_url: string;
  video_url: string;
  published_date: string;
  is_published: boolean;
  sort_order: number;
}

export interface MediaItem {
  id: number;
  title: string;
  category: string;
  mime_type: string;
  file_url: string;
  caption: string;
  album: string;
  sort_order: number;
  is_featured: boolean;
  is_published: boolean;
  size_bytes: number;
  created_at: string;
}

export interface PageSetting {
  slug: string;
  title: string;
  nav_label: string;
  meta_description: string;
  hero_title: string;
  hero_subtitle: string;
  background_image: string;
  overlay_opacity: number;
  is_visible: boolean;
  sort_order: number;
  updated_at?: string;
}

export interface AppearanceSettings {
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

export interface ContactInboxRecord {
  id: number;
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  archived: boolean;
  email_delivery_status: string;
  email_provider_message_id: string;
  email_delivery_error: string;
  created_at: string;
  replied_at?: string | null;
}

export interface ContactSettings {
  destinationEmail: string;
  availabilityText: string;
  heroTitle: string;
  heroSubtitle: string;
  introText: string;
  organizationName: string;
  roleTitle: string;
  locationText: string;
  showContactForm: boolean;
  emailNotificationsEnabled: boolean;
  sendConfirmationEmail: boolean;
}

export interface CvLanguageItem {
  id: number;
  language: string;
  speaking: string;
  listening: string;
  reading: string;
  writing: string;
  sort_order: number;
  is_published: boolean;
}

export interface CvReferenceItem {
  id: number;
  name: string;
  position: string;
  organization: string;
  phone: string;
  email: string;
  sort_order: number;
  is_visible_public: boolean;
  include_in_pdf: boolean;
}

export interface CvPersonalInfo {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  maritalStatus: string;
  fatherName: string;
  motherName: string;
  phone: string;
  email: string;
  residence: string;
}

export type CvSectionKey =
  | 'profile'
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'languages'
  | 'hobbies'
  | 'projects'
  | 'references';

export interface CvSectionSetting {
  id: CvSectionKey;
  label: string;
  visible: boolean;
}

export type CvPdfTemplate = 'executive' | 'modern-emerald' | 'academic-classic';

export interface CvConfig {
  cvTitle: string;
  headline: string;
  statement: string;
  summaryHtml: string;
  photoUrl: string;
  photoShape: 'circle' | 'rounded';
  photoPosition: string;
  photoZoom: number;
  selectedProjectIds: number[];
  confirmPisquareDates: boolean;
  showReferencesPublic: boolean;
  showReferenceContactsPublic: boolean;
  includeReferencesInPdf: boolean;
  showSensitivePersonalPublic: boolean;
  showSkillLevels: boolean;
  personalInfo: CvPersonalInfo;
  hobbies: string[];
  declarationText: string;
  pdfTemplate: CvPdfTemplate;
  pdfFilename: string;
  isPublished: boolean;
  sections: CvSectionSetting[];
  updatedAt: string;
}

export interface CvVersionRecord {
  id: number;
  version_label: string;
  status: 'draft' | 'published' | 'archived';
  snapshot: CvConfig;
  created_by: string;
  created_at: string;
  published_at?: string | null;
}

export interface PublicCvPayload {
  profile: SiteProfile;
  cv: CvConfig;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  certificates: CertificateItem[];
  languages: CvLanguageItem[];
  projects: ProjectItem[];
  references: CvReferenceItem[];
  appearance: AppearanceSettings;
  isDraftPreview?: boolean;
}

export interface AuditLogEntry {
  id: number;
  admin_username: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}

export interface PublicPortfolioPayload {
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
  contactSettings?: ContactSettings;
}
