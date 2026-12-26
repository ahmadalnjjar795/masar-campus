// Masar Campus v19: the single Vercel Function behind every dynamic route
// (vercel.json rewrites /api/*, /login, /admin, /app, /setup, / and
// /healthz here with the original path in ?__path=; static assets are
// served from public/ by the CDN and never reach this function).
//
// Per request: buffer the (small, JSON) body BEFORE taking the database
// lock, then run the shared handler inside one locked Neon transaction and
// only flush the captured response after COMMIT — a client is never told
// "saved" for a write that rolled back. File bytes never pass through
// here in production: uploads PUT directly to private Blob storage and
// downloads redirect to short-lived signed URLs.
import {Writable} from 'node:stream';
import {makeLocalContext, makeMasarHandler, MASAR_VERSION} from '../server.mjs';
import {UserStore, LoginLimiter} from '../src/auth.mjs';
import {LmsStore} from '../src/lms.mjs';
import {m5Seed} from '../src/lab-rules.mjs';
import {PgStateBackend} from '../src/db.mjs';
import {BlobAdapter, blobConfigured} from '../src/blob.mjs';
import {fileLimitsFromEnv} from '../src/files.mjs';

const MAX_BODY_BYTES = 3 * 1024 * 1024; // largest JSON route is qbank import (2MB)

class CaptureResponse extends Writable {
  constructor() {
    super();
    this.statusCode = 200;
    this.headers = new Map();
    this.chunks = [];
    this.headersSent = false;
  }
  setHeader(name, value) { this.headers.set(name.toLowerCase(), [name, value]); }
  getHeader(name) { return this.headers.get(name.toLowerCase())?.[1]; }
  writeHead(status, headers = {}) {
    this.statusCode = status;
    for (const [name, value] of Object.entries(headers)) this.setHeader(name, value);
    this.headersSent = true;
    return this;
  }
  _write(chunk, _encoding, callback) {
    this.headersSent = true;
    this.chunks.push(Buffer.from(chunk));
    callback();
  }
  destroy() { this.destroyed = true; return this; }
  flushTo(res) {
    for (const [name, value] of this.headers.values()) res.setHeader(name, value);
    res.writeHead(this.statusCode);
    res.end(Buffer.concat(this.chunks));
  }
}

async function bufferBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const err = new Error('body too large');
      err.status = 413;
      throw err;
    }
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function fakeRequest(req, url, body) {
  const headers = {...req.headers};
  return {
    method: req.method,
    url,
    headers,
    socket: {remoteAddress: String(headers['x-forwarded-for'] || '').split(',')[0].trim()},
    on() { return this; },
    async *[Symbol.asyncIterator]() {
      if (body.length) yield body;
    },
  };
}

let backend = null;
let localContext = null;

function envContextOptions(overrides = {}) {
  return {
    origin: process.env.MASAR_ORIGIN || undefined,
    cronSecret: process.env.CRON_SECRET || null,
    setupToken: process.env.MASAR_SETUP_TOKEN || null,
    timezone: process.env.MASAR_TIMEZONE || 'Asia/Hebron',
    fileLimits: fileLimitsFromEnv(),
    ...overrides,
  };
}

async function runHandler(req, res, url, body, injected = {}) {
  const capture = new CaptureResponse();
  const finished = new Promise((resolve) => capture.on('finish', resolve));
  const invoke = async (ctx) => {
    const handler = makeMasarHandler(ctx);
    await handler(fakeRequest(req, url, body), capture);
    if (!capture.writableEnded) {
      // File responses stream asynchronously after the handler returns;
      // ending the capture here would truncate them to an empty body.
      await Promise.race([finished, new Promise((r) => setTimeout(r, 15000))]);
    }
    if (!capture.writableEnded) capture.end();
    await finished;
    return ctx;
  };

  if (!injected.backend && !process.env.DATABASE_URL) {
    if (process.env.VERCEL && !injected.allowLocal) {
      res.writeHead(503, {'Content-Type': 'text/html; charset=utf-8'});
      res.end('<!doctype html><html lang="ar" dir="rtl"><meta charset="UTF-8">'
        + '<title>الإعداد غير مكتمل</title><body style="font-family:system-ui;padding:2rem">'
        + '<h1>الإعداد غير مكتمل</h1><p>متغير DATABASE_URL غير موجود. '
        + 'أضف قاعدة Neon Postgres من Vercel Marketplace ثم أعد النشر. '
        + 'راجع VERCEL-DEPLOY-AR.md.</p></body></html>');
      return;
    }
    // Local development fallback (filesystem), never used on Vercel.
    if (!localContext) {
      localContext = makeLocalContext({
        dataDir: process.env.MASAR_DATA_DIR || undefined,
        ...envContextOptions(injected.contextOptions),
      });
    }
    const ctx = await invoke(localContext);
    await deleteRemovedBlobs(ctx);
    capture.flushTo(res);
    return;
  }

  const activeBackend = injected.backend
    || (backend ||= new PgStateBackend({connectionString: process.env.DATABASE_URL}));
  const blob = injected.blob !== undefined
    ? injected.blob
    : (blobConfigured() ? new BlobAdapter() : null);
  let requestContext = null;
  await activeBackend.withRequest(async (state) => {
    const removedFiles = [];
    const store = new UserStore(null, {initialData: state.docs.users});
    const lms = new LmsStore(null, {
      users: store,
      initialData: state.docs.lms,
      fileLimits: fileLimitsFromEnv(),
      timezone: process.env.MASAR_TIMEZONE || 'Asia/Hebron',
      onFileRemoved: (file) => removedFiles.push(file),
    });
    if (!state.docs.practice) state.docs.practice = m5Seed(Date.now());
    const limiter = new LoginLimiter();
    limiter.entries = state.limiterEntries;
    requestContext = {
      store, lms,
      practice: state.docs.practice,
      sessions: state.sessions,
      limiter,
      dataDir: null,
      clock: () => Date.now(),
      blob,
      fileMode: blob ? 'blob' : 'unconfigured',
      removedFiles,
      ...envContextOptions(injected.contextOptions),
    };
    await invoke(requestContext);
    state.docs.users = store.data;
    state.docs.lms = lms.data;
    state.docs.practice = requestContext.practice;
  });
  // Blob deletions happen only after COMMIT (see src/lms.mjs).
  await deleteRemovedBlobs(requestContext);
  capture.flushTo(res);
}

async function deleteRemovedBlobs(ctx) {
  if (!ctx?.blob || !ctx.removedFiles?.length) return;
  const pathnames = ctx.removedFiles
    .filter((f) => f.storage === 'blob' || f.blobPathname)
    .map((f) => f.blobPathname);
  ctx.removedFiles = [];
  try {
    await ctx.blob.delete(pathnames);
  } catch (err) {
    // Orphaned private blobs are a storage-cost issue, not a data leak;
    // the metadata is already gone so they are unreachable.
    console.error('Blob cleanup failed:', err.code || err.name);
  }
}

// Exported for tests: inject a fake PgStateBackend / BlobAdapter.
export async function handleRequest(req, res, injected = {}) {
  try {
    const incoming = new URL(req.url, 'http://localhost');
    const originalPath = incoming.searchParams.get('__path') || incoming.pathname;
    incoming.searchParams.delete('__path');
    const query = incoming.searchParams.toString();
    const url = originalPath + (query ? `?${query}` : '');
    const body = ['GET', 'HEAD'].includes(req.method)
      ? Buffer.alloc(0) : await bufferBody(req);
    await runHandler(req, res, url, body, injected);
  } catch (err) {
    console.error('Masar Vercel function error:', err.code || err.name, err.message);
    if (!res.headersSent) {
      res.writeHead(err.status === 413 ? 413 : 500,
        {'Content-Type': 'application/json; charset=utf-8'});
      res.end(JSON.stringify({
        error: 'network',
        message: err.status === 413
          ? 'حجم الطلب كبير جداً.'
          : 'حدث خطأ في الخادم. حاول مجدداً.',
      }));
    }
  }
}

export default async function handler(req, res) {
  return handleRequest(req, res);
}

export const config = {maxDuration: 60};
export {MASAR_VERSION};
