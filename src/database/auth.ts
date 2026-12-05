import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { getPool } from './neonClient';

const BCRYPT_ROUNDS = 12;

export interface AuthenticatedAdmin {
  id: number;
  username: string;
  email: string;
  role: string;
  csrfToken: string;
}

const SESSION_COOKIE_NAME = 'honore_admin_session';
const SESSION_TTL_HOURS = 24;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash) return false;
  if (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$') || storedHash.startsWith('$2y$')) {
    return bcrypt.compareSync(password, storedHash);
  }
  // Legacy scrypt migration fallback (verify only)
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie || '';
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

export function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= 10) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000)
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const existing = loginAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
  } else {
    existing.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export async function createAdminSession(
  adminId: number,
  ipAddress: string
): Promise<{ rawToken: string; csrfToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000);

  const db = getPool();
  await db.query(
    `INSERT INTO admin_sessions (token_hash, admin_id, csrf_token, expires_at, ip_address)
     VALUES ($1, $2, $3, $4, $5)`,
    [tokenHash, adminId, csrfToken, expiresAt.toISOString(), ipAddress]
  );

  await db.query('DELETE FROM admin_sessions WHERE expires_at < NOW()');
  return { rawToken, csrfToken, expiresAt };
}

export function setSessionCookie(res: ServerResponse, rawToken: string, expiresAt: Date): void {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Expires=${expiresAt.toUTCString()}`
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: ServerResponse): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
  );
}

export async function authenticateAdminRequest(
  req: IncomingMessage
): Promise<AuthenticatedAdmin | null> {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const db = getPool();
  const res = await db.query<{
    id: number;
    username: string;
    email: string;
    role: string;
    csrf_token: string;
  }>(
    `SELECT u.id, u.username, u.email, u.role, s.csrf_token
     FROM admin_sessions s
     JOIN admin_users u ON u.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );

  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    csrfToken: row.csrf_token
  };
}

export async function destroyAdminSession(req: IncomingMessage): Promise<void> {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return;
  const db = getPool();
  await db.query('DELETE FROM admin_sessions WHERE token_hash = $1', [hashSessionToken(rawToken)]);
}

export function verifyCsrfHeader(req: IncomingMessage, admin: AuthenticatedAdmin): boolean {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const headerToken = req.headers['x-csrf-token'];
  if (typeof headerToken !== 'string' || !headerToken) return false;
  const a = Buffer.from(headerToken);
  const b = Buffer.from(admin.csrfToken);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function logAdminAudit(
  adminUsername: string,
  action: string,
  entityType: string,
  entityId: string | number,
  details: string
): Promise<void> {
  const db = getPool();
  await db.query(
    `INSERT INTO audit_logs (admin_username, action, entity_type, entity_id, details)
     VALUES ($1, $2, $3, $4, $5)`,
    [adminUsername, action, entityType, String(entityId), details]
  );
}
