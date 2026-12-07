// Luciérnaga: guarda la app y los mapas que ya viste para abrirlos sin señal.
const V='luciernaga-v2',MAPS='luciernaga-mapas-v1';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MAPS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(name,r,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(name).then(c=>c.put(r,cp))}return res};
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // Con señal trae lo nuevo; sin señal usa lo guardado.
    e.respondWith(fetch(r).then(res=>put(V,r,res)).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
  }else if(u.hostname==='s3.amazonaws.com'&&u.pathname.includes('/terrarium/')||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    // El relieve no cambia: si ya lo tengo, lo uso.
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(MAPS,r,res))));
  }else if(/\/api\/interpreter$/.test(u.pathname)||u.hostname==='photon.komoot.io'){
    // Calles y senderos: intento lo nuevo y, sin señal, uso lo último que bajé.
    e.respondWith(fetch(r).then(res=>put(MAPS,r,res)).catch(()=>caches.match(r).then(m=>m||Response.error())));
  }
});
