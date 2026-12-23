/* HabitQuest (Projekt J) – Service Worker: speichert die App-Dateien auf dem iPhone,
   damit sie auch ohne Internet startet. Bei jeder neuen Version VERSION erhöhen. */
const VERSION = "habitquest-j-23.12.26b";
const DATEIEN = [
  "./", "index.html", "manifest.webmanifest", "css/style.css", "fonts/Nunito.ttf",
  "js/logik.js", "js/speicher.js", "js/questcoon.js", "js/animation.js", "js/app.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen.filter((n) => n !== VERSION).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Erst aus dem Speicher antworten (schnell, offline), im Hintergrund aktualisieren.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const gespeichert = await cache.match(e.request, { ignoreSearch: true });
    const neu = fetch(e.request).then((antwort) => {
      if (antwort && antwort.ok) cache.put(e.request, antwort.clone());
      return antwort;
    }).catch(() => gespeichert);
    return gespeichert || neu;
  }));
});
