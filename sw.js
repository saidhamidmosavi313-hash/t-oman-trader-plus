const CACHE='toman-trader-plus-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('toman-trader-plus-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  event.respondWith((async()=>{
    try {
      const cached=await caches.match(event.request);
      if(cached) return cached;
      const response=await fetch(event.request);
      if(response&&response.ok&&new URL(event.request.url).origin===location.origin){
        const copy=response.clone();
        const cache=await caches.open(CACHE);
        await cache.put(event.request,copy);
      }
      return response;
    } catch(error) {
      return await caches.match('./index.html');
    }
  })());
});
