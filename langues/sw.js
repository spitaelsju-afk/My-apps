const C='langues-v1',F=["./", "index.html", "core.js", "data.js", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('langues-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// Réseau d'abord (mises à jour), copie locale hors ligne
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
