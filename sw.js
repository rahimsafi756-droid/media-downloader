const key='md-offline-1'
self.addEventListener('install',()=>self.skipWaiting())
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','app.css','app.js','icon.png','record.webp','app.webmanifest'])))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('md-offline-')&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(url.href.startsWith(self.registration.scope+'download/'))return
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const path=e.request.mode==='navigate'?'./':e.request
 e.respondWith(caches.open(key).then(async c=>(await c.match(path))||fetch(e.request)))
}
