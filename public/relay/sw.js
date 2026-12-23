const version='relay-5';
const files=['app.html','classic.html','madhu.js','madhu.css','orb.js','style.css','app.js','brain.js','plus.js','icon.png','small.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);await c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all(['relay-1','relay-2','relay-3','relay-4'].map(k=>caches.delete(k)));await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&files.some(f=>e.request.url===new URL(f,self.registration.scope).href))
 e.respondWith(caches.open(version).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
});
