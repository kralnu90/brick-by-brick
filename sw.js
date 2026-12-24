// Offline support. Everything is served from one saved copy per version, so files from two versions never mix.
// Bump VERSION with js/version.js and version.json.
const VERSION='0.1.1', CACHE='brickbybrick-'+VERSION;
const FILES=['./','index.html','style.css','manifest.webmanifest','fonts/brick-pixel.woff2','js/main.js','js/version.js','js/game.js','js/room.js','js/art.js','js/font.js','js/audio.js','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/kralnu-logo.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('message',e=>{ if(e.data==='go') self.skipWaiting(); });
// Only ever clear this game's own old copies: other Kralnu games share the same site.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('brickbybrick-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/version.json')) return;
  e.respondWith(caches.open(CACHE).then(async c=>(e.request.mode==='navigate'?await c.match('index.html'):await c.match(e.request,{ignoreSearch:true}))||fetch(e.request))); });
