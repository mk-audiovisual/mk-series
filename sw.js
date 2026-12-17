// service worker mk-series-v7
const CACHE = "mk-series-v7";
const ARQUIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./tutorial.mp3"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Nunca cachear: Supabase (trava), feeds do YouTube, tocador e capas (sempre frescos)
  if (url.hostname.endsWith("supabase.co") ||
      url.hostname.includes("youtube") || url.hostname.includes("ytimg") ||
      url.hostname.includes("allorigins") || url.hostname.includes("codetabs") ||
      url.hostname.includes("corsproxy") || url.hostname.includes("rss2json") || url.hostname.includes("cors.eu.org") || url.hostname.includes("cors.workers.dev") || url.hostname.includes("mymemory.translated.net") || url.hostname.includes("itunes.apple.com") || url.hostname.includes("mzstatic.com")) {
    return;
  }
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok && url.origin === self.location.origin) {
          const copia = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copia));
        }
        return r;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html")))
  );
});
