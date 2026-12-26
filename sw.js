// Service Worker: sorgt dafür, dass die App auch ohne Internet startet.
// Wenn du die App änderst, erhöhe die Versionsnummer, damit alte Daten ersetzt werden.
const CACHE = "ki-kompass-v1";

// Diese Dateien werden beim ersten Öffnen gespeichert.
const DATEIEN = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// 1. Installieren: alle Dateien in den Speicher legen.
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(DATEIEN)));
  self.skipWaiting();
});

// 2. Aktivieren: alte Versionen des Speichers löschen.
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(namen => Promise.all(
      namen.filter(name => name !== CACHE).map(name => caches.delete(name))
    ))
  );
  self.clients.claim();
});

// 3. Laden: Die Seite selbst kommt zuerst aus dem Internet (damit Änderungen ankommen),
//    alles andere zuerst aus dem Speicher. Ohne Internet hilft immer der Speicher.
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(antwort => { const kopie = antwort.clone(); caches.open(CACHE).then(c => c.put("./index.html", kopie)); return antwort; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(gespeichert => gespeichert || fetch(event.request).then(antwort => {
      const kopie = antwort.clone();
      caches.open(CACHE).then(c => c.put(event.request, kopie));
      return antwort;
    }))
  );
});
