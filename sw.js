const CACHE = "isilimela-v2";

self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  e.respondWith(
    fetch(e.request)
      .then(function (response) {
        const copy = response.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return response;
      })
      .catch(function () { return caches.match(e.request); })
  );
});