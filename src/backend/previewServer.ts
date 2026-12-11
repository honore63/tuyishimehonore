import 'dotenv/config';
import fs from 'fs';
import http, { type IncomingMessage, type ServerResponse } from 'http';
import path from 'path';
import contactHandler from '../../api/contact';
import healthHandler from '../../api/health';
import { handleAiChat } from './aiHandler';
import {
  handleAdminAuth,
  handleAdminCms,
  handleAdminUpload,
  handlePublicPortfolio
} from './adminHandlers';
import { handlePublicCv, handlePublicCvPdf, handlePublicCvWord } from './cvHandlers';

const ROOT_DIR = process.cwd();
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

const CLEAN_PAGE_ROUTES = new Set([
  'about',
  'roles',
  'development',
  'education',
  'projects',
  'ministry',
  'contact',
  'cv',
  'admin',
  'index'
]);

function resolveStaticPath(urlPath: string): string | null {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0]);

  if (cleanPath === '/') {
    return path.join(FRONTEND_DIR, 'index.html');
  }

  const trimmed = cleanPath.replace(/^\/+/, '').replace(/\/+$/, '');
  if (trimmed === 'admin/login') {
    return path.join(FRONTEND_DIR, 'admin.html');
  }
  if (CLEAN_PAGE_ROUTES.has(trimmed)) {
    return path.join(FRONTEND_DIR, `${trimmed}.html`);
  }

  if (trimmed.startsWith('docs/')) {
    const candidate = path.resolve(DOCS_DIR, trimmed.slice('docs/'.length));
    return candidate.startsWith(DOCS_DIR) ? candidate : null;
  }

  const candidate = path.resolve(FRONTEND_DIR, trimmed);
  return candidate.startsWith(FRONTEND_DIR) ? candidate : null;
}

function serveFile(res: ServerResponse, filePath: string): void {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req: IncomingMessage, res: ServerResponse) => {
  const url = req.url || '/';
  const pathname = url.split('?')[0];

  if (pathname === '/api/contact') {
    await contactHandler(req as never, res as never);
    return;
  }

  if (pathname === '/api/ai') {
    await handleAiChat(req, res);
    return;
  }

  if (pathname === '/api/health') {
    await healthHandler(req, res);
    return;
  }

  if (pathname === '/api/portfolio') {
    await handlePublicPortfolio(req, res);
    return;
  }

  if (pathname === '/api/cv') {
    await handlePublicCv(req, res);
    return;
  }

  if (pathname === '/api/cv/pdf') {
    await handlePublicCvPdf(req, res);
    return;
  }

  if (pathname === '/api/cv/word') {
    await handlePublicCvWord(req, res);
    return;
  }

  if (pathname === '/api/admin/auth') {
    await handleAdminAuth(req, res);
    return;
  }

  if (pathname === '/api/admin/cms') {
    await handleAdminCms(req, res);
    return;
  }

  if (pathname === '/api/admin/upload') {
    await handleAdminUpload(req, res);
    return;
  }

  const filePath = resolveStaticPath(pathname);
  if (!filePath) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  serveFile(res, filePath);
});

server.listen(PORT, () => {
  console.log(`Portfolio preview & CMS server running at http://localhost:${PORT}`);
});
