import type { IncomingMessage, ServerResponse } from 'http';
import { handleAdminAuth } from '../../src/backend/adminHandlers';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleAdminAuth(req, res);
}
