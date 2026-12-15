const prefix='blockfall-'+self.registration.scope+'-'
const version=prefix+'a5bb5dfe01863bdd'
const assets=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const file=assets.find(s=>new URL(s,self.registration.scope).href===req.url.split('?')[0])
 if(!file)return
 event.respondWith((async()=>{
 const cache=await caches.open(version)
 if(req.mode==='navigate'){
 try{
 const res=await fetch(req,{cache:'no-cache'})
 if(res.ok){await cache.put('./',res.clone());return res}
 }catch{}
 return (await cache.match('./'))||Response.error()
 }
 return (await cache.match(file))||fetch(req)
 })())
})
