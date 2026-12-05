import type { IncomingMessage, ServerResponse } from 'http';
import { handleAdminCms } from '../../src/backend/adminHandlers';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleAdminCms(req, res);
}
