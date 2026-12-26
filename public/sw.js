const CACHE='masar-v5-public-1';
const SAFE=['/offline.html','/icon-192.png','/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SAFE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('masar-v5-public-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(url.origin!==self.location.origin||event.request.method!=='GET')return;
 if(event.request.mode==='navigate'&&['/','/index.html','/offline.html'].includes(url.pathname)){
  event.respondWith(fetch(event.request).catch(async()=>await caches.match('/offline.html')||Response.error()));return;
 }
 if(SAFE.includes(url.pathname))event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(url.pathname)||fetch(event.request)));
 // No caching or background sync for the portal bundle, API, grades or section files.
});
