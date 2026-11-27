/* live2mp3 — service worker minimal (appli installable + coquille hors ligne).
   Réseau d'abord : un déploiement est visible tout de suite, le cache ne sert
   qu'hors ligne. Seules les pages (navigation) et /static/ sont gérées : l'API,
   les médias et Authentik ne sont jamais interceptés. */
const CACHE = "l2m-shell-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (req.mode !== "navigate" && !url.pathname.startsWith("/static/")) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      // Pas de réponse redirigée (page de connexion Authentik) ni partielle dans le cache.
      if (res.status === 200 && res.type === "basic" && !res.redirected) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    } catch {
      return (await caches.match(req, { ignoreSearch: req.mode === "navigate" })) || Response.error();
    }
  })());
});
