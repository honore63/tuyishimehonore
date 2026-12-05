import type { IncomingMessage, ServerResponse } from 'http';
import { handlePublicCvPdf } from '../../src/backend/cvHandlers';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handlePublicCvPdf(req, res);
}
