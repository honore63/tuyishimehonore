import type { IncomingMessage, ServerResponse } from 'http';
import { handlePublicCv } from '../src/backend/cvHandlers';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handlePublicCv(req, res);
}
