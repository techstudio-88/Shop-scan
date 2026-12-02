const CACHE="kiranaos-shell-v3";
const SHELL=["/","/index.html","/manifest.webmanifest","/icon.svg"];
const CDN_HOSTS=["cdn.jsdelivr.net","cdnjs.cloudflare.com","fonts.googleapis.com","fonts.gstatic.com"];
self.addEventListener("install",event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);try{await c.addAll(SHELL)}catch(e){}await self.skipWaiting()})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 const r=event.request;if(r.method!=="GET")return;
 const u=new URL(r.url);
 if(u.origin!==self.location.origin){
  if(CDN_HOSTS.includes(u.hostname)){
   event.respondWith((async()=>{const cached=await caches.match(r);if(cached)return cached;try{const fresh=await fetch(r);if(fresh&&fresh.status<400){const c=await caches.open(CACHE);await c.put(r,fresh.clone())}return fresh}catch(e){return cached||Response.error()}})());
  }
  return;
 }
 if(u.pathname.includes("/functions/")||u.pathname.includes("/rest/"))return;
 if(r.mode==="navigate"){event.respondWith((async()=>{try{const fresh=await fetch(r);const c=await caches.open(CACHE);c.put("/",fresh.clone());c.put("/index.html",fresh.clone());return fresh}catch(e){return (await caches.match("/"))||(await caches.match("/index.html"))||Response.error()}})());return}
 event.respondWith((async()=>{const cached=await caches.match(r);if(cached)return cached;try{const fresh=await fetch(r);if(fresh.ok&&(u.pathname.endsWith(".css")||u.pathname.endsWith(".js")||u.pathname.endsWith(".svg")||u.pathname.endsWith(".webmanifest"))){const c=await caches.open(CACHE);c.put(r,fresh.clone())}return fresh}catch(e){return cached||Response.error()}})());
});
self.addEventListener("push",event=>{let d={title:"KiranaOS",body:"You have a new shop update",url:"/"};try{d=Object.assign(d,event.data.json())}catch{}event.waitUntil(self.registration.showNotification(d.title,{body:d.body,data:{url:d.url||"/"},vibrate:[150,80,150],tag:d.tag||"kiranaos-update",renotify:true}))});
self.addEventListener("notificationclick",event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if("focus"in c){c.navigate(event.notification.data&&event.notification.data.url||"/");return c.focus()}}return self.clients.openWindow(event.notification.data&&event.notification.data.url||"/")}))});
