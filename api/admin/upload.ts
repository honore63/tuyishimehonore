import type { IncomingMessage, ServerResponse } from 'http';
import { handleAdminUpload } from '../../src/backend/adminHandlers';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleAdminUpload(req, res);
}
