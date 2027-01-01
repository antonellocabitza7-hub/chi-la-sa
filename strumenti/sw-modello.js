// Modello: strumenti/versione.mjs ne fa docs/sw.js. Non modificare docs/sw.js a mano.
const CASSA='quiz-{{VERSIONE}}',FILE=[/*FILE*/];
self.addEventListener('install',e=>e.waitUntil(caches.open(CASSA).then(c=>c.addAll(FILE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('quiz-')&&x!==CASSA).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// La pagina si chiede sempre prima a internet, così tutti i telefoni hanno la stessa versione; la copia serve solo senza rete.
// Gli altri file portano la versione nell'indirizzo: se ci sono nella copia sono quelli giusti.
async function pagina(u){const copia=()=>caches.open(CASSA).then(c=>c.match('./'));
  const rete=fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r});
  try{return await Promise.race([rete,new Promise((_,no)=>setTimeout(no,8000))])}catch{return await copia()||rete}}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(q.mode==='navigate'?pagina(u.pathname):caches.open(CASSA).then(c=>c.match(q)).then(x=>x||fetch(q)))});
