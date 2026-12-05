import type { IncomingMessage, ServerResponse } from 'http';
import { handlePublicPortfolio } from '../src/backend/adminHandlers';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handlePublicPortfolio(req, res);
}
