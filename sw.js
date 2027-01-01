/* RALLY offline support: keeps a copy of the app on the phone so it opens without signal. */
const CACHE="rally-v1";
const FILES=["./","./index.html","./manifest.webmanifest","./apple-touch-icon.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==="navigate"){
    /* Try the internet first so updates arrive, but fall back to the saved copy after 3 seconds or when offline. */
    e.respondWith(new Promise(resolve=>{let done=false;const finish=res=>{if(!done&&res){done=true;resolve(res)}};
      const saved=()=>caches.match("./index.html");
      const t=setTimeout(()=>saved().then(finish),3000);
      fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put("./index.html",copy))}clearTimeout(t);finish(res)})
        .catch(()=>saved().then(m=>{clearTimeout(t);finish(m||Response.error())}))}));
    return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res})))});
