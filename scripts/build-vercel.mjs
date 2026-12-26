#!/usr/bin/env node
// Copies static assets into public/ for Vercel's CDN. Dynamic pages
// (/login, /admin, /app, /setup, /) are served by api/index.mjs so auth
// redirects keep working; everything else is a plain static file.
import {copyFileSync, existsSync, mkdirSync, rmSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const base = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(base, 'public');
mkdirSync(join(publicDir, 'media'), {recursive: true});

const copies = [
  // App/admin/auth assets (source of truth: src/pages)
  ['src/pages/app.js', 'public/app.js'],
  ['src/pages/app.css', 'public/app.css'],
  ['src/pages/admin.js', 'public/admin.js'],
  ['src/pages/auth.js', 'public/auth.js'],
  ['src/pages/auth.css', 'public/auth.css'],
  ['src/pages/notify.js', 'public/notify.js'],
  ['src/pages/notify.css', 'public/notify.css'],
  // PWA shell
  ['public/icon-192.png', 'public/icon-192.png'],
  ['public/icon-512.png', 'public/icon-512.png'],
  ['public/manifest.webmanifest', 'public/manifest.webmanifest'],
  ['public/offline.html', 'public/offline.html'],
  ['public/sw.js', 'public/sw.js'],
  // Practice portal assets (the portal index itself is served by the
  // function after the auth check, from src/pages/portal.html)
  ['dist/hosted/portal.mjs', 'public/portal.mjs'],
  ['dist/hosted/portal.css', 'public/portal.css'],
  ['dist/hosted/index.html', 'src/pages/portal.html'],
];
for (let i = 1; i <= 6; i++) {
  copies.push([`dist/hosted/media/course-${i}.webp`, `public/media/course-${i}.webp`]);
}
copies.push(
  ['dist/hosted/media/l1.mp4', 'public/media/l1.mp4'],
  ['dist/hosted/media/l3.mp4', 'public/media/l3.mp4'],
  ['dist/hosted/media/l1-poster.webp', 'public/media/l1-poster.webp'],
  ['dist/hosted/media/l3-poster.webp', 'public/media/l3-poster.webp'],
);

let copied = 0;
for (const [from, to] of copies) {
  const src = join(base, from);
  const dst = join(base, to);
  if (src === dst) continue;
  if (!existsSync(src)) {
    // Light deploy package: dist/ is excluded but public/ ships prebuilt.
    if (existsSync(dst)) continue;
    console.error(`build-vercel: missing ${from}`);
    process.exit(1);
  }
  mkdirSync(dirname(dst), {recursive: true});
  copyFileSync(src, dst);
  copied++;
}
// A public/index.html would shadow the auth-aware portal route.
rmSync(join(publicDir, 'index.html'), {force: true});
console.log(`build-vercel: copied ${copied} static assets to public/`);
