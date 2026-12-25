const V='glass-13',F=['./','index.html','gate.js','reg.js','vault.json','fell.woff2','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('glass-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request.mode==='navigate'?e.request.url:e.request,{cache:'no-store',credentials:'same-origin'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request.url.split('?')[0],c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
