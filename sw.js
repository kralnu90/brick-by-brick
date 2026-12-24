// Offline support. Everything is served from one saved copy per version, so files from two versions never mix.
// Bump VERSION with js/version.js and version.json.
const VERSION='0.1.2', CACHE='brickbybrick-'+VERSION;
const FILES=['./','index.html','style.css','manifest.webmanifest','fonts/brick-pixel.woff2','js/main.js','js/version.js','js/game.js','js/room.js','js/art.js','js/font.js','js/audio.js','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/kralnu-logo.png'];
// addAll is all or nothing: if one file fails, the copy already saved is left alone.
const fill=()=>caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))));
self.addEventListener('install',e=>e.waitUntil(fill()));
self.addEventListener('message',e=>{ if(e.data==='go') self.skipWaiting(); if(e.data==='refresh') e.waitUntil(fill().then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false))); });
// Only ever clear this game's own old copies: other Kralnu games share the same site.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('brickbybrick-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/version.json')) return;
  e.respondWith(caches.open(CACHE).then(async c=>(e.request.mode==='navigate'?await c.match('index.html'):await c.match(e.request,{ignoreSearch:true}))||fetch(e.request))); });
