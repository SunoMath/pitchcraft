const version='pitchcraft-shell-3';
const root=self.registration.scope;
const shell=['./','index.html','style.css','app.js','data.js','icon.png','icon192.png','touch.png','apple-touch-icon.png','manifest.webmanifest','wave.webp','art.webp'].map(p=>new URL(p,root).href);
self.oninstall=e=>e.waitUntil((async()=>{const c=await caches.open(version);await c.addAll(shell.map(p=>new Request(p,{cache:'reload'})));await self.skipWaiting()})());
self.onactivate=e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('pitchcraft-shell-')&&key!==version)await caches.delete(key);await self.clients.claim()})());
self.onfetch=e=>{
 const url=new URL(e.request.url);url.search='';
 if(e.request.method!=='GET'||!shell.includes(url.href))return;
 e.respondWith((async()=>{const c=await caches.open(version);return await c.match(url.href)||fetch(e.request)})());
}
