const CACHE_NAME = "apunts-etseib-v4";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./enhancements.css",
  "./app.js",
  "./ia.js",
  "./enhancements.js",
  "./manifest.json"
];

// No cachear automáticamente PDFs pesados, audios ni archivos binarios grandes
const SKIP_CACHE_EXT = /\.(pdf|mp3|m4a|wav|ogg|opus|zip|rar|7z|mp4|webm|pptx|docx|xlsx)(\?|#|$)/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (SKIP_CACHE_EXT.test(url.pathname)) return;

  const accept = request.headers.get("accept") || "";
  const isCatalog = url.pathname.endsWith("/catalog.json") || url.pathname === "/catalog.json";
  const isHtml = accept.includes("text/html") || /\.html$/i.test(url.pathname);

  // Network-first para catálogo y apuntes HTML (siempre frescos con fallback offline)
  if (isCatalog || isHtml) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Cache-first con actualización en caché para el app shell e iconos/CSS/JS
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      });
    })
  );
});
