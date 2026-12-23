// Keeps a copy on the device so it opens with no signal, and says how a new copy is coming along.
const C='home-app-d90a8ba7',B='91fcaca5',VS='1.15',BIG='app.bin',SIZE=346487,FILES=['./','index.html','app.bin'];
const tell=m=>self.clients.matchAll({includeUncontrolled:true,type:'window'}).then(l=>l.forEach(c=>c.postMessage(m)));
async function get(c,f){const r=await fetch(new Request(f,{cache:'reload'}));if(!r.ok)throw Error(f);
  if(f!==BIG||!r.body){await c.put(f,r);return}
  const rd=r.body.getReader(),a=[];let n=0,p=-1;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;const q=Math.min(99,n/SIZE*100|0);if(q!==p){p=q;tell({t:'get',p,v:VS})}}
  await c.put(f,new Response(new Blob(a),{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}}))}
self.addEventListener('install',e=>e.waitUntil((async()=>{tell({t:'get',p:0,v:VS});const c=await caches.open(C);for(const f of FILES)await get(c,f);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('home-app-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='who'&&e.source)e.source.postMessage({t:'me',b:B,v:VS})});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(C).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&(await c.match('index.html')||await caches.match('index.html')))||await caches.match(e.request,{ignoreSearch:true})||fetch(e.request)))});
