const VERSIONE='4.0.39';
const CACHE='lollogpx-alpha-v39';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png','./versione.js','./versione.json','./vendor/leaflet.css','./vendor/leaflet.js','./vendor/jszip.min.js','./vendor/images/marker-icon.png','./vendor/images/marker-icon-2x.png','./vendor/images/marker-shadow.png','./vendor/images/layers.png','./vendor/images/layers-2x.png','./sentieri-vda-2026-11-17.json'];
const CORE_URLS=new Set(CORE.map(u=>new URL(u,self.location).href));
const HOME=new URL('./',self.location).href;
const INDEX=new URL('./index.html',self.location).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))))});
// La nuova versione aspetta che la pagina chieda di attivarla (pulsante Aggiorna).
async function refresh(){const files=await Promise.all(CORE.map(async u=>{const r=await fetch(new Request(u,{cache:'reload'}));if(!r.ok)throw new Error(u);return [u,r]}));const c=await caches.open(CACHE);for(const [u,r] of files)await c.put(u,r)}
self.addEventListener('message',e=>{const type=e.data&&e.data.type,port=e.ports[0];
  if(type==='activate')self.skipWaiting();
  if(type==='version'&&port)port.postMessage(VERSIONE);
  if(type==='refresh'&&port)e.waitUntil(refresh().then(()=>port.postMessage(true),()=>port.postMessage(false)));
});
// Cancella solo le vecchie cache di LolloGpx: sullo stesso dominio ci sono altre app.
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lollogpx-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url),plain=url.origin+url.pathname;
  const isApp=e.request.mode==='navigate'&&(plain===HOME||plain===INDEX);
  if(!isApp&&!CORE_URLS.has(plain))return;
  const key=isApp?INDEX:plain;
  // Il catasto ha la data nel nome e non cambia: prima la copia salvata.
  if(plain.endsWith('/sentieri-vda-2026-11-17.json')){e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(hit=>hit||fetch(e.request)));return}
  // Prima la rete; se manca, risponde male o impiega piu' di 4 secondi, la copia salvata.
  const net=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();return caches.open(CACHE).then(c=>c.put(key,copy)).then(()=>r)}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(hit=>{
    if(!hit)return net;
    return Promise.race([net.then(r=>r.ok?r:hit).catch(()=>hit),new Promise(res=>setTimeout(()=>res(hit),4000))]);
  }));
});
