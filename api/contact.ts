import type { IncomingMessage, ServerResponse } from 'http';
import { handlePublicContact } from '../src/backend/contactHandler';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handlePublicContact(req, res);
}
