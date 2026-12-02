// Offline cache: app shell + model + runtime. Bump V on every release.
const V="blur-v1.0";
const CORE=["./","index.html","manifest.webmanifest","icon-512.png","model/320n.onnx","ort/ort-wasm-simd-threaded.wasm","ort/ort-wasm-simd-threaded.mjs"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{
  const r=e.request; if (r.method!=="GET") return;
  const u=new URL(r.url);
  const html=r.mode==="navigate";
  if (html){ // page: network first so updates arrive, cache when offline
    e.respondWith(fetch(r).then(res=>{ const cp=res.clone(); caches.open(V).then(c=>c.put("index.html",cp)); return res; }).catch(()=>caches.match("index.html")));
    return;
  }
  if (u.origin===location.origin || u.hostname==="cdn.jsdelivr.net" || u.hostname.endsWith("gstatic.com") || u.hostname==="fonts.googleapis.com"){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{ if(res.ok||res.type==="opaque"){ const cp=res.clone(); caches.open(V).then(c=>c.put(r,cp)); } return res; })));
  }
});
