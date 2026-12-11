// Service worker de Biblioteca CEBI (74ef409c74-r2). Solo guarda recursos estáticos públicos: nunca datos privados ni respuestas de la API.
// Archivos con huella en el nombre (assets/): se sirven desde la caché, porque un cambio trae un nombre nuevo.
// Archivos sin huella (data/, img/, models/): se sirven desde la caché y se actualizan en segundo plano,
// para que un catálogo nuevo (data/books.js) llegue en la siguiente visita sin tener que cambiar la versión.
const V='cebi-74ef409c74-r3', PRE=["./", "./offline.html", "./assets/js/rendimiento.bba8bda652.js", "./assets/css/limpio.490d7113ba.css", "./assets/js/app.3b9f267fc4.js", "./assets/css/styles.010d9d43c5.css", "./assets/js/config.4129d00889.js", "./assets/vendor/UnrealBloomPass.1ed342b273.js", "./assets/vendor/GammaCorrectionShader.77c8fdedf8.js", "./assets/vendor/EffectComposer.4fc320fa31.js", "./assets/vendor/LuminosityHighPassShader.00ed0682e6.js", "./assets/vendor/RenderPass.57a549b2d6.js", "./assets/vendor/three.min.9274bbcec8.js", "./assets/vendor/RoomEnvironment.94fd173635.js", "./assets/vendor/CopyShader.6b5da4fe3b.js", "./assets/vendor/ShaderPass.2e64890b8e.js", "./assets/vendor/GLTFLoader.5c15967ba8.js"];
const put=(req,res)=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(req,c))}return res};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./').then(r=>r||caches.match('./offline.html'))));return}
 if(/\/assets\//.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>put(e.request,res))));return}
 if(/\/(img|models|data)\//.test(u.pathname)){
  const red=fetch(e.request).then(res=>put(e.request,res));
  e.respondWith(caches.match(e.request).then(r=>{if(r){e.waitUntil(red.catch(()=>{}));return r}return red}));
 }});
