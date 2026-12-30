const CACHE='malak-public-shell-v1';
const BASE=self.registration.scope;
const OFFLINE=new URL('offline.html',BASE).href;
const STATIC=['offline.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'].map(p=>new URL(p,BASE).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(STATIC);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('malak-public-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;
 const url=new URL(request.url);if(url.origin!==self.location.origin)return;
 // Page responses and every dynamic/API/media response remain network-only. Never persist protected content.
 if(request.mode==='navigate'){
  event.respondWith((async()=>{try{return await fetch(request);}catch(_){return (await caches.match(OFFLINE))||Response.error();}})());return;
 }
 if(STATIC.includes(url.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(url.href);if(cached)return cached;const response=await fetch(request);if(response.ok)await cache.put(url.href,response.clone());return response;})());
});
