import { getPool } from './neonClient';

let cmsSchemaPromise: Promise<void> | null = null;

export async function ensureFullCmsSchema(): Promise<void> {
  if (cmsSchemaPromise) return cmsSchemaPromise;

  cmsSchemaPromise = (async () => {
    const db = getPool();

    await db.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'unread';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS organization TEXT NOT NULL DEFAULT '';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT 'General Inquiry';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS email_delivery_status TEXT NOT NULL DEFAULT 'pending';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS email_provider_message_id TEXT NOT NULL DEFAULT '';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS email_delivery_error TEXT NOT NULL DEFAULT '';
      CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts (created_at DESC);

      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'super_admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_login_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        csrf_token TEXT NOT NULL,
        ip_address TEXT NOT NULL DEFAULT '',
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions (expires_at);

      CREATE TABLE IF NOT EXISTS site_profile (
        id INTEGER PRIMARY KEY DEFAULT 1,
        full_name TEXT NOT NULL,
        headline TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        intro TEXT NOT NULL,
        bio_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
        current_title TEXT NOT NULL,
        current_organization TEXT NOT NULL,
        current_period TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        location TEXT NOT NULL,
        github_url TEXT NOT NULL,
        linkedin_url TEXT NOT NULL,
        twitter_url TEXT NOT NULL,
        youtube_ict_url TEXT NOT NULL,
        youtube_ministry_url TEXT NOT NULL,
        whatsapp_channel_url TEXT NOT NULL,
        profile_image_url TEXT NOT NULL,
        hero_image_url TEXT NOT NULL,
        cv_file_url TEXT NOT NULL,
        footer_about TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS experiences (
        id SERIAL PRIMARY KEY,
        organization TEXT NOT NULL,
        job_title TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL DEFAULT '',
        is_current BOOLEAN NOT NULL DEFAULT FALSE,
        location TEXT NOT NULL DEFAULT 'Rwanda',
        summary TEXT NOT NULL DEFAULT '',
        responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
        achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
        logo_url TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        accent_color TEXT NOT NULL DEFAULT '#10b981',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS education_items (
        id SERIAL PRIMARY KEY,
        institution TEXT NOT NULL,
        degree_title TEXT NOT NULL,
        period TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Completed',
        description TEXT NOT NULL DEFAULT '',
        highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
        certificate_url TEXT NOT NULL DEFAULT '',
        accent_color TEXT NOT NULL DEFAULT '#0ea5e9',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS skills (
        id SERIAL PRIMARY KEY,
        category TEXT NOT NULL,
        name TEXT NOT NULL,
        proficiency INTEGER NOT NULL DEFAULT 85,
        icon TEXT NOT NULL DEFAULT 'fa-solid fa-code',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Web Application',
        description TEXT NOT NULL,
        technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
        live_url TEXT NOT NULL DEFAULT '',
        github_url TEXT NOT NULL DEFAULT '',
        screenshot_url TEXT NOT NULL DEFAULT '',
        screenshots JSONB NOT NULL DEFAULT '[]'::jsonb,
        video_url TEXT NOT NULL DEFAULT '',
        document_url TEXT NOT NULL DEFAULT '',
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE projects ADD COLUMN IF NOT EXISTS screenshots JSONB NOT NULL DEFAULT '[]'::jsonb;

      CREATE TABLE IF NOT EXISTS certificates (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        issuer TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Certification',
        issue_period TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        file_url TEXT NOT NULL DEFAULT '',
        accent_color TEXT NOT NULL DEFAULT '#10b981',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS publications (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Ministry & Leadership',
        summary TEXT NOT NULL DEFAULT '',
        body TEXT NOT NULL DEFAULT '',
        external_url TEXT NOT NULL DEFAULT '',
        video_url TEXT NOT NULL DEFAULT '',
        published_date TEXT NOT NULL DEFAULT '',
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS media_items (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Image',
        mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
        file_url TEXT NOT NULL,
        caption TEXT NOT NULL DEFAULT '',
        album TEXT NOT NULL DEFAULT 'General',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        size_bytes INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS caption TEXT NOT NULL DEFAULT '';
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS album TEXT NOT NULL DEFAULT 'General';
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;

      CREATE TABLE IF NOT EXISTS admin_reset_tokens (
        token_hash TEXT PRIMARY KEY,
        admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        used BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS page_settings (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        nav_label TEXT NOT NULL,
        meta_description TEXT NOT NULL DEFAULT '',
        hero_title TEXT NOT NULL DEFAULT '',
        hero_subtitle TEXT NOT NULL DEFAULT '',
        background_image TEXT NOT NULL DEFAULT '',
        overlay_opacity DOUBLE PRECISION NOT NULL DEFAULT 0.62,
        is_visible BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS visitor_events (
        id SERIAL PRIMARY KEY,
        page_path TEXT NOT NULL,
        user_agent TEXT NOT NULL DEFAULT '',
        referrer TEXT NOT NULL DEFAULT '',
        visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_visitor_events_visited ON visitor_events (visited_at DESC);

      CREATE TABLE IF NOT EXISTS cv_languages (
        id SERIAL PRIMARY KEY,
        language TEXT NOT NULL,
        speaking TEXT NOT NULL DEFAULT 'Excellent',
        listening TEXT NOT NULL DEFAULT 'Excellent',
        reading TEXT NOT NULL DEFAULT 'Excellent',
        writing TEXT NOT NULL DEFAULT 'Excellent',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS cv_references (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        position TEXT NOT NULL DEFAULT '',
        organization TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_visible_public BOOLEAN NOT NULL DEFAULT FALSE,
        include_in_pdf BOOLEAN NOT NULL DEFAULT FALSE
      );

      CREATE TABLE IF NOT EXISTS cv_versions (
        id SERIAL PRIMARY KEY,
        version_label TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'published',
        snapshot JSONB NOT NULL,
        created_by TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        published_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        admin_username TEXT NOT NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL DEFAULT '',
        details TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs (created_at DESC);
    `);
  })().catch((err) => {
    cmsSchemaPromise = null;
    throw err;
  });

  return cmsSchemaPromise;
}
