import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { ensureFullCmsSchema } from '../database/cmsSchema';
import { getContactSettingsServer } from '../database/cmsRepository';
import { getPool } from '../database/neonClient';
import {
  sendInquiryNotificationEmail,
  sendVisitorConfirmationEmail,
  type EmailSendResult
} from './emailService';
import { bool, readJsonBody, sendJson, setCorsHeaders, str } from './httpUtils';

const CONTACT_RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 6;
const ipRequests = new Map<string, number[]>();

const CHALLENGE_SECRET =
  process.env.CONTACT_CHALLENGE_SECRET ||
  process.env.ADMIN_SESSION_SECRET ||
  process.env.DATABASE_URL ||
  'honore-contact-shield';

function getClientIp(req: IncomingMessage): string {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (ipRequests.get(ip) || []).filter((ts) => now - ts < CONTACT_RATE_WINDOW_MS);
  if (list.length >= MAX_REQUESTS_PER_WINDOW) {
    ipRequests.set(ip, list);
    return true;
  }
  list.push(now);
  ipRequests.set(ip, list);
  return false;
}

function signChallengeToken(answer: number, issuedAt: number): string {
  const payload = `${answer}:${issuedAt}`;
  const sig = crypto
    .createHmac('sha256', CHALLENGE_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}:${sig}`;
}

function verifyChallengeToken(token: string, providedAnswer: string): boolean {
  const parts = token.split(':');
  if (parts.length !== 3) return false;
  const [ansStr, tsStr, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', CHALLENGE_SECRET)
    .update(`${ansStr}:${tsStr}`)
    .digest('base64url');
  if (sig.length !== expectedSig.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return false;
  const age = Date.now() - Number(tsStr);
  if (!Number.isFinite(age) || age < 800 || age > 3600_000) return false;
  return Number(providedAnswer.trim()) === Number(ansStr);
}

export async function handlePublicContact(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  // Anti-bot human verification challenge endpoint (no DB exposure)
  if (req.method === 'GET') {
    const a = crypto.randomInt(2, 10);
    const b = crypto.randomInt(1, 10);
    const token = signChallengeToken(a + b, Date.now());
    sendJson(res, 200, {
      question: `${a} + ${b} = ?`,
      token
    });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const body = await readJsonBody(req);

    // 1. Honeypot trap
    const honeypot = str(body.website).slice(0, 200);
    if (honeypot) {
      sendJson(res, 200, { success: true });
      return;
    }

    // 2. IP rate limit
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      sendJson(res, 429, {
        error: 'Too many submissions from your connection. Please wait a few minutes and try again.'
      });
      return;
    }

    // 3. Anti-bot human challenge validation when token provided by web UI
    const challengeToken = str(body.challengeToken).slice(0, 200);
    const challengeAnswer = str(body.challengeAnswer).slice(0, 20);
    if (challengeToken) {
      if (!verifyChallengeToken(challengeToken, challengeAnswer)) {
        sendJson(res, 400, {
          error: 'Human verification answer is incorrect or expired. Please refresh the check.'
        });
        return;
      }
    }

    // 4. Validate fields strictly
    const name = str(body.name).slice(0, 120);
    const email = str(body.email).slice(0, 180);
    const organization = str(body.organization).slice(0, 160);
    const subject = str(body.subject, 'General Inquiry').slice(0, 160);
    const message = str(body.message).slice(0, 4000);
    const consent = body.consent === undefined ? true : bool(body.consent);

    if (name.length < 2) {
      sendJson(res, 400, { error: 'Please provide your full name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n]/.test(email)) {
      sendJson(res, 400, { error: 'Please provide a valid email address.' });
      return;
    }
    if (message.length < 10) {
      sendJson(res, 400, { error: 'Please write a message of at least 10 characters.' });
      return;
    }
    if (!consent) {
      sendJson(res, 400, {
        error: 'Please agree to the privacy consent checkbox before sending.'
      });
      return;
    }

    await ensureFullCmsSchema();
    const settings = await getContactSettingsServer();
    if (settings.showContactForm === false) {
      sendJson(res, 403, { error: 'Contact form submissions are currently paused by the administrator.' });
      return;
    }

    const db = getPool();

    // 5. Duplicate submission prevention (identical email + message within 2 minutes)
    const dupRes = await db.query<{ id: number }>(
      `SELECT id FROM contacts
       WHERE LOWER(email) = LOWER($1)
         AND message = $2
         AND created_at >= NOW() - INTERVAL '2 minutes'
       LIMIT 1`,
      [email, message]
    );
    if ((dupRes.rows.length ?? 0) > 0) {
      sendJson(res, 409, {
        error: 'Duplicate submission detected. Your message was already received.'
      });
      return;
    }

    // 6. Store safely in database FIRST (retained regardless of provider result)
    const insertRes = await db.query<{
      id: number;
      created_at: string;
    }>(
      `INSERT INTO contacts (name, email, organization, subject, message, status, email_delivery_status)
       VALUES ($1, $2, $3, $4, $5, 'unread', 'pending')
       RETURNING id, created_at`,
      [name, email, organization, subject, message]
    );
    const recordId = insertRes.rows[0].id;
    const submittedAt = new Date(insertRes.rows[0].created_at).toUTCString();

    // 7. Attempt server-side email delivery to protected destinationEmail
    let delivery: EmailSendResult = {
      delivered: false,
      status: 'disabled',
      provider: 'none',
      messageId: '',
      error: 'Email notifications disabled in CMS settings.'
    };
    let confirmationSent = false;

    if (settings.emailNotificationsEnabled !== false) {
      delivery = await sendInquiryNotificationEmail({
        destinationEmail: settings.destinationEmail || 'tuyishimehonore63@gmail.com',
        visitorName: name,
        visitorEmail: email,
        organization,
        subject,
        message,
        submittedAt
      });

      if (delivery.delivered && settings.sendConfirmationEmail !== false) {
        const confirmRes = await sendVisitorConfirmationEmail({
          visitorName: name,
          visitorEmail: email,
          subject,
          replyToEmail: settings.destinationEmail || 'tuyishimehonore63@gmail.com'
        });
        confirmationSent = confirmRes.delivered;
      }
    }

    await db.query(
      `UPDATE contacts
       SET email_delivery_status = $1,
           email_provider_message_id = $2,
           email_delivery_error = $3
       WHERE id = $4`,
      [delivery.status, delivery.messageId, delivery.error, recordId]
    );

    sendJson(res, 201, {
      success: true,
      stored: true,
      contact: {
        id: recordId,
        name,
        organization,
        subject,
        created_at: insertRes.rows[0].created_at
      },
      emailDelivered: delivery.delivered,
      deliveryStatus: delivery.status,
      confirmationSent
    });
  } catch (err) {
    console.error('Contact handler error:', err);
    sendJson(res, 500, { error: 'Failed to process your inquiry. Please try again shortly.' });
  }
}
