import type { IncomingMessage, ServerResponse } from 'http';
import { handleAiChat } from '../src/backend/aiHandler';

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  await handleAiChat(req, res);
}
