var C = 'masareef-v15-1';
var ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-32.png'];
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function(c){ return c.addAll(ASSETS); }).catch(function(){}));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request;
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r).then(function(res){
        var cp = res.clone();
        caches.open(C).then(function(c){ c.put('./index.html', cp); });
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(m){ return m || caches.match('./'); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(r).then(function(m){
      if (m) return m;
      return fetch(r).then(function(res){
        var cp = res.clone();
        caches.open(C).then(function(c){ c.put(r, cp); });
        return res;
      }).catch(function(){ return m; });
    })
  );
});
