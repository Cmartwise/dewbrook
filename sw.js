// Dewbrook offline cache
const V='dewbrook-4e366a6b';const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png',"./js/anime.js","./js/audio.js","./js/azur.js","./js/base.js","./js/evo3.js","./js/fx.js","./js/grimoire.js","./js/linden.js","./js/lush.js","./js/menu.js","./js/moon.js","./js/sprite.js","./js/story.js","./js/styles.js","./js/three.min.js","./js/town.js","./js/verm.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// network first (so updates arrive at once), the stored copy when offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok&&(r.type==='basic'||r.type==='cors')){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request)))});
