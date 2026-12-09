// Luciérnaga: guarda la app y los mapas que ya viste para abrirlos sin señal.
const V='luciernaga-v4',MAPS='luciernaga-mapas-v1';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MAPS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(name,r,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(name).then(c=>c.put(r,cp))}return res};
const cacheFirst=(r)=>caches.match(r).then(m=>m||fetch(r).then(res=>put(MAPS,r,res)));
const netFirst=(r,name)=>fetch(r).then(res=>put(name,r,res)).catch(()=>caches.match(r).then(m=>m||Response.error()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),h=u.hostname;
  if(u.origin===location.origin){
    // La app: con señal trae lo nuevo; sin señal usa lo guardado.
    e.respondWith(fetch(r).then(res=>put(V,r,res)).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
  }else if(h==='tiles.openfreemap.org'&&u.pathname==='/planet'){
    e.respondWith(netFirst(r,MAPS));               // índice del mapa: lo nuevo, o el último guardado
  }else if(h==='tiles.openfreemap.org'||h==='cdn.jsdelivr.net'||/\.tile\.opentopomap\.org$/.test(h)||(h==='s3.amazonaws.com'&&u.pathname.includes('/terrarium/'))||/fonts\.(googleapis|gstatic)\.com$/.test(h)){
    e.respondWith(cacheFirst(r));                  // pedazos de mapa, relieve, letras y librerías: no cambian
  }else if(/\/api\/interpreter$/.test(u.pathname)||h==='photon.komoot.io'){
    e.respondWith(netFirst(r,MAPS));
  }
});
