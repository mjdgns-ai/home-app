// Keeps a copy on the device so it opens with no signal, and says how a new copy is coming along.
// The big data file only changes now and then, so it has its own store and is fetched once.
const C='home-app-d6508769',D='home-app-d',B='ed82a0db',VS='2.21',BIG='app.bin',DATS={'d-def626d2.bin':26988194,'d-55b4451b.bin':20500793},SIZE=4613705,FILES=['./','index.html','app.bin'];
const tell=m=>self.clients.matchAll({includeUncontrolled:true,type:'window'}).then(l=>l.forEach(c=>c.postMessage(m)));
let got=0,all=SIZE,last=-1;
async function get(c,f){const r=await fetch(new Request(f,{cache:DATS[f]?'default':'reload'}));if(!r.ok)throw Error(f);
  if(f!==BIG&&!DATS[f]||!r.body){await c.put(f,r);return}
  const rd=r.body.getReader(),a=[];for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);got+=value.length;const q=Math.min(99,got/all*100|0);if(q!==last){last=q;tell({t:'get',p:q,v:VS})}}
  await c.put(f,new Response(new Blob(a),{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}}))}
self.addEventListener('install',e=>e.waitUntil((async()=>{tell({t:'get',p:0,v:VS});const c=await caches.open(C),d=await caches.open(D),need=[];for(const f in DATS)if(!await d.match(f))need.push(f);got=0;last=-1;all=need.reduce((a,f)=>a+DATS[f],SIZE);for(const f of FILES)await get(c,f);for(const f of need)try{await get(d,f)}catch(x){}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('home-app-')&&n!==C&&n!==D)await caches.delete(n);const d=await caches.open(D);for(const r of await d.keys())if(!Object.keys(DATS).some(f=>r.url.endsWith(f)))await d.delete(r);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='who'&&e.source)e.source.postMessage({t:'me',b:B,v:VS})});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const F=Object.keys(DATS).find(f=>u.pathname.endsWith('/'+f));if(F){e.respondWith(caches.open(D).then(async d=>{const m=await d.match(F);if(m)return m;const r=await fetch(e.request);if(r.ok)await d.put(F,r.clone());return r}));return}
  e.respondWith(caches.open(C).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&(await c.match('index.html')||await caches.match('index.html')))||await caches.match(e.request,{ignoreSearch:true})||fetch(e.request)))});
