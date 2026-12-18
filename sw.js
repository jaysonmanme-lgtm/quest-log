var CACHE='quest-log-v14';
var FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }));
  self.clients.claim();
});
/* Network first: always try for the newest copy, fall back to the saved one when offline. */
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var same=new URL(req.url).origin===self.location.origin;
  e.respondWith(
    fetch(req).then(function(res){
      if(same&&res&&res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy);});}
      return res;
    }).catch(function(){
      return caches.match(req).then(function(hit){return hit||caches.match('index.html');});
    })
  );
});
