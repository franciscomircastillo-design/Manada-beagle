// Guarda todo el juego en el teléfono para abrirlo sin internet. La versión cambia sola en cada actualización.
const V='beagles-ef22168999';
const F=["baloo2.woff2", "cabeza-gorro.webp", "cabeza.webp", "cola.webp", "cuerpo.webp", "desafio.js", "desafios.json", "dia.webp", "hueso.webp", "icono-180.png", "icono-192.png", "icono-512.png", "icono-masc-512.png", "iconos.webp", "levels.json", "manifest.webmanifest", "mascota-gorro.webp", "mascota.webp", "motor.js", "noche.webp", "nube.webp", "perros.webp", "piezas.webp", "prado-noche.webp", "prado.webp", "triste-gorro.webp", "triste.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...F].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('beagles-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>(await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}))||fetch(e.request)))});
