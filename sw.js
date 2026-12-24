const root=self.registration.scope;
const prefix='refnote:'+root+':', cacheName=prefix+'1.4-6fa837561fbf';
const assets=['index.html','app.webmanifest','icon180.png','icon192.png','icon512.png'].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  const responses=await Promise.all(assets.map(url=>fetch(url,{cache:'reload',redirect:'error'})));
  if(responses.some(r=>!r.ok)||!(await responses[0].clone().text()).includes('name="refnote-version" content="1.4"')||
    (await responses[1].clone().json()).short_name!=='냉매노트'||responses.slice(2).some(r=>!r.headers.get('Content-Type')?.includes('image/png')))throw Error('Incomplete release');
  await Promise.all(responses.map((r,i)=>cache.put(assets[i],r)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const key of await caches.keys()) if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  let url=new URL(event.request.url);
  url.search='';url.hash='';
  const key=(url.href===root||url.href===new URL('v14.html',root).href)?assets[0]:url.href;
  if(assets.includes(key))event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return await cache.match(key)||fetch(event.request);
  })());
});
self.addEventListener('message',event=>{
 if(event.data!=='check-offline'||!event.ports[0])return;
 event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    for(const url of assets)if(!await cache.match(url)){event.ports[0].postMessage(false);return}
    event.ports[0].postMessage(true);
 })());
});
