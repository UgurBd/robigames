// Çevrimdışı önbellek: önce önbellekten aç, arkada güncelle
const C = "robi-vr-v7";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["/vr/","/vr/tunel/","/vr/oda/","/vr/harf/","/vr/harita/","/vr/boya/","/vr/manifest.webmanifest","/vr/icon-192.png"]).catch(() => {}))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("robi-vr") && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || /\/(ws|create|join|ping|info|init|me|nearby|add|api)(\/|$|\?)/.test(u.pathname)) return;
  // sayfalar: önce internetten (her zaman en yeni sürüm), internet yoksa önbellekten
  if (r.mode === "navigate" || (r.headers.get("accept") || "").includes("text/html")) {
    e.respondWith(caches.open(C).then(c => fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => c.match(r, { ignoreSearch: true }))));
    return;
  }
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
