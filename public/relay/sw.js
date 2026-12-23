const cacheName='relay-2';
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./app.html','./style.css','./app.js','./plus.js','./icon.png','./small.png','./manifest.webmanifest']))));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
 event.respondWith(fetch(event.request).catch(()=>caches.match(event.request)));
});
