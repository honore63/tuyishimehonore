import nodemailer from 'nodemailer';

export type EmailDeliveryStatus = 'delivered' | 'failed' | 'pending_configuration' | 'disabled';

export interface EmailSendResult {
  delivered: boolean;
  status: EmailDeliveryStatus;
  provider: string;
  messageId: string;
  error: string;
}

export interface InquiryEmailParams {
  destinationEmail: string;
  visitorName: string;
  visitorEmail: string;
  organization: string;
  subject: string;
  message: string;
  submittedAt: string;
}

function stripHeaderCrlf(value: string): string {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getActiveEmailProviderName(): string {
  if (process.env.RESEND_API_KEY) return 'resend';
  if (process.env.BREVO_API_KEY) return 'brevo';
  if (process.env.SENDGRID_API_KEY) return 'sendgrid';
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return 'smtp';
  return 'none';
}

export function isEmailProviderConfigured(): boolean {
  return getActiveEmailProviderName() !== 'none';
}

async function withRetries<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      // Do not retry deterministic client/auth errors (400, 401, 403, 422)
      if (/\b(400|401|403|422)\b/.test(errMsg)) {
        throw err;
      }
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 350 * attempt));
      }
    }
  }
  throw lastError;
}

async function dispatchEmail(payload: {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const provider = getActiveEmailProviderName();
  if (provider === 'none') {
    return {
      delivered: false,
      status: 'pending_configuration',
      provider: 'none',
      messageId: '',
      error: 'No server email provider (RESEND_API_KEY, BREVO_API_KEY, SENDGRID_API_KEY, or SMTP credentials) is configured.'
    };
  }

  const cleanTo = stripHeaderCrlf(payload.to);
  const cleanReplyTo = payload.replyTo ? stripHeaderCrlf(payload.replyTo) : undefined;
  const cleanSubject = stripHeaderCrlf(payload.subject);
  const fromAddress = stripHeaderCrlf(
    process.env.CONTACT_FROM_EMAIL || process.env.SMTP_USER || ''
  );

  if (!fromAddress && provider !== 'smtp') {
    return {
      delivered: false,
      status: 'pending_configuration',
      provider,
      messageId: '',
      error: 'CONTACT_FROM_EMAIL must be configured with a provider-verified sender address.'
    };
  }

  try {
    return await withRetries<EmailSendResult>(async () => {
      if (provider === 'resend') {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          signal: AbortSignal.timeout(12000),
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [cleanTo],
            reply_to: cleanReplyTo,
            subject: cleanSubject,
            html: payload.html,
            text: payload.text
          })
        });
        const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
        if (!res.ok) {
          throw new Error(`Resend HTTP ${res.status}: ${data.message || 'Delivery failed'}`);
        }
        return {
          delivered: true,
          status: 'delivered',
          provider: 'resend',
          messageId: data.id || '',
          error: ''
        };
      }

      if (provider === 'brevo') {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          signal: AbortSignal.timeout(12000),
          headers: {
            'api-key': String(process.env.BREVO_API_KEY),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            sender: { email: fromAddress, name: 'Honore Tuyishime Portfolio' },
            to: [{ email: cleanTo }],
            replyTo: cleanReplyTo ? { email: cleanReplyTo } : undefined,
            subject: cleanSubject,
            htmlContent: payload.html,
            textContent: payload.text
          })
        });
        const data = (await res.json().catch(() => ({}))) as { messageId?: string; message?: string };
        if (!res.ok) {
          throw new Error(`Brevo HTTP ${res.status}: ${data.message || 'Delivery failed'}`);
        }
        return {
          delivered: true,
          status: 'delivered',
          provider: 'brevo',
          messageId: data.messageId || '',
          error: ''
        };
      }

      if (provider === 'sendgrid') {
        const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          signal: AbortSignal.timeout(12000),
          headers: {
            Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: cleanTo }] }],
            from: { email: fromAddress, name: 'Honore Tuyishime Portfolio' },
            reply_to: cleanReplyTo ? { email: cleanReplyTo } : undefined,
            subject: cleanSubject,
            content: [
              { type: 'text/plain', value: payload.text },
              { type: 'text/html', value: payload.html }
            ]
          })
        });
        if (!res.ok) {
          const textErr = await res.text().catch(() => 'Delivery failed');
          throw new Error(`SendGrid HTTP ${res.status}: ${textErr.slice(0, 200)}`);
        }
        return {
          delivered: true,
          status: 'delivered',
          provider: 'sendgrid',
          messageId: res.headers.get('x-message-id') || '',
          error: ''
        };
      }

      // SMTP via nodemailer
      const port = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465 || process.env.SMTP_SECURE === 'true',
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      const info = await transporter.sendMail({
        from: fromAddress || String(process.env.SMTP_USER),
        to: cleanTo,
        replyTo: cleanReplyTo,
        subject: cleanSubject,
        text: payload.text,
        html: payload.html
      });
      return {
        delivered: true,
        status: 'delivered',
        provider: 'smtp',
        messageId: info.messageId || '',
        error: ''
      };
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown email delivery error';
    console.error('[EmailDelivery] Failed:', message);
    return {
      delivered: false,
      status: 'failed',
      provider,
      messageId: '',
      error: message.slice(0, 300)
    };
  }
}

export async function sendInquiryNotificationEmail(
  params: InquiryEmailParams
): Promise<EmailSendResult> {
  const safeSubject = stripHeaderCrlf(params.subject || 'General Inquiry');
  const mailSubject = `New Portfolio Inquiry – ${safeSubject}`;
  const html = `
    <div style="font-family:'Aptos','Calibri','Arial',sans-serif;background:#041510;color:#e2e8f0;padding:24px;border-radius:12px;">
      <h2 style="font-family:'Montserrat','Aptos','Arial',sans-serif;margin:0 0 16px;color:#6ee7b7;font-size:18px;">NEW PROFESSIONAL PORTFOLIO INQUIRY</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px;">
        <tr><td style="padding:6px 0;color:#94a3b8;width:140px;">Sender Name:</td><td style="padding:6px 0;color:#ffffff;font-weight:700;">${escapeHtml(params.visitorName)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Sender Email:</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(params.visitorEmail)}" style="color:#6ee7b7;">${escapeHtml(params.visitorEmail)}</a></td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Organization:</td><td style="padding:6px 0;color:#f1f5f9;">${escapeHtml(params.organization || 'Not specified')}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Purpose:</td><td style="padding:6px 0;color:#f1f5f9;">${escapeHtml(safeSubject)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Date Submitted:</td><td style="padding:6px 0;color:#f1f5f9;">${escapeHtml(params.submittedAt)}</td></tr>
      </table>
      <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(110,231,183,0.28);padding:16px;border-radius:10px;white-space:pre-wrap;line-height:1.6;color:#f8fafc;">${escapeHtml(params.message)}</div>
      <p style="margin:18px 0 0;font-size:12px;color:#94a3b8;">Tip: Reply directly to this email to respond to ${escapeHtml(params.visitorName)} (${escapeHtml(params.visitorEmail)}).</p>
    </div>
  `;

  const text = [
    'NEW PROFESSIONAL PORTFOLIO INQUIRY',
    `Sender Name: ${params.visitorName}`,
    `Sender Email: ${params.visitorEmail}`,
    `Organization: ${params.organization || 'Not specified'}`,
    `Purpose: ${safeSubject}`,
    `Date Submitted: ${params.submittedAt}`,
    '',
    'MESSAGE:',
    params.message
  ].join('\n');

  return dispatchEmail({
    to: params.destinationEmail,
    replyTo: params.visitorEmail,
    subject: mailSubject,
    html,
    text
  });
}

export async function sendVisitorConfirmationEmail(params: {
  visitorName: string;
  visitorEmail: string;
  subject: string;
  replyToEmail: string;
}): Promise<EmailSendResult> {
  const html = `
    <div style="font-family:'Aptos','Calibri','Arial',sans-serif;background:#041510;color:#e2e8f0;padding:24px;border-radius:12px;">
      <h2 style="font-family:'Montserrat','Aptos','Arial',sans-serif;margin:0 0 12px;color:#6ee7b7;font-size:18px;">Thank You for Contacting Honore Tuyishime</h2>
      <p style="line-height:1.65;color:#f1f5f9;">Dear ${escapeHtml(params.visitorName)},</p>
      <p style="line-height:1.65;color:#e2e8f0;">Thank you for reaching out regarding <strong>${escapeHtml(params.subject)}</strong>. Your message has been successfully received. I appreciate your interest and will get back to you as soon as possible.</p>
      <hr style="border:0;border-top:1px solid rgba(255,255,255,0.14);margin:18px 0;" />
      <p style="margin:0;font-size:12px;color:#94a3b8;">Honore Tuyishime &bull; ICT Teacher &amp; IT Manager | Excel International Academy, Rwanda</p>
    </div>
  `;
  const text = `Dear ${params.visitorName},\n\nThank you for reaching out. Your message has been successfully received. I appreciate your interest and will get back to you as soon as possible.\n\nBest regards,\nHonore Tuyishime`;

  return dispatchEmail({
    to: params.visitorEmail,
    replyTo: params.replyToEmail,
    subject: 'Thank You for Contacting Honore Tuyishime',
    html,
    text
  });
}
