// 잠긴 파일(e/)을 이 기기의 열쇠로 풀어 게임에 건넨다. 한 번 받은 것은 폰에 잠긴 채 두고 쓴다.
const V='bloom-081d725ee1', FILES={"index.audio.position.worklet.js": "cbe6af388e40b8f0.bin", "index.audio.worklet.js": "91b8b3a47a5fd0ee.bin", "index.js": "9cbed609f812ce07.bin", "index.pck": "ede04641d287a8d2.bin", "index.wasm": "39beed53caa46dfe.bin"};
let KEY=null;
async function key(){if(KEY)return KEY;const c=await caches.open('ola-k'),r=await c.match('__k');if(!r)return null;KEY=await crypto.subtle.importKey('raw',await r.arrayBuffer(),{name:'AES-GCM'},false,['decrypt']);return KEY}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bloom-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data&&e.data.forget)KEY=null});
const TYPE={js:'text/javascript; charset=utf-8',wasm:'application/wasm',pck:'application/octet-stream'};
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),base=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname)) return;
 const rel=u.pathname.slice(base.pathname.length);
 if(e.request.mode==='navigate'||rel==='lock.json'){ // 첫 화면은 늘 새 것을 먼저, 인터넷이 없으면 간직한 것
  const k=rel==='lock.json'?'lock.json':'./';
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=r.clone();await (await caches.open(V)).put(k,c)}return r}).catch(async()=>(await (await caches.open(V)).match(k))||Response.error()));return}
 if(FILES[rel]) e.respondWith((async()=>{
  const k=await key();if(!k)return new Response('',{status:403});
  const x=await caches.open(V),at=base.href+'e/'+FILES[rel];let r=await x.match(at);
  if(!r){for(const ms of[0,700,2000]){if(ms)await new Promise(f=>setTimeout(f,ms));
    try{const q=await fetch(at);if(q.ok){const b=await q.arrayBuffer();try{await x.put(at,new Response(b))}catch(_){}r=new Response(b);break}}catch(_){}}
   if(!r)return new Response('',{status:504})}
  const b=new Uint8Array(await r.arrayBuffer());let p;
  try{p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12))}catch(_){KEY=null;return new Response('',{status:403})}
  return new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':TYPE[rel.split('.').pop()]||'application/octet-stream'}})})());
});
