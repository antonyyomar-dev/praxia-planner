const C='praxia-v6';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','styles.css?v=6','app.js?v=6','icon.svg','manifest.webmanifest'])));});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
// primero la red (para ver siempre lo último); sin internet, la copia guardada
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(location.origin))return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));}return r;}).catch(()=>caches.match(e.request)));});
