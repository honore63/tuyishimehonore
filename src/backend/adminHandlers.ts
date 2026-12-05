import crypto from 'crypto';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import path from 'path';
import {
  authenticateAdminRequest,
  checkLoginRateLimit,
  clearFailedLogins,
  clearSessionCookie,
  createAdminSession,
  destroyAdminSession,
  getClientIp,
  hashPassword,
  hashSessionToken,
  logAdminAudit,
  recordFailedLogin,
  setSessionCookie,
  verifyCsrfHeader,
  verifyPassword
} from '../database/auth';
import {
  getAllAdminCollections,
  getAdminOverviewStats,
  getPublicPortfolioData,
  recordVisitorEvent
} from '../database/cmsRepository';
import { DEFAULT_CONTACT_SETTINGS, DEFAULT_CV_CONFIG, seedInitialCmsData } from '../database/cmsSeed';
import type { ContactSettings, CvConfig, CvSectionKey } from '../database/cmsTypes';
import { getPool } from '../database/neonClient';
import {
  getActiveEmailProviderName,
  isEmailProviderConfigured,
  sendInquiryNotificationEmail
} from './emailService';
import { bool, num, readJsonBody, sendJson, setCorsHeaders, str, strArray, strLines } from './httpUtils';

const VALID_CV_SECTIONS = new Set<CvSectionKey>([
  'profile',
  'personal',
  'summary',
  'experience',
  'education',
  'skills',
  'certifications',
  'languages',
  'hobbies',
  'projects',
  'references'
]);

function normalizeCvConfig(raw: Record<string, unknown>, base: CvConfig): CvConfig {
  const sectionsRaw = Array.isArray(raw.sections) ? raw.sections : base.sections;
  const sections = sectionsRaw
    .map((s) => {
      const obj = s as Record<string, unknown>;
      const id = str(obj.id) as CvSectionKey;
      if (!VALID_CV_SECTIONS.has(id)) return null;
      return {
        id,
        label: str(obj.label, id),
        visible: obj.visible !== false
      };
    })
    .filter((s): s is CvConfig['sections'][number] => s !== null);

  const rawPersonal =
    raw.personalInfo && typeof raw.personalInfo === 'object'
      ? (raw.personalInfo as Record<string, unknown>)
      : {};
  const basePersonal = base.personalInfo || {
    fullName: 'TUYISHIME Honore',
    dateOfBirth: '28 February 2002',
    gender: 'Male',
    nationality: 'Rwandan',
    maritalStatus: 'Single',
    fatherName: 'KWITONDA Gaspard',
    motherName: 'MUKANKUNDIYE Philomene',
    phone: '+250 791 684 429',
    email: 'tuyishimehonore63@gmail.com',
    residence: 'Eastern Province, Nyagatare District, Matimba Sector, Kagitumba Cell, Rwanda'
  };

  const hobbiesParsed =
    raw.hobbies !== undefined
      ? strLines(raw.hobbies)
      : Array.isArray(base.hobbies)
        ? base.hobbies
        : [];

  return {
    cvTitle: str(raw.cvTitle, base.cvTitle),
    headline: str(raw.headline, base.headline),
    statement: str(raw.statement, base.statement),
    summaryHtml: str(raw.summaryHtml, base.summaryHtml),
    photoUrl: str(raw.photoUrl, base.photoUrl),
    photoShape: raw.photoShape === 'circle' ? 'circle' : 'rounded',
    photoPosition: str(raw.photoPosition, base.photoPosition),
    photoZoom: Math.min(2, Math.max(0.8, Number(raw.photoZoom ?? base.photoZoom) || 1)),
    selectedProjectIds: Array.isArray(raw.selectedProjectIds)
      ? raw.selectedProjectIds.map((x) => Number(x)).filter((x) => Number.isFinite(x) && x > 0)
      : base.selectedProjectIds,
    confirmPisquareDates: bool(raw.confirmPisquareDates, base.confirmPisquareDates),
    showReferencesPublic: bool(raw.showReferencesPublic, base.showReferencesPublic),
    showReferenceContactsPublic: bool(raw.showReferenceContactsPublic, Boolean(base.showReferenceContactsPublic)),
    includeReferencesInPdf: bool(raw.includeReferencesInPdf, base.includeReferencesInPdf),
    showSensitivePersonalPublic:
      raw.showSensitivePersonalPublic === undefined
        ? base.showSensitivePersonalPublic !== false
        : bool(raw.showSensitivePersonalPublic, true),
    showSkillLevels: bool(raw.showSkillLevels, base.showSkillLevels),
    personalInfo: {
      fullName: str(rawPersonal.fullName, basePersonal.fullName),
      dateOfBirth: str(rawPersonal.dateOfBirth, basePersonal.dateOfBirth),
      gender: str(rawPersonal.gender, basePersonal.gender),
      nationality: str(rawPersonal.nationality, basePersonal.nationality),
      maritalStatus: str(rawPersonal.maritalStatus, basePersonal.maritalStatus),
      fatherName: str(rawPersonal.fatherName, basePersonal.fatherName),
      motherName: str(rawPersonal.motherName, basePersonal.motherName),
      phone: str(rawPersonal.phone, basePersonal.phone),
      email: str(rawPersonal.email, basePersonal.email),
      residence: str(rawPersonal.residence, basePersonal.residence)
    },
    hobbies: hobbiesParsed.length > 0 ? hobbiesParsed : base.hobbies || [],
    declarationText: 'I, Tuyishime Honore, declare that the information I provided is true and accurate.',
    pdfTemplate:
      raw.pdfTemplate === 'modern-emerald' || raw.pdfTemplate === 'academic-classic'
        ? raw.pdfTemplate
        : 'executive',
    pdfFilename: str(raw.pdfFilename, base.pdfFilename) || 'Honore_Tuyishime_Professional_CV.pdf',
    isPublished: raw.isPublished === undefined ? base.isPublished : bool(raw.isPublished, base.isPublished),
    sections: sections.length > 0 ? sections : base.sections,
    updatedAt: new Date().toISOString()
  };
}

async function toggleTablePublish(
  table: 'experiences' | 'education_items' | 'skills' | 'projects' | 'certificates' | 'publications',
  id: number,
  explicitVal: unknown,
  adminUsername: string,
  entityType: string
): Promise<void> {
  const db = getPool();
  const hasExplicit = explicitVal !== undefined;
  const res = hasExplicit
    ? await db.query<{ is_published: boolean }>(
        `UPDATE ${table} SET is_published = $1 WHERE id = $2 RETURNING is_published`,
        [bool(explicitVal, true), id]
      )
    : await db.query<{ is_published: boolean }>(
        `UPDATE ${table} SET is_published = NOT is_published WHERE id = $1 RETURNING is_published`,
        [id]
      );
  const next = res.rows[0]?.is_published ?? true;
  await logAdminAudit(adminUsername, next ? 'PUBLISH' : 'UNPUBLISH', entityType, id, `Toggled ${entityType} visibility`);
}

export async function handlePublicPortfolio(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    if (req.method === 'GET') {
      const data = await getPublicPortfolioData();
      const urlObj = new URL(req.url || '/api/portfolio', 'http://localhost');
      if (urlObj.searchParams.get('preview') === 'draft') {
        const admin = await authenticateAdminRequest(req);
        if (admin) {
          const db = getPool();
          const draftRes = await db.query<{ value: Record<string, unknown> }>(
            "SELECT value FROM site_settings WHERE key = 'appearance_draft' LIMIT 1"
          );
          if (draftRes.rows[0]?.value) {
            data.appearance = { ...data.appearance, ...(draftRes.rows[0].value as object) };
          }
        }
      }
      sendJson(res, 200, data);
      return;
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req, 64 * 1024);
      const pagePath = str(body.pagePath, '/');
      const userAgent = String(req.headers['user-agent'] || '');
      const referrer = str(body.referrer, '');
      await recordVisitorEvent(pagePath, userAgent, referrer);
      sendJson(res, 201, { ok: true });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    console.error('Public portfolio API error:', error);
    sendJson(res, 500, { error: 'Failed to load portfolio data.' });
  }
}

export async function handleAdminAuth(req: IncomingMessage, res: ServerResponse): Promise<void> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    await seedInitialCmsData();

    if (req.method === 'GET') {
      const admin = await authenticateAdminRequest(req);
      if (!admin) {
        sendJson(res, 401, { authenticated: false });
        return;
      }
      sendJson(res, 200, {
        authenticated: true,
        admin: {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          role: admin.role
        },
        csrfToken: admin.csrfToken
      });
      return;
    }

    if (req.method === 'POST') {
      const ip = getClientIp(req);
      const rateCheck = checkLoginRateLimit(ip);
      if (!rateCheck.allowed) {
        sendJson(res, 429, {
          error: `Too many login attempts. Try again in ${rateCheck.retryAfterSec} seconds.`
        });
        return;
      }

      const body = await readJsonBody(req, 32 * 1024);
      const authAction = str(body.action, 'login');

      if (authAction === 'request_reset') {
        const emailInput = str(body.email);
        if (!emailInput) {
          sendJson(res, 400, { error: 'Email address is required.' });
          return;
        }
        const db = getPool();
        const userRes = await db.query<{ id: number; username: string; email: string }>(
          'SELECT id, username, email FROM admin_users WHERE LOWER(email) = LOWER($1) LIMIT 1',
          [emailInput]
        );
        if (userRes.rows[0]) {
          const resetCode = crypto.randomBytes(16).toString('hex');
          const tokenHash = hashSessionToken(resetCode);
          const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
          await db.query(
            `INSERT INTO admin_reset_tokens (token_hash, admin_id, expires_at, used)
             VALUES ($1, $2, $3, FALSE)`,
            [tokenHash, userRes.rows[0].id, expiresAt.toISOString()]
          );
          await logAdminAudit(userRes.rows[0].username, 'RESET_REQUESTED', 'auth', userRes.rows[0].id, `IP: ${ip}`);
          console.info(`[ADMIN RESET] One-time reset token generated for ${userRes.rows[0].email} (valid 15m): ${resetCode}`);
        }
        sendJson(res, 200, {
          ok: true,
          message: 'If that admin email exists, a one-time reset token has been generated on the server (or sent via configured mail).'
        });
        return;
      }

      if (authAction === 'reset_password') {
        const emailInput = str(body.email);
        const tokenInput = str(body.token);
        const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
        if (!emailInput || !tokenInput || newPassword.length < 8) {
          sendJson(res, 400, { error: 'Email, reset token, and new password (8+ chars) are required.' });
          return;
        }
        const db = getPool();
        const userRes = await db.query<{ id: number; username: string }>(
          'SELECT id, username FROM admin_users WHERE LOWER(email) = LOWER($1) LIMIT 1',
          [emailInput]
        );
        const user = userRes.rows[0];
        if (!user) {
          recordFailedLogin(ip);
          sendJson(res, 401, { error: 'Invalid email or reset token.' });
          return;
        }
        const tokenHash = hashSessionToken(tokenInput);
        const tokenRes = await db.query<{ token_hash: string }>(
          `SELECT token_hash FROM admin_reset_tokens
           WHERE token_hash = $1 AND admin_id = $2 AND used = FALSE AND expires_at > NOW()
           LIMIT 1`,
          [tokenHash, user.id]
        );
        const envKey = process.env.ADMIN_RECOVERY_KEY || '';
        const matchesRecoveryKey =
          envKey.length >= 8 &&
          tokenInput.length === envKey.length &&
          crypto.timingSafeEqual(Buffer.from(tokenInput), Buffer.from(envKey));

        if (tokenRes.rows.length === 0 && !matchesRecoveryKey) {
          recordFailedLogin(ip);
          sendJson(res, 401, { error: 'Invalid or expired reset token.' });
          return;
        }
        await db.query('UPDATE admin_users SET password_hash = $1 WHERE id = $2', [
          hashPassword(newPassword),
          user.id
        ]);
        if (tokenRes.rows.length > 0) {
          await db.query('UPDATE admin_reset_tokens SET used = TRUE WHERE token_hash = $1', [tokenHash]);
        }
        await db.query('DELETE FROM admin_sessions WHERE admin_id = $1', [user.id]);
        await logAdminAudit(user.username, 'PASSWORD_RESET', 'auth', user.id, `IP: ${ip}`);
        sendJson(res, 200, { ok: true, message: 'Password reset completed. Please sign in.' });
        return;
      }

      const username = str(body.username);
      const password = typeof body.password === 'string' ? body.password : '';

      if (!username || !password) {
        sendJson(res, 400, { error: 'Username and password are required.' });
        return;
      }

      const db = getPool();
      const userRes = await db.query<{
        id: number;
        username: string;
        email: string;
        password_hash: string;
        role: string;
      }>(
        'SELECT id, username, email, password_hash, role FROM admin_users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1) LIMIT 1',
        [username]
      );

      const user = userRes.rows[0];
      if (!user || !verifyPassword(password, user.password_hash)) {
        recordFailedLogin(ip);
        await logAdminAudit(username || 'unknown', 'LOGIN_FAILED', 'auth', '-', `IP: ${ip}`);
        sendJson(res, 401, { error: 'Invalid username or password.' });
        return;
      }

      clearFailedLogins(ip);
      await db.query('UPDATE admin_users SET last_login_at = NOW() WHERE id = $1', [user.id]);
      const session = await createAdminSession(user.id, ip);
      setSessionCookie(res, session.rawToken, session.expiresAt);
      await logAdminAudit(user.username, 'LOGIN_SUCCESS', 'auth', user.id, `IP: ${ip}`);

      sendJson(res, 200, {
        authenticated: true,
        admin: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        },
        csrfToken: session.csrfToken
      });
      return;
    }

    if (req.method === 'DELETE') {
      const admin = await authenticateAdminRequest(req);
      if (admin && !verifyCsrfHeader(req, admin)) {
        sendJson(res, 403, { error: 'Invalid CSRF token.' });
        return;
      }
      await destroyAdminSession(req);
      clearSessionCookie(res);
      if (admin) {
        await logAdminAudit(admin.username, 'LOGOUT', 'auth', admin.id, 'Signed out');
      }
      sendJson(res, 200, { authenticated: false });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    console.error('Admin auth error:', error);
    sendJson(res, 500, { error: 'Authentication service error.' });
  }
}

export async function handleAdminCms(req: IncomingMessage, res: ServerResponse): Promise<void> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    const admin = await authenticateAdminRequest(req);
    if (!admin) {
      sendJson(res, 401, { error: 'Authentication required.' });
      return;
    }

    if (!['super_admin', 'admin', 'editor'].includes(admin.role)) {
      sendJson(res, 403, { error: 'Insufficient permissions.' });
      return;
    }

    if (!verifyCsrfHeader(req, admin)) {
      sendJson(res, 403, { error: 'Invalid or missing CSRF token.' });
      return;
    }

    const db = getPool();
    const urlObj = new URL(req.url || '/api/admin/cms', 'http://localhost');

    if (req.method === 'GET') {
      if (urlObj.searchParams.get('action') === 'backup') {
        const collections = await getAllAdminCollections();
        await logAdminAudit(admin.username, 'BACKUP_EXPORT', 'database', 'all', 'Exported full JSON backup');
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="honore-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`
        );
        res.end(
          JSON.stringify(
            {
              exportedAt: new Date().toISOString(),
              version: '2.0.0',
              data: collections
            },
            null,
            2
          )
        );
        return;
      }

      const [stats, collections, extraRes] = await Promise.all([
        getAdminOverviewStats(),
        getAllAdminCollections(),
        db.query<{ key: string; value: unknown }>(
          "SELECT key, value FROM site_settings WHERE key IN ('appearance_draft', 'appearance_previous')"
        )
      ]);
      const draftRow = extraRes.rows.find((r) => r.key === 'appearance_draft');
      const prevRow = extraRes.rows.find((r) => r.key === 'appearance_previous');
      sendJson(res, 200, {
        stats,
        collections,
        admin,
        appearanceDraft: draftRow?.value ?? null,
        hasPreviousAppearance: Boolean(prevRow?.value),
        smtpConfigured: isEmailProviderConfigured(),
        emailProvider: getActiveEmailProviderName()
      });
      return;
    }

    if (req.method !== 'POST' && req.method !== 'PUT') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }

    const body = await readJsonBody(req);
    const entity = str(body.entity);
    const action = str(body.action, 'upsert');
    const payload = (body.data && typeof body.data === 'object'
      ? body.data
      : {}) as Record<string, unknown>;

    switch (entity) {
      case 'profile': {
        await db.query(
          `UPDATE site_profile SET
            full_name = $1, headline = $2, subtitle = $3, intro = $4,
            bio_paragraphs = $5::jsonb, current_title = $6, current_organization = $7,
            current_period = $8, email = $9, phone = $10, location = $11,
            github_url = $12, linkedin_url = $13, twitter_url = $14,
            youtube_ict_url = $15, youtube_ministry_url = $16, whatsapp_channel_url = $17,
            profile_image_url = $18, hero_image_url = $19, cv_file_url = $20,
            footer_about = $21, updated_at = NOW()
           WHERE id = 1`,
          [
            str(payload.full_name),
            str(payload.headline),
            str(payload.subtitle),
            str(payload.intro),
            JSON.stringify(strLines(payload.bio_paragraphs)),
            str(payload.current_title),
            str(payload.current_organization),
            str(payload.current_period),
            str(payload.email),
            str(payload.phone),
            str(payload.location),
            str(payload.github_url),
            str(payload.linkedin_url),
            str(payload.twitter_url),
            str(payload.youtube_ict_url),
            str(payload.youtube_ministry_url),
            str(payload.whatsapp_channel_url),
            str(payload.profile_image_url),
            str(payload.hero_image_url),
            str(payload.cv_file_url),
            str(payload.footer_about)
          ]
        );
        await logAdminAudit(admin.username, 'UPDATE', 'profile', 1, 'Updated site profile');
        break;
      }

      case 'appearance': {
        const client = await db.connect();
        try {
          await client.query('BEGIN');
          if (action === 'save_draft') {
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance_draft', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(payload)]
            );
            await logAdminAudit(admin.username, 'DRAFT_SAVE', 'appearance', 'draft', 'Saved appearance draft');
          } else if (action === 'discard_draft') {
            await client.query("DELETE FROM site_settings WHERE key = 'appearance_draft'");
            await logAdminAudit(admin.username, 'DRAFT_DISCARD', 'appearance', 'draft', 'Discarded appearance draft');
          } else if (action === 'revert') {
            const prev = await client.query<{ value: unknown }>(
              "SELECT value FROM site_settings WHERE key = 'appearance_previous' LIMIT 1"
            );
            if (!prev.rows[0]?.value) {
              await client.query('ROLLBACK');
              sendJson(res, 400, { error: 'No previous saved appearance version found.' });
              return;
            }
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(prev.rows[0].value)]
            );
            await logAdminAudit(admin.username, 'REVERT', 'appearance', 'theme', 'Reverted appearance to previous version');
          } else {
            const cur = await client.query<{ value: unknown }>(
              "SELECT value FROM site_settings WHERE key = 'appearance' LIMIT 1"
            );
            if (cur.rows[0]?.value) {
              await client.query(
                `INSERT INTO site_settings (key, value, updated_at)
                 VALUES ('appearance_previous', $1::jsonb, NOW())
                 ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
                [JSON.stringify(cur.rows[0].value)]
              );
            }
            const valueToPublish =
              action === 'publish_draft'
                ? (
                    await client.query<{ value: unknown }>(
                      "SELECT value FROM site_settings WHERE key = 'appearance_draft' LIMIT 1"
                    )
                  ).rows[0]?.value ?? payload
                : payload;
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(valueToPublish)]
            );
            await client.query("DELETE FROM site_settings WHERE key = 'appearance_draft'");
            await logAdminAudit(admin.username, 'PUBLISH', 'appearance', 'theme', 'Published appearance settings');
          }
          await client.query('COMMIT');
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }
        break;
      }

      case 'page': {
        const slug = str(payload.slug);
        if (!slug) {
          sendJson(res, 400, { error: 'Page slug is required.' });
          return;
        }
        await db.query(
          `UPDATE page_settings SET
            title = $1, nav_label = $2, meta_description = $3,
            hero_title = $4, hero_subtitle = $5, background_image = $6,
            overlay_opacity = $7, is_visible = $8, sort_order = $9, updated_at = NOW()
           WHERE slug = $10`,
          [
            str(payload.title),
            str(payload.nav_label),
            str(payload.meta_description),
            str(payload.hero_title),
            str(payload.hero_subtitle),
            str(payload.background_image),
            num(payload.overlay_opacity, 0.65),
            bool(payload.is_visible, true),
            num(payload.sort_order, 1),
            slug
          ]
        );
        await logAdminAudit(admin.username, 'UPDATE', 'page', slug, `Updated page "${slug}"`);
        break;
      }

      case 'experience': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM experiences WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'experience', id, 'Deleted experience record');
        } else if (action === 'toggle_publish' && id > 0) {
          await toggleTablePublish('experiences', id, payload.is_published, admin.username, 'experience');
        } else {
          const client = await db.connect();
          try {
            await client.query('BEGIN');
            const isCurr = bool(payload.is_current);
            if (isCurr && bool(payload.clearOtherCurrent)) {
              await client.query(
                id > 0 ? 'UPDATE experiences SET is_current = FALSE WHERE id <> $1' : 'UPDATE experiences SET is_current = FALSE',
                id > 0 ? [id] : []
              );
            }
            if (id > 0) {
              await client.query(
                `UPDATE experiences SET
                  organization=$1, job_title=$2, start_date=$3, end_date=$4,
                  is_current=$5, location=$6, summary=$7, responsibilities=$8::jsonb,
                  achievements=$9::jsonb, logo_url=$10, image_url=$11, accent_color=$12,
                  sort_order=$13, is_published=$14, updated_at=NOW()
                 WHERE id=$15`,
                [
                  str(payload.organization),
                  str(payload.job_title),
                  str(payload.start_date),
                  str(payload.end_date),
                  isCurr,
                  str(payload.location, 'Rwanda'),
                  str(payload.summary),
                  JSON.stringify(strLines(payload.responsibilities)),
                  JSON.stringify(strLines(payload.achievements)),
                  str(payload.logo_url),
                  str(payload.image_url),
                  str(payload.accent_color, '#10b981'),
                  num(payload.sort_order, 1),
                  bool(payload.is_published, true),
                  id
                ]
              );
              await logAdminAudit(admin.username, 'UPDATE', 'experience', id, str(payload.organization));
            } else {
              const ins = await client.query<{ id: number }>(
                `INSERT INTO experiences (
                  organization, job_title, start_date, end_date, is_current, location,
                  summary, responsibilities, achievements, logo_url, image_url,
                  accent_color, sort_order, is_published
                ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,$12,$13,$14)
                RETURNING id`,
                [
                  str(payload.organization),
                  str(payload.job_title),
                  str(payload.start_date),
                  str(payload.end_date),
                  isCurr,
                  str(payload.location, 'Rwanda'),
                  str(payload.summary),
                  JSON.stringify(strLines(payload.responsibilities)),
                  JSON.stringify(strLines(payload.achievements)),
                  str(payload.logo_url),
                  str(payload.image_url),
                  str(payload.accent_color, '#10b981'),
                  num(payload.sort_order, 1),
                  bool(payload.is_published, true)
                ]
              );
              await logAdminAudit(admin.username, 'CREATE', 'experience', ins.rows[0].id, str(payload.organization));
            }
            await client.query('COMMIT');
          } catch (err) {
            await client.query('ROLLBACK');
            throw err;
          } finally {
            client.release();
          }
        }
        break;
      }

      case 'education': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM education_items WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'education', id, 'Deleted education item');
        } else if (action === 'toggle_publish' && id > 0) {
          await toggleTablePublish('education_items', id, payload.is_published, admin.username, 'education');
        } else if (id > 0) {
          await db.query(
            `UPDATE education_items SET
              institution=$1, degree_title=$2, period=$3, status=$4,
              description=$5, highlights=$6::jsonb, certificate_url=$7,
              accent_color=$8, sort_order=$9, is_published=$10
             WHERE id=$11`,
            [
              str(payload.institution),
              str(payload.degree_title),
              str(payload.period),
              str(payload.status, 'Completed'),
              str(payload.description),
              JSON.stringify(strArray(payload.highlights)),
              str(payload.certificate_url),
              str(payload.accent_color, '#0ea5e9'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'education', id, str(payload.institution));
        } else {
          const ins = await db.query<{ id: number }>(
            `INSERT INTO education_items (
              institution, degree_title, period, status, description, highlights,
              certificate_url, accent_color, sort_order, is_published
            ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10) RETURNING id`,
            [
              str(payload.institution),
              str(payload.degree_title),
              str(payload.period),
              str(payload.status, 'Completed'),
              str(payload.description),
              JSON.stringify(strArray(payload.highlights)),
              str(payload.certificate_url),
              str(payload.accent_color, '#0ea5e9'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, 'CREATE', 'education', ins.rows[0].id, str(payload.institution));
        }
        break;
      }

      case 'skill': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM skills WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'skill', id, 'Deleted skill');
        } else if (action === 'toggle_publish' && id > 0) {
          await toggleTablePublish('skills', id, payload.is_published, admin.username, 'skill');
        } else if (id > 0) {
          await db.query(
            `UPDATE skills SET category=$1, name=$2, proficiency=$3, icon=$4, sort_order=$5, is_published=$6 WHERE id=$7`,
            [
              str(payload.category),
              str(payload.name),
              Math.min(100, Math.max(10, num(payload.proficiency, 85))),
              str(payload.icon, 'fa-solid fa-code'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'skill', id, str(payload.name));
        } else {
          const ins = await db.query<{ id: number }>(
            `INSERT INTO skills (category, name, proficiency, icon, sort_order, is_published)
             VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
            [
              str(payload.category),
              str(payload.name),
              Math.min(100, Math.max(10, num(payload.proficiency, 85))),
              str(payload.icon, 'fa-solid fa-code'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, 'CREATE', 'skill', ins.rows[0].id, str(payload.name));
        }
        break;
      }

      case 'project': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM projects WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'project', id, 'Deleted project');
        } else if (action === 'toggle_publish' && id > 0) {
          await toggleTablePublish('projects', id, payload.is_published, admin.username, 'project');
        } else if (id > 0) {
          await db.query(
            `UPDATE projects SET
              title=$1, category=$2, description=$3, technologies=$4::jsonb,
              live_url=$5, github_url=$6, screenshot_url=$7, screenshots=$8::jsonb,
              video_url=$9, document_url=$10, is_featured=$11, is_published=$12, sort_order=$13
             WHERE id=$14`,
            [
              str(payload.title),
              str(payload.category, 'Web Application'),
              str(payload.description),
              JSON.stringify(strArray(payload.technologies)),
              str(payload.live_url),
              str(payload.github_url),
              str(payload.screenshot_url),
              JSON.stringify(strArray(payload.screenshots)),
              str(payload.video_url),
              str(payload.document_url),
              bool(payload.is_featured),
              bool(payload.is_published, true),
              num(payload.sort_order, 1),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'project', id, str(payload.title));
        } else {
          const ins = await db.query<{ id: number }>(
            `INSERT INTO projects (
              title, category, description, technologies, live_url, github_url,
              screenshot_url, screenshots, video_url, document_url, is_featured, is_published, sort_order
            ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13) RETURNING id`,
            [
              str(payload.title),
              str(payload.category, 'Web Application'),
              str(payload.description),
              JSON.stringify(strArray(payload.technologies)),
              str(payload.live_url),
              str(payload.github_url),
              str(payload.screenshot_url),
              JSON.stringify(strArray(payload.screenshots)),
              str(payload.video_url),
              str(payload.document_url),
              bool(payload.is_featured),
              bool(payload.is_published, true),
              num(payload.sort_order, 1)
            ]
          );
          await logAdminAudit(admin.username, 'CREATE', 'project', ins.rows[0].id, str(payload.title));
        }
        break;
      }

      case 'certificate': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM certificates WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'certificate', id, 'Deleted certificate');
        } else if (action === 'toggle_publish' && id > 0) {
          await toggleTablePublish('certificates', id, payload.is_published, admin.username, 'certificate');
        } else if (id > 0) {
          await db.query(
            `UPDATE certificates SET
              title=$1, issuer=$2, category=$3, issue_period=$4, description=$5,
              file_url=$6, accent_color=$7, sort_order=$8, is_published=$9
             WHERE id=$10`,
            [
              str(payload.title),
              str(payload.issuer),
              str(payload.category, 'Certification'),
              str(payload.issue_period),
              str(payload.description),
              str(payload.file_url),
              str(payload.accent_color, '#10b981'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'certificate', id, str(payload.title));
        } else {
          const ins = await db.query<{ id: number }>(
            `INSERT INTO certificates (
              title, issuer, category, issue_period, description, file_url,
              accent_color, sort_order, is_published
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
            [
              str(payload.title),
              str(payload.issuer),
              str(payload.category, 'Certification'),
              str(payload.issue_period),
              str(payload.description),
              str(payload.file_url),
              str(payload.accent_color, '#10b981'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, 'CREATE', 'certificate', ins.rows[0].id, str(payload.title));
        }
        break;
      }

      case 'publication': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM publications WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'publication', id, 'Deleted publication');
        } else if (action === 'toggle_publish' && id > 0) {
          await toggleTablePublish('publications', id, payload.is_published, admin.username, 'publication');
        } else if (id > 0) {
          await db.query(
            `UPDATE publications SET
              title=$1, category=$2, summary=$3, body=$4, external_url=$5,
              video_url=$6, published_date=$7, is_published=$8, sort_order=$9
             WHERE id=$10`,
            [
              str(payload.title),
              str(payload.category, 'Ministry & Leadership'),
              str(payload.summary),
              str(payload.body),
              str(payload.external_url),
              str(payload.video_url),
              str(payload.published_date),
              bool(payload.is_published, true),
              num(payload.sort_order, 1),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'publication', id, str(payload.title));
        } else {
          const ins = await db.query<{ id: number }>(
            `INSERT INTO publications (
              title, category, summary, body, external_url, video_url,
              published_date, is_published, sort_order
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
            [
              str(payload.title),
              str(payload.category, 'Ministry & Leadership'),
              str(payload.summary),
              str(payload.body),
              str(payload.external_url),
              str(payload.video_url),
              str(payload.published_date),
              bool(payload.is_published, true),
              num(payload.sort_order, 1)
            ]
          );
          await logAdminAudit(admin.username, 'CREATE', 'publication', ins.rows[0].id, str(payload.title));
        }
        break;
      }

      case 'contact': {
        const id = num(payload.id, 0);
        if (id <= 0) {
          sendJson(res, 400, { error: 'Contact ID is required.' });
          return;
        }
        if (action === 'delete') {
          await db.query('DELETE FROM contacts WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'contact', id, 'Deleted contact message');
        } else if (action === 'retry_email') {
          const msgRes = await db.query<{
            name: string;
            email: string;
            organization: string;
            subject: string;
            message: string;
            created_at: string;
          }>('SELECT name, email, organization, subject, message, created_at FROM contacts WHERE id = $1', [id]);
          const row = msgRes.rows[0];
          if (!row) {
            sendJson(res, 404, { error: 'Contact message not found.' });
            return;
          }
          const csRes = await db.query<{ value: ContactSettings }>(
            "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
          );
          const dest = csRes.rows[0]?.value?.destinationEmail || DEFAULT_CONTACT_SETTINGS.destinationEmail;
          const result = await sendInquiryNotificationEmail({
            destinationEmail: dest,
            visitorName: row.name,
            visitorEmail: row.email,
            organization: row.organization || '',
            subject: row.subject || 'General Inquiry',
            message: row.message,
            submittedAt: new Date(row.created_at).toUTCString()
          });
          await db.query(
            `UPDATE contacts SET email_delivery_status=$1, email_provider_message_id=$2, email_delivery_error=$3 WHERE id=$4`,
            [result.status, result.messageId, result.error, id]
          );
          await logAdminAudit(admin.username, 'RETRY_EMAIL', 'contact', id, `Status=${result.status}`);
        } else {
          const nextStatus = payload.status === 'unread' ? 'unread' : 'read';
          const archived = bool(payload.archived, false);
          await db.query(
            'UPDATE contacts SET status = $1, archived = $2 WHERE id = $3',
            [nextStatus, archived, id]
          );
          await logAdminAudit(
            admin.username,
            'UPDATE',
            'contact',
            id,
            `Status=${nextStatus}, Archived=${archived}`
          );
        }
        break;
      }

      case 'contact_settings': {
        const curRes = await db.query<{ value: ContactSettings }>(
          "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
        );
        const cur = { ...DEFAULT_CONTACT_SETTINGS, ...(curRes.rows[0]?.value ?? {}) };
        const nextDest = str(payload.destinationEmail, cur.destinationEmail);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextDest)) {
          sendJson(res, 400, { error: 'Destination email must be a valid email address.' });
          return;
        }
        const updated: ContactSettings = {
          destinationEmail: nextDest,
          availabilityText: str(payload.availabilityText, cur.availabilityText),
          heroTitle: str(payload.heroTitle, cur.heroTitle),
          heroSubtitle: str(payload.heroSubtitle, cur.heroSubtitle),
          introText: str(payload.introText, cur.introText),
          organizationName: str(payload.organizationName, cur.organizationName),
          roleTitle: str(payload.roleTitle, cur.roleTitle),
          locationText: str(payload.locationText, cur.locationText),
          showContactForm: bool(payload.showContactForm, cur.showContactForm),
          emailNotificationsEnabled: bool(payload.emailNotificationsEnabled, cur.emailNotificationsEnabled),
          sendConfirmationEmail: bool(payload.sendConfirmationEmail, cur.sendConfirmationEmail)
        };
        await db.query(
          `INSERT INTO site_settings (key, value, updated_at)
           VALUES ('contact_settings', $1::jsonb, NOW())
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
          [JSON.stringify(updated)]
        );
        await logAdminAudit(admin.username, 'UPDATE', 'contact_settings', 'protected', `Updated contact settings (${nextDest})`);
        break;
      }

      case 'cv_config': {
        const curRes = await db.query<{ value: CvConfig }>(
          "SELECT value FROM site_settings WHERE key = 'cv_published' LIMIT 1"
        );
        const base = { ...DEFAULT_CV_CONFIG, ...(curRes.rows[0]?.value ?? {}) };

        if (action === 'discard_draft') {
          await db.query("DELETE FROM site_settings WHERE key = 'cv_draft'");
          await logAdminAudit(admin.username, 'DISCARD_DRAFT', 'cv', 'draft', 'Discarded CV draft');
        } else if (action === 'restore_version') {
          const versionId = num(payload.versionId, 0);
          const vRes = await db.query<{ snapshot: CvConfig; version_label: string }>(
            'SELECT snapshot, version_label FROM cv_versions WHERE id = $1 LIMIT 1',
            [versionId]
          );
          const snap = vRes.rows[0]?.snapshot;
          if (!snap) {
            sendJson(res, 404, { error: 'CV version not found.' });
            return;
          }
          const restored = normalizeCvConfig(snap as unknown as Record<string, unknown>, base);
          await db.query(
            `INSERT INTO site_settings (key, value, updated_at)
             VALUES ('cv_published', $1::jsonb, NOW())
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
            [JSON.stringify(restored)]
          );
          await db.query("DELETE FROM site_settings WHERE key = 'cv_draft'");
          await logAdminAudit(admin.username, 'RESTORE', 'cv', versionId, `Restored CV ${vRes.rows[0].version_label}`);
        } else if (action === 'save_draft') {
          const draft = normalizeCvConfig(payload, base);
          await db.query(
            `INSERT INTO site_settings (key, value, updated_at)
             VALUES ('cv_draft', $1::jsonb, NOW())
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
            [JSON.stringify(draft)]
          );
          await logAdminAudit(admin.username, 'SAVE_DRAFT', 'cv', 'draft', 'Saved CV draft');
        } else {
          // Publish version cleanly
          const published = normalizeCvConfig(payload, base);
          const label = str(payload.versionLabel, `v${new Date().toISOString().slice(0, 16).replace('T', ' ')}`);
          const client = await db.connect();
          try {
            await client.query('BEGIN');
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('cv_published', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(published)]
            );
            await client.query("DELETE FROM site_settings WHERE key = 'cv_draft'");
            await client.query(
              `INSERT INTO cv_versions (version_label, status, snapshot, created_by, published_at)
               VALUES ($1, 'published', $2::jsonb, $3, NOW())`,
              [label, JSON.stringify(published), admin.username]
            );
            await client.query('COMMIT');
          } catch (err) {
            await client.query('ROLLBACK');
            throw err;
          } finally {
            client.release();
          }
          await logAdminAudit(admin.username, published.isPublished ? 'PUBLISH' : 'UNPUBLISH', 'cv', 'published', `Saved & ${published.isPublished ? 'published' : 'unpublished'} CV (${label})`);
        }
        break;
      }

      case 'cv_language': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM cv_languages WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'cv_language', id, 'Deleted CV language');
        } else if (action === 'toggle_publish' && id > 0) {
          await db.query('UPDATE cv_languages SET is_published = NOT is_published WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'TOGGLE', 'cv_language', id, 'Toggled CV language visibility');
        } else if (id > 0) {
          await db.query(
            `UPDATE cv_languages SET language=$1, speaking=$2, listening=$3, reading=$4, writing=$5, sort_order=$6, is_published=$7 WHERE id=$8`,
            [
              str(payload.language),
              str(payload.speaking, 'Excellent'),
              str(payload.listening, 'Excellent'),
              str(payload.reading, 'Excellent'),
              str(payload.writing, 'Excellent'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'cv_language', id, str(payload.language));
        } else {
          const ins = await db.query<{ id: number }>(
            `INSERT INTO cv_languages (language, speaking, listening, reading, writing, sort_order, is_published)
             VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
            [
              str(payload.language),
              str(payload.speaking, 'Excellent'),
              str(payload.listening, 'Excellent'),
              str(payload.reading, 'Excellent'),
              str(payload.writing, 'Excellent'),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, 'CREATE', 'cv_language', ins.rows[0].id, str(payload.language));
        }
        break;
      }

      case 'cv_reference': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM cv_references WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'cv_reference', id, 'Deleted CV reference');
        } else if (action === 'toggle_public' && id > 0) {
          await db.query('UPDATE cv_references SET is_visible_public = NOT is_visible_public WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'TOGGLE_PUBLIC', 'cv_reference', id, 'Toggled reference public visibility');
        } else if (action === 'toggle_pdf' && id > 0) {
          await db.query('UPDATE cv_references SET include_in_pdf = NOT include_in_pdf WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'TOGGLE_PDF', 'cv_reference', id, 'Toggled reference PDF inclusion');
        } else if (id > 0) {
          await db.query(
            `UPDATE cv_references SET name=$1, position=$2, organization=$3, phone=$4, email=$5, sort_order=$6, is_visible_public=$7, include_in_pdf=$8 WHERE id=$9`,
            [
              str(payload.name),
              str(payload.position),
              str(payload.organization),
              str(payload.phone),
              str(payload.email),
              num(payload.sort_order, 1),
              bool(payload.is_visible_public, false),
              bool(payload.include_in_pdf, false),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'cv_reference', id, str(payload.name));
        } else {
          const ins = await db.query<{ id: number }>(
            `INSERT INTO cv_references (name, position, organization, phone, email, sort_order, is_visible_public, include_in_pdf)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
            [
              str(payload.name),
              str(payload.position),
              str(payload.organization),
              str(payload.phone),
              str(payload.email),
              num(payload.sort_order, 1),
              bool(payload.is_visible_public, false),
              bool(payload.include_in_pdf, false)
            ]
          );
          await logAdminAudit(admin.username, 'CREATE', 'cv_reference', ins.rows[0].id, str(payload.name));
        }
        break;
      }

      case 'media': {
        const id = num(payload.id, 0);
        if (action === 'delete' && id > 0) {
          await db.query('DELETE FROM media_items WHERE id = $1', [id]);
          await logAdminAudit(admin.username, 'DELETE', 'media', id, 'Deleted media item');
        } else if (action === 'toggle_publish' && id > 0) {
          const nextPub = bool(payload.is_published, true);
          await db.query('UPDATE media_items SET is_published = $1 WHERE id = $2', [nextPub, id]);
          await logAdminAudit(admin.username, nextPub ? 'PUBLISH' : 'UNPUBLISH', 'media', id, 'Toggled media visibility');
        } else if (action === 'replace' && id > 0) {
          const mimeType = str(payload.mimeType);
          const base64Data = str(payload.base64Data);
          const ext = ALLOWED_MIME_EXTENSIONS[mimeType];
          if (!ext) {
            sendJson(res, 400, { error: 'Unsupported file type for replacement.' });
            return;
          }
          const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, '');
          const buffer = Buffer.from(cleanBase64, 'base64');
          if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
            sendJson(res, 400, { error: 'Replacement file must be under 8 MB.' });
            return;
          }
          let fileUrl = `data:${mimeType};base64,${cleanBase64}`;
          if (!process.env.VERCEL) {
            try {
              const uploadsDir = path.join(process.cwd(), 'frontend', 'assets', 'uploads');
              fs.mkdirSync(uploadsDir, { recursive: true });
              const fileName = `${Date.now()}-replaced-${id}${ext}`;
              fs.writeFileSync(path.join(uploadsDir, fileName), buffer);
              fileUrl = `assets/uploads/${fileName}`;
            } catch {
              // fallback data URI
            }
          }
          await db.query(
            'UPDATE media_items SET file_url = $1, mime_type = $2, size_bytes = $3 WHERE id = $4',
            [fileUrl, mimeType, buffer.length, id]
          );
          await logAdminAudit(admin.username, 'REPLACE', 'media', id, `Replaced file (${mimeType})`);
        } else if ((action === 'rename' || action === 'upsert') && id > 0) {
          await db.query(
            `UPDATE media_items SET
              title = $1, category = $2, caption = $3, album = $4,
              sort_order = $5, is_featured = $6, is_published = $7
             WHERE id = $8`,
            [
              str(payload.title),
              str(payload.category, 'Image'),
              str(payload.caption),
              str(payload.album, 'General'),
              num(payload.sort_order, 0),
              bool(payload.is_featured, false),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, 'UPDATE', 'media', id, str(payload.title));
        }
        break;
      }

      case 'password': {
        const currentPassword = typeof payload.currentPassword === 'string' ? payload.currentPassword : '';
        const newPassword = typeof payload.newPassword === 'string' ? payload.newPassword : '';
        if (newPassword.length < 8) {
          sendJson(res, 400, { error: 'New password must be at least 8 characters.' });
          return;
        }
        const uRes = await db.query<{ password_hash: string }>(
          'SELECT password_hash FROM admin_users WHERE id = $1',
          [admin.id]
        );
        if (!uRes.rows[0] || !verifyPassword(currentPassword, uRes.rows[0].password_hash)) {
          sendJson(res, 400, { error: 'Current password is incorrect.' });
          return;
        }
        await db.query('UPDATE admin_users SET password_hash = $1 WHERE id = $2', [
          hashPassword(newPassword),
          admin.id
        ]);
        await logAdminAudit(admin.username, 'PASSWORD_CHANGE', 'auth', admin.id, 'Updated admin password');
        break;
      }

      case 'restore': {
        const backup = (payload.data && typeof payload.data === 'object'
          ? payload.data
          : payload) as Record<string, unknown>;
        const client = await db.connect();
        try {
          await client.query('BEGIN');

          if (backup.profile && typeof backup.profile === 'object') {
            const p = backup.profile as Record<string, unknown>;
            await client.query(
              `UPDATE site_profile SET
                full_name=$1, headline=$2, subtitle=$3, intro=$4, bio_paragraphs=$5::jsonb,
                current_title=$6, current_organization=$7, current_period=$8,
                email=$9, phone=$10, location=$11, github_url=$12, linkedin_url=$13,
                twitter_url=$14, youtube_ict_url=$15, youtube_ministry_url=$16,
                whatsapp_channel_url=$17, profile_image_url=$18, hero_image_url=$19,
                cv_file_url=$20, footer_about=$21, updated_at=NOW()
               WHERE id=1`,
              [
                str(p.full_name), str(p.headline), str(p.subtitle), str(p.intro),
                JSON.stringify(strArray(p.bio_paragraphs)),
                str(p.current_title), str(p.current_organization), str(p.current_period),
                str(p.email), str(p.phone), str(p.location), str(p.github_url), str(p.linkedin_url),
                str(p.twitter_url), str(p.youtube_ict_url), str(p.youtube_ministry_url),
                str(p.whatsapp_channel_url), str(p.profile_image_url), str(p.hero_image_url),
                str(p.cv_file_url), str(p.footer_about)
              ]
            );
          }

          if (backup.appearance && typeof backup.appearance === 'object') {
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(backup.appearance)]
            );
          }

          if (Array.isArray(backup.pages)) {
            for (const pg of backup.pages as Array<Record<string, unknown>>) {
              const slug = str(pg.slug);
              if (!slug) continue;
              await client.query(
                `UPDATE page_settings SET
                  title=$1, nav_label=$2, meta_description=$3, hero_title=$4,
                  hero_subtitle=$5, background_image=$6, overlay_opacity=$7,
                  is_visible=$8, sort_order=$9, updated_at=NOW()
                 WHERE slug=$10`,
                [
                  str(pg.title), str(pg.nav_label), str(pg.meta_description),
                  str(pg.hero_title), str(pg.hero_subtitle), str(pg.background_image),
                  num(pg.overlay_opacity, 0.65), bool(pg.is_visible, true),
                  num(pg.sort_order, 1), slug
                ]
              );
            }
          }

          await client.query('COMMIT');
          await logAdminAudit(admin.username, 'BACKUP_RESTORE', 'database', 'settings', 'Restored profile, appearance, and page settings from JSON backup');
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        } finally {
          client.release();
        }
        break;
      }

      default:
        sendJson(res, 400, { error: `Unsupported CMS entity: ${entity}` });
        return;
    }

    const [stats, collections, extraRes] = await Promise.all([
      getAdminOverviewStats(),
      getAllAdminCollections(),
      db.query<{ key: string; value: unknown }>(
        "SELECT key, value FROM site_settings WHERE key IN ('appearance_draft', 'appearance_previous')"
      )
    ]);
    const draftRow = extraRes.rows.find((r) => r.key === 'appearance_draft');
    const prevRow = extraRes.rows.find((r) => r.key === 'appearance_previous');
    sendJson(res, 200, {
      ok: true,
      stats,
      collections,
      appearanceDraft: draftRow?.value ?? null,
      hasPreviousAppearance: Boolean(prevRow?.value)
    });
  } catch (error) {
    console.error('Admin CMS API error:', error);
    sendJson(res, 500, { error: 'Database operation failed.' });
  }
}

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'video/mp4': '.mp4',
  'video/webm': '.webm'
};

export async function handleAdminUpload(req: IncomingMessage, res: ServerResponse): Promise<void> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const admin = await authenticateAdminRequest(req);
    if (!admin) {
      sendJson(res, 401, { error: 'Authentication required.' });
      return;
    }
    if (!verifyCsrfHeader(req, admin)) {
      sendJson(res, 403, { error: 'Invalid CSRF token.' });
      return;
    }

    const body = await readJsonBody(req, 12 * 1024 * 1024);
    const title = str(body.title, 'Uploaded Asset');
    const category = str(body.category, 'Image');
    const mimeType = str(body.mimeType);
    const base64Data = str(body.base64Data);

    const ext = ALLOWED_MIME_EXTENSIONS[mimeType];
    if (!ext) {
      sendJson(res, 400, {
        error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, PDF, MP4, WEBM.'
      });
      return;
    }

    const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      sendJson(res, 400, { error: 'File must be between 1 byte and 8 MB.' });
      return;
    }

    const safeBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'upload';
    const fileName = `${Date.now()}-${safeBase}${ext}`;
    let fileUrl = `data:${mimeType};base64,${cleanBase64}`;

    // Persist to frontend/assets/uploads when running on a writable filesystem
    if (!process.env.VERCEL) {
      try {
        const uploadsDir = path.join(process.cwd(), 'frontend', 'assets', 'uploads');
        fs.mkdirSync(uploadsDir, { recursive: true });
        fs.writeFileSync(path.join(uploadsDir, fileName), buffer);
        fileUrl = `assets/uploads/${fileName}`;
      } catch {
        // Fallback to data URI stored safely in PostgreSQL
      }
    }

    const caption = str(body.caption);
    const album = str(body.album, category === 'Gallery' ? 'General' : 'General');
    const sortOrder = num(body.sort_order, 0);
    const isFeatured = bool(body.is_featured, false);
    const isPublished = bool(body.is_published, true);

    const db = getPool();
    const ins = await db.query<{ id: number; file_url: string; created_at: string }>(
      `INSERT INTO media_items (title, category, mime_type, file_url, caption, album, sort_order, is_featured, is_published, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, file_url, created_at`,
      [title, category, mimeType, fileUrl, caption, album, sortOrder, isFeatured, isPublished, buffer.length]
    );

    await logAdminAudit(admin.username, 'UPLOAD', 'media', ins.rows[0].id, `${title} (${mimeType})`);
    sendJson(res, 201, { ok: true, media: ins.rows[0] });
  } catch (error) {
    console.error('Admin upload error:', error);
    sendJson(res, 500, { error: 'Failed to upload media asset.' });
  }
}
