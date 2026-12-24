/* Działa bez internetu. Przy każdej zmianie plików podnieś numer. */
const V = "awaria-v16", P = ["./", "dodaj.js", "kotek.webp", "index.html", "style.css", "dane.js", "config.js", "konta.js", "app.js", "manifest.webmanifest", "ikona-192.png", "kawa-qr.png", "minutek.webp", "minutek-stoi.webp", "font-poppins-latin-500.woff2", "font-poppins-latin-700.woff2", "font-poppins-latin-ext-500.woff2", "font-poppins-latin-ext-700.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(P.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("awaria-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; /* baza zawsze z sieci */
  e.respondWith((async () => {
    const c = await caches.open(V), stary = await c.match(e.request, { ignoreSearch: true }), nowy = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!stary) return nowy.catch(() => c.match("index.html"));
    nowy.catch(() => {}); /* od razu z pamięci, w tle odświeżenie */
    return Promise.race([nowy.catch(() => stary), new Promise(r => setTimeout(() => r(stary), 1500))]);
  })());
});

/* powiadomienie dla administratora: bez danych fachowca */
self.addEventListener("push", e => e.waitUntil(self.registration.showNotification("Mam awarię!", { body: "Sprawdź panel: nowy fachowiec albo zgłoszenie.", icon: "ikona-192.png", badge: "ikona-192.png", tag: "nowy-wpis", renotify: true })));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then(l => l[0] ? l[0].navigate("./#konto").then(c => c && c.focus()) : self.clients.openWindow("./#konto"))); });
