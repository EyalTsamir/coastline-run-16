'use strict';
// Cache only resources belonging to this application. No telemetry or third-party assets.
const version='44baa5cbb308fa02',base=new URL(self.registration.scope),prefix='shore:'+base.pathname+':',cacheName=prefix+version;
const names=['./','index.html','coast.css','home.js','app.webmanifest','icon-192.png','icon-512.png','maskable-512.png'];
const shell=names.map(n=>new URL(n,base).href);
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(shell.map(x=>new Request(x,{cache:'reload',credentials:'same-origin'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch',ev=>{
 const req=ev.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);u.search='';u.hash='';
 if(!shell.includes(u.href))return;
 ev.respondWith((async()=>{
   const cache=await caches.open(cacheName);
   const hit=await cache.match(u.href);if(hit)return hit;
   return fetch(req);
 })());
});