/* KEMETORIA: pages you opened keep working offline. Pages: network first (always the newest), saved copy when offline.
   Fonts, icons and images: saved copy first. Nothing is sent anywhere. */
const V='kemetoria-r19',PAGES=V+'-pages',FILES=V+'-files',MAX=80;
self.addEventListener('install',e=>e.waitUntil(caches.open(FILES).then(c=>c.addAll(['/offline.html','/fonts/kufi-700-arabic.woff2','/fonts/amiri-400-arabic.woff2','/art/st-pyramids.svg'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kemetoria-')&&!n.startsWith(V+'-')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const trim=async()=>{const c=await caches.open(PAGES),k=await c.keys();for(const r of k.slice(0,Math.max(0,k.length-MAX)))await c.delete(r)};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith((async()=>{const key=u.origin+u.pathname;try{const n=await fetch(r);if(n.ok&&!n.redirected&&(n.headers.get('content-type')||'').includes('text/html')){const k=n.clone();e.waitUntil(caches.open(PAGES).then(c=>c.put(key,k)).then(trim).catch(()=>{}))}return n}catch(_){return await caches.match(key)||await caches.match('/offline.html')}})());return}
if(/^\/(fonts|icons|img|art)\//.test(u.pathname)&&!u.pathname.startsWith('/img/og/'))e.respondWith((async()=>{const m=await caches.match(r);if(m)return m;const n=await fetch(r);if(n.ok&&!(n.headers.get('content-type')||'').includes('text/html')){const k=n.clone();e.waitUntil(caches.open(FILES).then(c=>c.put(r,k)).catch(()=>{}))}return n})())});
