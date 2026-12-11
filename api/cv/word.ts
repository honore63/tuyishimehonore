import type { IncomingMessage, ServerResponse } from 'http';
import { handlePublicCvWord } from '../../src/backend/cvHandlers';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handlePublicCvWord(req, res);
}
