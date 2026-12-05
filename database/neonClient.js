"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/database/neonClient.ts
var neonClient_exports = {};
__export(neonClient_exports, {
  checkDatabaseHealth: () => checkDatabaseHealth,
  ensureContactsSchema: () => ensureContactsSchema,
  getPool: () => getPool,
  getRecentContacts: () => getRecentContacts,
  insertContact: () => insertContact
});
module.exports = __toCommonJS(neonClient_exports);
var import_pg = require("pg");
var pool = null;
var schemaInitialized = false;
function getPool() {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }
  pool = new import_pg.Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 4,
    idleTimeoutMillis: 6e4,
    connectionTimeoutMillis: 3e4,
    keepAlive: true,
    keepAliveInitialDelayMillis: 5e3
  });
  pool.on("error", (err) => {
    console.error("[NeonPool] Idle client error handled:", err.message);
  });
  const rawQuery = pool.query.bind(pool);
  pool.query = (async (...args) => {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await rawQuery(...args);
      } catch (err) {
        const code = err?.code || "";
        const msg = err?.message || "";
        const isTransient = code === "ECONNRESET" || code === "ETIMEDOUT" || code === "EPIPE" || code === "57P01" || code === "EAI_AGAIN" || /timeout exceeded|ECONNRESET|ETIMEDOUT|Connection terminated|Client has encountered a connection error/i.test(msg);
        if (!isTransient || attempt >= maxAttempts) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 250 * attempt));
      }
    }
    throw new Error("Neon query retry exhausted");
  });
  return pool;
}
async function ensureContactsSchema() {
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
async function insertContact(entry) {
  await ensureContactsSchema();
  const db = getPool();
  const result = await db.query(
    `INSERT INTO contacts (name, email, message)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, message, created_at`,
    [entry.name.trim(), entry.email.trim(), entry.message.trim()]
  );
  return result.rows[0];
}
async function getRecentContacts(limit = 25) {
  await ensureContactsSchema();
  const db = getPool();
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const result = await db.query(
    `SELECT id, name, email, message, created_at
     FROM contacts
     ORDER BY created_at DESC
     LIMIT $1`,
    [safeLimit]
  );
  return result.rows;
}
async function checkDatabaseHealth() {
  const db = getPool();
  const result = await db.query("SELECT NOW()::text AS now");
  return {
    ok: true,
    now: result.rows[0]?.now ?? (/* @__PURE__ */ new Date()).toISOString()
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  checkDatabaseHealth,
  ensureContactsSchema,
  getPool,
  getRecentContacts,
  insertContact
});
