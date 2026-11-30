const V='99malam-v3';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-180.png','icon-512.png','fonts/bc500.ttf','fonts/bc600.ttf','fonts/bc700.ttf','fonts/pirata.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k.indexOf('99malam')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* Ada internet: ambil versi terbaharu (maks 3 saat). Tiada internet atau perlahan: guna salinan simpanan. */
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const cached=await c.match(r,{ignoreSearch:true});
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res});
    if(!cached){try{return await net}catch(err){return (await c.match('./'))||(await c.match('index.html'))||Response.error()}}
    try{return await Promise.race([net,new Promise((_,rj)=>setTimeout(rj,3000))])}catch(err){net.catch(()=>{});return cached}
  })());
});
