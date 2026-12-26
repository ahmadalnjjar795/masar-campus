// Masar Campus file-upload rules (phase 3): allowlist, filename sanitising
// and magic-byte sniffing. Pure helpers, no I/O, so tests can cover them.
// Uploaded files are never trusted: the extension allowlist is authoritative,
// content sniffing catches renamed executables/scripts for common types, and
// files are stored under random names outside the web root and served only
// through an authenticated, permission-checked endpoint.
import {basename} from 'node:path';

export const ALLOWED_EXTENSIONS = new Set([
  'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx',
  'txt', 'md', 'csv', 'png', 'jpg', 'jpeg', 'gif', 'webp',
  'mp3', 'mp4', 'webm', 'zip',
]);
// An inner extension from this set means a double-extension trick
// (e.g. "lecture.exe.pdf" or "notes.html.pdf") and is always rejected.
const DANGEROUS_INNER = new Set([
  'exe', 'dll', 'com', 'bat', 'cmd', 'sh', 'ps1', 'msi', 'jar', 'apk',
  'html', 'htm', 'svg', 'js', 'mjs', 'php', 'asp', 'aspx', 'jsp', 'py',
  'rb', 'pl', 'cgi', 'scr', 'vbs', 'wsf', 'hta', 'reg', 'lnk', 'swf',
]);
export const MIME_BY_EXT = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  txt: 'text/plain; charset=utf-8',
  md: 'text/markdown; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  gif: 'image/gif', webp: 'image/webp',
  mp3: 'audio/mpeg', mp4: 'video/mp4', webm: 'video/webm',
  zip: 'application/zip',
};
// Only these may be served inline (browser preview); everything else is an
// attachment download. SVG/HTML are not in the allowlist at all.
export const INLINE_EXTENSIONS = new Set(['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'mp3', 'mp4', 'webm']);

// Returns {name, ext} for a safe display filename, or null when the name is
// unusable / the type is not allowed. Path components are stripped, so a
// name like "../../etc/passwd.pdf" becomes "passwd.pdf" and can never
// influence the stored path (stored names are random ids anyway).
export function sanitizeFilename(raw) {
  if (typeof raw !== 'string') return null;
  let decoded = raw;
  try { decoded = decodeURIComponent(raw); } catch { /* keep raw */ }
  let name = basename(decoded.replace(/\\/g, '/'))
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .replace(/^\.+/, '');
  if (!name || name.length > 180) name = name.slice(0, 180);
  const parts = name.split('.');
  if (parts.length < 2) return null;
  const ext = parts.at(-1).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) return null;
  const inner = parts.slice(1, -1).map((p) => p.toLowerCase());
  if (inner.some((p) => DANGEROUS_INNER.has(p))) return null;
  if (!parts[0].trim()) return null;
  return {name, ext};
}

const startsWith = (buf, bytes, offset = 0) =>
  bytes.every((b, i) => buf[offset + i] === b);
const ascii = (buf, start, text) =>
  [...text].every((ch, i) => buf[start + i] === ch.charCodeAt(0));

// Basic magic-byte verification for common types. Returns true when the head
// of the file is consistent with the claimed extension. Text formats are
// checked for NUL bytes (binary content renamed to .txt is rejected).
// This is defence-in-depth, not antivirus scanning — see README-AR.
export function magicMatches(ext, head) {
  if (!head || head.length === 0) return false;
  switch (ext) {
    case 'pdf': return ascii(head, 0, '%PDF-');
    case 'png': return startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case 'jpg': case 'jpeg': return startsWith(head, [0xff, 0xd8, 0xff]);
    case 'gif': return ascii(head, 0, 'GIF87a') || ascii(head, 0, 'GIF89a');
    case 'webp': return ascii(head, 0, 'RIFF') && ascii(head, 8, 'WEBP');
    case 'mp4': return ascii(head, 4, 'ftyp');
    case 'webm': return startsWith(head, [0x1a, 0x45, 0xdf, 0xa3]);
    case 'mp3':
      return ascii(head, 0, 'ID3')
        || (head[0] === 0xff && [0xfb, 0xf3, 0xf2].includes(head[1]));
    case 'zip': case 'docx': case 'pptx': case 'xlsx':
      return startsWith(head, [0x50, 0x4b, 0x03, 0x04])
        || startsWith(head, [0x50, 0x4b, 0x05, 0x06])
        || startsWith(head, [0x50, 0x4b, 0x07, 0x08]);
    case 'doc': case 'ppt': case 'xls':
      return startsWith(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case 'txt': case 'md': case 'csv':
      return !head.includes(0);
    default: return false;
  }
}

const MB = 1024 * 1024;
function envMb(name, fallbackMb) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? Math.round(value * MB) : fallbackMb * MB;
}
// Upload limits. Env overrides are in megabytes (fractions allowed, which is
// also how tests set tiny limits through constructor options instead).
export function fileLimitsFromEnv() {
  return {
    lectureMaxBytes: envMb('MASAR_LECTURE_MAX_MB', 100),
    submissionMaxBytes: envMb('MASAR_SUBMISSION_MAX_MB', 25),
    courseQuotaBytes: envMb('MASAR_COURSE_QUOTA_MB', 2048),
  };
}
export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < MB) return `${(bytes / 1024).toFixed(1)} كيلوبايت`;
  if (bytes < 1024 * MB) return `${(bytes / MB).toFixed(1)} ميغابايت`;
  return `${(bytes / (1024 * MB)).toFixed(2)} غيغابايت`;
}
