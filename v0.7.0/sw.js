// 수구 점검기 0.7.0 : 처음 한 번 열 때 이 폴더의 파일을 휴대폰에 저장해 두고, 인터넷이 없어도 저장본으로 연다.
// 인터넷이 될 때는 저장본을 먼저 보여 주고 뒤에서 새 파일로 바꿔 둔다.
const CACHE='suru-0.7.0-1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('suru-0.7.0-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;   // 글꼴 등 바깥 파일은 건드리지 않음(없으면 휴대폰 글꼴로 보임)
  const key = r.mode==='navigate' ? './index.html' : r;
  e.respondWith(caches.open(CACHE).then(c=>c.match(key,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{ if(res&&res.ok) c.put(key,res.clone()); return res; }).catch(()=>hit);
    return hit||net;
  })));
});