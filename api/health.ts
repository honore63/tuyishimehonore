import type { IncomingMessage, ServerResponse } from 'http';
import { checkDatabaseHealth } from '../src/database/neonClient';

export default async function handler(_req: IncomingMessage, res: ServerResponse): Promise<void> {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const health = await checkDatabaseHealth();
    res.statusCode = 200;
    res.end(JSON.stringify({ status: 'ok', database: 'neon-postgresql', timestamp: health.now }));
  } catch (error) {
    console.error('Database health check failed:', error);
    res.statusCode = 500;
    res.end(JSON.stringify({ status: 'error', database: 'neon-postgresql' }));
  }
}
