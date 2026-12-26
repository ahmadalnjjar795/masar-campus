// Masar Campus v19: Neon Postgres persistence.
//
// Transitional design (see VERCEL-DEPLOY-AR.md): the three state documents
// that used to be users.json / lms.json / practice.json live as JSONB rows
// in masar_state. Every request runs inside ONE interactive transaction
// that takes SELECT ... FOR UPDATE row locks on those documents before the
// (synchronous, in-memory) LMS logic runs, and writes back only the
// documents that changed before COMMIT. Concurrent requests therefore
// serialise instead of overwriting each other — no write is ever lost to a
// race. The cost is throughput: requests queue behind each other, which is
// acceptable for a trial/small university and is the documented reason to
// normalise into relational tables in a later phase.
//
// Sessions and login-throttle entries live in their own tables so they
// survive across Vercel Function instances. Session tokens are stored only
// as SHA-256 hashes.
import {createHash} from 'node:crypto';
import {emptyUsersData} from './auth.mjs';
import {emptyLmsData} from './lms.mjs';

export const STATE_KEYS = ['users', 'lms', 'practice'];

export const SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS masar_state (
     key text PRIMARY KEY,
     data jsonb NOT NULL,
     version bigint NOT NULL DEFAULT 1,
     updated_at timestamptz NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS masar_sessions (
     token_hash text PRIMARY KEY,
     user_id text NOT NULL,
     expires_at bigint NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS masar_login_limits (
     key text PRIMARY KEY,
     failures integer NOT NULL DEFAULT 0,
     locked_until bigint NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS masar_migrations (
     id text PRIMARY KEY,
     applied_at timestamptz NOT NULL DEFAULT now()
   )`,
];

export const tokenHash = (token) => createHash('sha256').update(String(token)).digest('hex');

// A Map that records set/delete operations so the transaction can persist
// exactly the session changes a request made.
export class TrackingMap extends Map {
  constructor(entries = []) {
    super(entries);
    this.ops = [];
  }
  set(key, value) { (this.ops ??= []).push({type: 'set', key, value}); return super.set(key, value); }
  delete(key) {
    if (this.has(key)) (this.ops ??= []).push({type: 'delete', key});
    return super.delete(key);
  }
  clear() {
    for (const key of this.keys()) (this.ops ??= []).push({type: 'delete', key});
    return super.clear();
  }
}

const defaultDoc = (key) => key === 'users' ? emptyUsersData()
  : key === 'lms' ? emptyLmsData() : null;

export async function ensureSchema(client) {
  for (const sql of SCHEMA_SQL) await client.query(sql);
  await client.query(
    'INSERT INTO masar_migrations (id) VALUES ($1) ON CONFLICT (id) DO NOTHING',
    ['v19-jsonb-state']);
}

// Default client factory: one Neon WebSocket Pool per request, opened and
// closed inside the request (Neon pools must not outlive a serverless
// invocation). Node >= 22 has a global WebSocket, so no `ws` shim is needed.
export async function neonClientFactory(connectionString) {
  const {Pool} = await import('@neondatabase/serverless');
  const pool = new Pool({connectionString});
  const client = await pool.connect();
  return {
    query: (sql, params) => client.query(sql, params),
    release: async () => { client.release(); await pool.end(); },
  };
}

export class PgStateBackend {
  // clientFactory: async () => {query(sql, params) -> {rows}, release()}
  // Injectable so tests can run against an in-memory fake driver.
  constructor({connectionString, clientFactory, clock = () => Date.now()} = {}) {
    this.connectionString = connectionString;
    this.clientFactory = clientFactory
      || (() => neonClientFactory(connectionString));
    this.clock = clock;
    this.schemaReady = false;
  }

  async #client() {
    const client = await this.clientFactory();
    if (!this.schemaReady) {
      await ensureSchema(client);
      this.schemaReady = true;
    }
    return client;
  }

  // Runs fn(state) inside the locked transaction. state = {
  //   docs: {users, lms, practice},       // mutate in place / reassign
  //   sessions: TrackingMap token->{userId, ends},
  //   limiterEntries: Map key->{failures, lockedUntil},
  // }
  // Only changed documents / session ops / limiter diffs are written.
  async withRequest(fn) {
    const client = await this.#client();
    try {
      await client.query('BEGIN');
      for (const key of STATE_KEYS) {
        await client.query(
          'INSERT INTO masar_state (key, data) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING',
          [key, JSON.stringify(defaultDoc(key))]);
      }
      const {rows} = await client.query(
        'SELECT key, data, version FROM masar_state WHERE key = ANY($1) ORDER BY key FOR UPDATE',
        [STATE_KEYS]);
      const docs = {};
      for (const key of STATE_KEYS) {
        const row = rows.find((r) => r.key === key);
        docs[key] = row ? row.data : defaultDoc(key);
      }
      const now = this.clock();
      const sessionRows = (await client.query(
        'SELECT token_hash, user_id, expires_at FROM masar_sessions WHERE expires_at > $1',
        [now])).rows;
      // The handler works with raw tokens (cookie values); the DB only ever
      // sees hashes, so loaded sessions are keyed by hash and the handler
      // hashes the cookie token before lookup (see handler sessionKey()).
      const sessions = new TrackingMap(sessionRows.map((r) => [r.token_hash, {
        userId: r.user_id, ends: Number(r.expires_at),
      }]));
      sessions.ops = []; // loaded rows are not changes
      const limiterRows = (await client.query(
        'SELECT key, failures, locked_until FROM masar_login_limits')).rows;
      const limiterEntries = new Map(limiterRows.map((r) => [r.key, {
        failures: Number(r.failures), lockedUntil: Number(r.locked_until),
      }]));
      const limiterBefore = JSON.stringify([...limiterEntries.entries()].sort());
      const docsBefore = Object.fromEntries(
        STATE_KEYS.map((k) => [k, JSON.stringify(docs[k])]));

      const state = {docs, sessions, limiterEntries};
      const result = await fn(state);

      for (const key of STATE_KEYS) {
        const after = JSON.stringify(state.docs[key] ?? null);
        if (after !== docsBefore[key]) {
          await client.query(
            'UPDATE masar_state SET data = $2::jsonb, version = version + 1, updated_at = now() WHERE key = $1',
            [key, after]);
        }
      }
      for (const op of sessions.ops) {
        if (op.type === 'set') {
          await client.query(
            `INSERT INTO masar_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)
             ON CONFLICT (token_hash) DO UPDATE SET user_id = EXCLUDED.user_id, expires_at = EXCLUDED.expires_at`,
            [op.key, op.value.userId, op.value.ends]);
        } else {
          await client.query('DELETE FROM masar_sessions WHERE token_hash = $1', [op.key]);
        }
      }
      await client.query('DELETE FROM masar_sessions WHERE expires_at <= $1', [now]);
      const limiterAfter = JSON.stringify([...limiterEntries.entries()].sort());
      if (limiterAfter !== limiterBefore) {
        const beforeKeys = new Set(JSON.parse(limiterBefore).map(([k]) => k));
        for (const [key, entry] of limiterEntries) {
          await client.query(
            `INSERT INTO masar_login_limits (key, failures, locked_until) VALUES ($1, $2, $3)
             ON CONFLICT (key) DO UPDATE SET failures = EXCLUDED.failures, locked_until = EXCLUDED.locked_until`,
            [key, entry.failures, entry.lockedUntil]);
          beforeKeys.delete(key);
        }
        for (const key of beforeKeys) {
          await client.query('DELETE FROM masar_login_limits WHERE key = $1', [key]);
        }
      }
      await client.query('COMMIT');
      return result;
    } catch (err) {
      try { await client.query('ROLLBACK'); } catch { /* connection already gone */ }
      throw err;
    } finally {
      await client.release();
    }
  }
}
