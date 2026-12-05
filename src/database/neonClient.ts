import { Pool, type QueryResult } from 'pg';

export interface ContactSubmission {
  name: string;
  email: string;
  message: string;
}

export interface ContactRecord extends ContactSubmission {
  id: number;
  created_at: string;
}

let pool: Pool | null = null;
let schemaInitialized = false;

export function getPool(): Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }

  pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 4,
    idleTimeoutMillis: 60000,
    connectionTimeoutMillis: 30000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 5000
  });

  pool.on('error', (err: Error) => {
    console.error('[NeonPool] Idle client error handled:', err.message);
  });

  // Automatically retry up to 2 times when Neon PgBouncer drops a pooled TLS socket or stalls on connect
  const rawQuery = pool.query.bind(pool);
  pool.query = (async (...args: unknown[]) => {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await (rawQuery as (...qArgs: unknown[]) => Promise<unknown>)(...args);
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        const msg = (err as Error)?.message || '';
        const isTransient =
          code === 'ECONNRESET' ||
          code === 'ETIMEDOUT' ||
          code === 'EPIPE' ||
          code === '57P01' ||
          code === 'EAI_AGAIN' ||
          /timeout exceeded|ECONNRESET|ETIMEDOUT|Connection terminated|Client has encountered a connection error/i.test(msg);
        if (!isTransient || attempt >= maxAttempts) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 250 * attempt));
      }
    }
    throw new Error('Neon query retry exhausted');
  }) as typeof pool.query;

  return pool;
}

export async function ensureContactsSchema(): Promise<void> {
  if (schemaInitialized) return;

  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaInitialized = true;
}

export async function insertContact(entry: ContactSubmission): Promise<ContactRecord> {
  await ensureContactsSchema();
  const db = getPool();
  const result: QueryResult<ContactRecord> = await db.query(
    `INSERT INTO contacts (name, email, message)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, message, created_at`,
    [entry.name.trim(), entry.email.trim(), entry.message.trim()]
  );

  return result.rows[0];
}

export async function getRecentContacts(limit = 25): Promise<ContactRecord[]> {
  await ensureContactsSchema();
  const db = getPool();
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const result: QueryResult<ContactRecord> = await db.query(
    `SELECT id, name, email, message, created_at
     FROM contacts
     ORDER BY created_at DESC
     LIMIT $1`,
    [safeLimit]
  );

  return result.rows;
}

export async function checkDatabaseHealth(): Promise<{ ok: boolean; now: string }> {
  const db = getPool();
  const result: QueryResult<{ now: string }> = await db.query('SELECT NOW()::text AS now');
  return {
    ok: true,
    now: result.rows[0]?.now ?? new Date().toISOString()
  };
}
