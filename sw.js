// Immer zuerst die neuste Version aus dem Netz, offline die zuletzt geladene
const C='grundriss-1',D=['./','index.html','moebel.js','aussicht.jpg','sommer.jpg','fotos.js','kueche.jpg','modelle/plant.floor-tall.js','lib/three.min.js','lib/OrbitControls.js','lib/supabase.js','manifest.webmanifest','icons/192.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(D)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
