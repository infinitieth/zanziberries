const CACHE='zanziberries-alpha-8-1';
const assets=['./','./index.html','./manifest.webmanifest','./icon.png','./icon-192.png'];
self.addEventListener('install',event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('zanziberries-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 const navigation=req.mode==='navigate';
 event.respondWith((async()=>{
  try{
   // Navigation and manifest always check the network, not Safari's HTTP cache.
   const response=await fetch(req,{cache:navigation||new URL(req.url).pathname.endsWith('manifest.webmanifest')?'no-store':'no-cache'});
   if(response.ok){
    try{const cache=await caches.open(CACHE);
     // Avoid building up a new cached copy for every Refresh timestamp.
     await cache.put(navigation?new URL('./index.html',self.registration.scope).href:req,response.clone());
    }catch{}
   }
   return response;
  }catch{
   const cache=await caches.open(CACHE);
   return (await cache.match(req,{ignoreSearch:true}))||(navigation?await cache.match(new URL('./index.html',self.registration.scope).href):undefined)||Response.error();
  }
 })());
});
