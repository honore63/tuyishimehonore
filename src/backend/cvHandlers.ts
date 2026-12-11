import type { IncomingMessage, ServerResponse } from 'http';
import { authenticateAdminRequest } from '../database/auth';
import { getCvData } from '../database/cmsRepository';
import type { CvPdfTemplate } from '../database/cmsTypes';
import { sendJson, setCorsHeaders } from './httpUtils';

const VALID_TEMPLATES = new Set<CvPdfTemplate>(['executive', 'modern-emerald', 'academic-classic']);

export async function handlePublicCv(req: IncomingMessage, res: ServerResponse): Promise<void> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const reqUrl = new URL(req.url || '/api/cv', 'http://localhost');
    const wantsDraft = reqUrl.searchParams.get('preview') === 'draft';
    let useDraft = false;
    if (wantsDraft) {
      const admin = await authenticateAdminRequest(req);
      useDraft = Boolean(admin);
    }

    const payload = await getCvData({ useDraft, forPdf: false });
    if (!payload.cv.isPublished && !useDraft) {
      sendJson(res, 404, { published: false, error: 'CV is currently unpublished.' });
      return;
    }

    sendJson(res, 200, payload);
  } catch (err) {
    console.error('Public CV endpoint error:', err);
    sendJson(res, 500, { error: 'Failed to load CV data.' });
  }
}

async function loadCvDocumentRequest(
  req: IncomingMessage,
  res: ServerResponse,
  defaultPath: string
): Promise<{
  payload: Awaited<ReturnType<typeof getCvData>>;
  inline: boolean;
  baseFilename: string;
} | null> {
  setCorsHeaders(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return null;
  }
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return null;
  }

  const reqUrl = new URL(req.url || defaultPath, 'http://localhost');
  const wantsDraft = reqUrl.searchParams.get('preview') === 'draft';
  const inline = reqUrl.searchParams.get('inline') === '1';
  const fullMode = reqUrl.searchParams.get('mode') === 'full';
  const tplParam = reqUrl.searchParams.get('template') as CvPdfTemplate | null;

  let useDraft = false;
  if (wantsDraft) {
    const admin = await authenticateAdminRequest(req);
    useDraft = Boolean(admin);
  }

  const payload = await getCvData({ useDraft, forPdf: true, fullMode });
  if (!payload.cv.isPublished && !useDraft) {
    sendJson(res, 404, { error: 'CV is currently unpublished.' });
    return null;
  }

  if (tplParam && VALID_TEMPLATES.has(tplParam)) {
    payload.cv = { ...payload.cv, pdfTemplate: tplParam };
  }

  const rawName = payload.cv.pdfFilename || 'Honore_Tuyishime_Professional_CV.pdf';
  const safeName = rawName.replace(/[^A-Za-z0-9._-]/g, '_').replace(/\.(pdf|docx)$/i, '');
  return { payload, inline, baseFilename: safeName };
}

export async function handlePublicCvPdf(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const ctx = await loadCvDocumentRequest(req, res, '/api/cv/pdf');
    if (!ctx) return;

    const { generateCvPdfBuffer } = await import('./cvPdfGenerator');
    const pdfBuffer = await generateCvPdfBuffer(ctx.payload);
    const filename = `${ctx.baseFilename}.pdf`;

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${ctx.inline ? 'inline' : 'attachment'}; filename="${filename}"`
    );
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.end(pdfBuffer);
  } catch (err) {
    console.error('CV PDF generation error:', err);
    sendJson(res, 500, { error: 'Failed to generate PDF document.' });
  }
}

export async function handlePublicCvWord(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const ctx = await loadCvDocumentRequest(req, res, '/api/cv/word');
    if (!ctx) return;

    const { generateCvDocxBuffer } = await import('./cvWordGenerator');
    const docxBuffer = await generateCvDocxBuffer(ctx.payload);
    const filename = `${ctx.baseFilename}.docx`;

    res.statusCode = 200;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', String(docxBuffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.end(docxBuffer);
  } catch (err) {
    console.error('CV Word generation error:', err);
    sendJson(res, 500, { error: 'Failed to generate Word document.' });
  }
}
