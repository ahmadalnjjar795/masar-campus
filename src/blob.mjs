// Masar Campus v19: Vercel Blob (private store) file storage.
//
// Uploads go browser -> Blob directly with a short-lived presigned PUT URL
// minted only after the LMS permission/quota checks pass, so large lecture
// files never pass through a Vercel Function (4.5MB body limit). Downloads
// are short-lived presigned GET URLs minted only after the same permission
// checks that guarded local downloads. The store must be PRIVATE: file
// bytes are never reachable without a signed URL we issued.
//
// Auth: on Vercel, a connected Blob store authenticates via OIDC
// (BLOB_STORE_ID + VERCEL_OIDC_TOKEN, injected by Vercel). Outside Vercel
// (local scripts) BLOB_READ_WRITE_TOKEN works instead. The SDK reads both
// from the environment; no secret is ever sent to the browser.
import {MIME_BY_EXT} from './files.mjs';

export function blobConfigured(env = process.env) {
  return Boolean(env.BLOB_READ_WRITE_TOKEN || env.BLOB_STORE_ID);
}

export class BlobAdapter {
  // sdk injectable for tests (mocked @vercel/blob).
  constructor({sdk = null, clock = () => Date.now()} = {}) {
    this.sdk = sdk;
    this.clock = clock;
  }

  async #api() {
    if (!this.sdk) this.sdk = await import('@vercel/blob');
    return this.sdk;
  }

  // Mints a presigned PUT URL scoped to one pathname, one content type and
  // at most the declared size. Returns what the browser needs to upload.
  async authorizeUpload({pathname, ext, size, ttlMs = 15 * 60 * 1000}) {
    const api = await this.#api();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
    const validUntil = this.clock() + ttlMs;
    const token = await api.issueSignedToken({
      pathname,
      operations: ['put'],
      validUntil,
      maximumSizeInBytes: size,
      allowedContentTypes: [contentType],
    });
    const {presignedUrl} = await api.presignUrl(token, {
      pathname,
      operation: 'put',
      access: 'private',
      validUntil,
      maximumSizeInBytes: size,
      allowedContentTypes: [contentType],
      allowOverwrite: false,
      addRandomSuffix: false,
    });
    return {presignedUrl, contentType, expiresAt: new Date(validUntil).toISOString()};
  }

  // Verifies an uploaded blob: metadata via head(), plus the first bytes
  // for the magic-byte check the local flow did while streaming.
  async verifyUpload(pathname) {
    const api = await this.#api();
    const meta = await api.head(pathname);
    let head = Buffer.alloc(0);
    const result = await api.get(pathname, {
      access: 'private',
      useCache: false,
      headers: {Range: 'bytes=0-511'},
    });
    if (result && result.stream) {
      const reader = result.stream.getReader();
      try {
        while (head.length < 512) {
          const {done, value} = await reader.read();
          if (done) break;
          head = Buffer.concat([head, Buffer.from(value)]).subarray(0, 512);
        }
      } finally {
        try { await reader.cancel(); } catch { /* already closed */ }
      }
    }
    return {
      size: meta.size,
      contentType: meta.contentType,
      etag: meta.etag || null,
      head,
    };
  }

  async signedDownloadUrl(pathname, {ttlMs = 5 * 60 * 1000} = {}) {
    const api = await this.#api();
    const validUntil = this.clock() + ttlMs;
    const token = await api.issueSignedToken({
      pathname, operations: ['get'], validUntil,
    });
    const {presignedUrl} = await api.presignUrl(token, {
      pathname, operation: 'get', access: 'private', validUntil, useCache: false,
    });
    return presignedUrl;
  }

  async delete(pathnames) {
    const list = [...new Set((pathnames || []).filter(Boolean))];
    if (!list.length) return;
    const api = await this.#api();
    await api.del(list);
  }
}
