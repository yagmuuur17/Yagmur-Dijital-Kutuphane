const CACHE_NAME = "ydk-v2"; 

const APP_SHELL = [
  "./",
  "./index.html",
  "./library.html",
  "./detail.html",
  "./favorites.html",
  "./about.html",
  "./contact.html",
  "./offline.html",
  "./manifest.json",
  "./css/app.css",
  "./js/app.js",
  "./js/ui.js",
  "./js/storage.js",
  "./js/openlibrary.js",
  "./data/sample.json",

 
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512-maskable.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  
  if (url.origin === "https://openlibrary.org" || url.origin === "https://covers.openlibrary.org") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;

      return fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => {
          if (req.mode === "navigate") return caches.match("./offline.html");
          return new Response("", { status: 503, statusText: "Offline" });
        });
    })
  );
});
