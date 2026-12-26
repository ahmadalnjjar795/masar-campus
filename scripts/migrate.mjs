#!/usr/bin/env node
// Creates/verifies the Neon Postgres schema for Masar Campus v19 and
// prints document counts. The Vercel function also creates the schema
// automatically on first request; this command is for checking your setup
// from your own computer. Requires DATABASE_URL in the environment —
// never paste it into a chat or commit it to Git.
//
// Usage:  DATABASE_URL='postgresql://...' npm run db:migrate
import {PgStateBackend, ensureSchema, neonClientFactory} from '../src/db.mjs';

if (!process.env.DATABASE_URL) {
  console.error('حدّد DATABASE_URL في البيئة أولاً (من إعدادات Neon/Vercel، ولا ترسله في أي محادثة).');
  process.exit(1);
}

const client = await neonClientFactory(process.env.DATABASE_URL);
try {
  await ensureSchema(client);
  const {rows} = await client.query(
    'SELECT key, version, updated_at FROM masar_state ORDER BY key');
  console.log('مخطط قاعدة البيانات جاهز. مستندات الحالة:');
  for (const row of rows) console.log(`- ${row.key}: version=${row.version} updated_at=${row.updated_at}`);
  if (!rows.length) console.log('(لا مستندات بعد — ستُنشأ عند أول طلب للموقع)');
  const sessions = await client.query('SELECT count(*)::int AS n FROM masar_sessions');
  console.log(`الجلسات المحفوظة: ${sessions.rows[0].n}`);
} finally {
  await client.release();
}

// Touch the backend once so a broken connection string fails here, loudly.
const backend = new PgStateBackend({connectionString: process.env.DATABASE_URL});
await backend.withRequest(async () => {});
console.log('الاتصال بـ Neon يعمل والمعاملة المقفلة سليمة.');
