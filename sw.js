// 암호 열쇠를 받아 g/ 아래 파일을 e/ 에서 풀어 줌. 열쇠는 이 기기의 Cache Storage(ola-k)에만 둠
let KEY=null;
async function getKey(){if(KEY)return KEY;try{const c=await caches.open('ola-k'),r=await c.match('__k');if(!r)return null;const raw=new Uint8Array(await r.arrayBuffer());KEY=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);return KEY;}catch(e){return null;}}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data&&e.data.forget)KEY=null;});
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',ogg:'audio/ogg',m4a:'audio/mp4',woff2:'font/woff2',css:'text/css'};
const page=(t,s=200)=>new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#2b2236;color:#f6f2ea;font:17px system-ui;text-align:center"><div>'+t+'<br><br><a href="../?again" style="display:inline-block;padding:12px 28px;border-radius:10px;background:#8a5d40;color:#fff;text-decoration:none;font-weight:700">다시 열기</a></div>',{status:s,headers:{'Content-Type':'text/html; charset=utf-8'}});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL(self.registration.scope);
  if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname+'g/'))return;
  e.respondWith((async()=>{const k=await getKey(),nav=e.request.mode==='navigate';
    if(!k)return nav?page('열쇠를 못 받았어요.'):new Response('',{status:403});
    let rel=u.pathname.slice(base.pathname.length+2);if(!rel||rel.endsWith('/'))rel+='index.html';
    // 큰 그림 묶음이 중간에 끊기면 잠깐 쉬었다 다시 받음(모두 네 번). 몸통까지 다 받아야 성공으로 봄
    let r,buf;for(const ms of[0,500,1500,4000]){if(ms)await new Promise(f=>setTimeout(f,ms));r=null;try{const q=await fetch(base.href+'e/'+rel,{cache:'no-cache'});buf=q.ok?await q.arrayBuffer():null;r=q;}catch(err){}if(r&&(r.ok||r.status===403))break;if(nav&&ms>=1500)break;}
    if(!r)return nav?page('인터넷이 끊겼어요.'):new Response('',{status:504});
    if(!r.ok)return nav?page('파일을 못 받았어요('+r.status+').'):new Response('',{status:r.status});
    const b=new Uint8Array(buf);let p;try{p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12));}catch(err){KEY=null;return nav?page('암호가 바뀌었어요. 다시 넣어 주세요.'):new Response('',{status:403});}
    const ext=rel.split('.').pop().toLowerCase();return new Response(p,{status:200,headers:{'Content-Type':TYPE[ext]||'application/octet-stream','Content-Length':String(p.byteLength),'Cache-Control':'no-store'}});})());});
