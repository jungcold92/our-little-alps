// 암호 열쇠를 받아 g/ 아래 파일을 e/ 에서 풀어 줌
const DB='ola-lock';let KEY=null;
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const getKey=async()=>{if(KEY)return KEY;const d=await idb();return KEY=await new Promise(ok=>{const q=d.transaction('k').objectStore('k').get('key');q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null);});};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data&&e.data.key)KEY=e.data.key;if(e.data&&e.data.forget)KEY=null;});
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',ogg:'audio/ogg',m4a:'audio/mp4',woff2:'font/woff2',css:'text/css'};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL(self.registration.scope);
  if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname+'g/'))return;
  e.respondWith((async()=>{const k=await getKey();if(!k)return Response.redirect(base.href,302);
    let rel=u.pathname.slice(base.pathname.length+2);if(!rel||rel.endsWith('/'))rel+='index.html';
    const r=await fetch(base.href+'e/'+rel+'?v='+(u.searchParams.get('r')||''),{cache:'default'});if(!r.ok)return new Response('',{status:r.status});
    const b=new Uint8Array(await r.arrayBuffer());let p;try{p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));}catch(err){return Response.redirect(base.href+'?again',302);}
    const ext=rel.split('.').pop().toLowerCase();return new Response(p,{status:200,headers:{'Content-Type':TYPE[ext]||'application/octet-stream','Content-Length':String(p.byteLength),'Cache-Control':'no-store'}});})());});
